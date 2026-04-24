"""
Execution Engine - 执行任务网络
"""

import asyncio
import time
from typing import Dict, Any, Optional, Callable
from datetime import datetime
from .models import TaskGraph, TaskNode, NodeStatus, ExecutionStatus
from .services.llm_service import LlmService


class ExecutionEngine:
    """执行引擎 - 运行DAG节点"""
    
    def __init__(self):
        self.graphs: Dict[str, TaskGraph] = {}
        self.execution_callbacks: Dict[str, Callable] = {}
    
    def register_callback(self, graph_id: str, callback: Callable) -> None:
        """注册执行状态回调"""
        self.execution_callbacks[graph_id] = callback
    
    async def execute(self, graph: TaskGraph) -> Dict[str, Any]:
        """
        执行整个任务图
        """
        self.graphs[graph.graph_id] = graph
        
        # 按拓扑顺序执行
        execution_order = self._get_execution_order(graph)
        results = {}
        
        for node_id in execution_order:
            node = self._get_node(graph, node_id)
            
            # 检查依赖是否都完成
            if not await self._check_dependencies(graph, node):
                node.status = NodeStatus.FAILED
                continue
            
            # 执行节点
            try:
                node.status = NodeStatus.RUNNING
                node.started_at = datetime.now()
                await self._notify_callback(graph.graph_id, node)
                
                result = await self._execute_node(node, graph, results)
                node.output_data = result
                node.status = NodeStatus.DONE
                node.completed_at = datetime.now()
                
                results[node_id] = result
                
            except Exception as e:
                node.status = NodeStatus.FAILED
                node.output_data = {"error": str(e)}
            
            await self._notify_callback(graph.graph_id, node)
        
        return results
    
    async def execute_node(self, graph_id: str, node_id: str) -> Dict[str, Any]:
        """执行单个节点"""
        graph = self.graphs.get(graph_id)
        if not graph:
            raise ValueError(f"Graph {graph_id} not found")
        
        node = self._get_node(graph, node_id)
        if not node:
            raise ValueError(f"Node {node_id} not found")
        
        # 执行
        node.status = NodeStatus.RUNNING
        node.started_at = datetime.now()
        
        try:
            results = {n.id: n.output_data for n in graph.nodes if n.output_data}
            result = await self._execute_node(node, graph, results)
            node.output_data = result
            node.status = NodeStatus.DONE
            node.completed_at = datetime.now()
            return result
        except Exception as e:
            node.status = NodeStatus.FAILED
            return {"error": str(e)}
    
    async def _execute_node(
        self, 
        node: TaskNode, 
        graph: TaskGraph,
        previous_results: Dict[str, Any]
    ) -> Dict[str, Any]:
        """执行单个节点"""
        
        if node.type.value == "idea_input":
            return {"status": "processed"}
        
        elif node.type.value == "agent_pm":
            # PM Agent - 任务优化
            llm = LlmService()
            tasks_data = previous_results.get("task_decomposition", {}).get("tasks", [])
            idea = previous_results.get("idea_input", {}).get("idea", "")
            optimized = await asyncio.to_thread(llm.optimize_tasks, tasks_data, idea)
            return {"optimized_tasks": optimized}
        
        elif node.type.value == "agent_dev":
            # Dev Agent - 代码生成
            llm = LlmService()
            code = await asyncio.to_thread(
                llm.generate_code,
                {"title": node.title, "description": node.description},
                previous_results
            )
            return code
        
        elif node.type.value == "agent_design":
            # Design Agent - UI设计
            llm = LlmService()
            design = await asyncio.to_thread(
                llm.generate_design,
                {"title": node.title, "description": node.description}
            )
            return design
        
        elif node.type.value == "agent_growth":
            # Growth Agent - 增长策略
            llm = LlmService()
            strategy = await asyncio.to_thread(
                llm.generate_growth_strategy,
                previous_results
            )
            return strategy
        
        else:
            # 普通任务 - 模拟执行
            await asyncio.sleep(0.5)  # 模拟处理时间
            return {
                "status": "completed",
                "message": f"Task {node.title} executed"
            }
    
    async def _check_dependencies(self, graph: TaskGraph, node: TaskNode) -> bool:
        """检查依赖是否都已完成"""
        for dep_id in node.dependencies:
            dep_node = self._get_node(graph, dep_id)
            if dep_node and dep_node.status != NodeStatus.DONE:
                return False
        return True
    
    def _get_node(self, graph: TaskGraph, node_id: str) -> Optional[TaskNode]:
        for node in graph.nodes:
            if node.id == node_id:
                return node
        return None
    
    def _get_execution_order(self, graph: TaskGraph) -> list:
        """拓扑排序"""
        in_degree = {node.id: 0 for node in graph.nodes}
        adjacency = {node.id: [] for node in graph.nodes}
        
        for node in graph.nodes:
            for dep in node.dependencies:
                if dep in adjacency:
                    adjacency[dep].append(node.id)
                    if node.id in in_degree:
                        in_degree[node.id] += 1
        
        queue = [node_id for node_id, degree in in_degree.items() if degree == 0]
        order = []
        
        while queue:
            node_id = queue.pop(0)
            order.append(node_id)
            
            for next_id in adjacency[node_id]:
                in_degree[next_id] -= 1
                if in_degree[next_id] == 0:
                    queue.append(next_id)
        
        return order
    
    async def _notify_callback(self, graph_id: str, node: TaskNode) -> None:
        """通知状态更新"""
        callback = self.execution_callbacks.get(graph_id)
        if callback:
            await callback(node)
    
    def get_status(self, graph_id: str) -> Optional[ExecutionStatus]:
        """获取执行状态"""
        graph = self.graphs.get(graph_id)
        if not graph:
            return None
        
        pending = sum(1 for n in graph.nodes if n.status == NodeStatus.PENDING)
        running = sum(1 for n in graph.nodes if n.status == NodeStatus.RUNNING)
        done = sum(1 for n in graph.nodes if n.status == NodeStatus.DONE)
        failed = sum(1 for n in graph.nodes if n.status == NodeStatus.FAILED)
        
        current = next((n.id for n in graph.nodes if n.status == NodeStatus.RUNNING), None)
        progress = (done / len(graph.nodes) * 100) if graph.nodes else 0
        
        return ExecutionStatus(
            graph_id=graph_id,
            total_nodes=len(graph.nodes),
            pending_nodes=pending,
            running_nodes=running,
            done_nodes=done,
            failed_nodes=failed,
            current_node_id=current,
            progress=progress
        )


# 全局实例
execution_engine = ExecutionEngine()
