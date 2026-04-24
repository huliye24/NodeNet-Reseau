"""
Task Graph - DAG-based task network
"""

from typing import List, Dict, Any, Optional, Set
from .models import TaskNode, TaskGraph, NodeType, NodeStatus
import uuid


class GraphBuilder:
    """构建任务依赖关系图 (DAG)"""
    
    @staticmethod
    def build_graph(idea_id: str, tasks: List[Dict[str, Any]]) -> TaskGraph:
        """
        从任务列表构建DAG图
        """
        nodes = []
        
        for i, task in enumerate(tasks):
            # 确定依赖关系
            dependencies = []
            
            # 简单策略：按顺序，后面的任务可能依赖前面的
            # 实际可以根据任务类型和描述自动推断
            if i > 0:
                # 默认依赖前一个任务
                prev_task = tasks[i-1]
                if GraphBuilder._should_depend(prev_task, task):
                    dependencies.append(f"task_{i-1}")
            
            node = TaskNode(
                id=f"task_{i}",
                type=NodeType(task.get("type", "task")),
                title=task.get("title", f"Task {i+1}"),
                description=task.get("description"),
                input_data={"task_index": i},
                output_data=None,
                status=NodeStatus.PENDING,
                dependencies=dependencies,
                agent_type=task.get("agent_type")
            )
            nodes.append(node)
        
        # 构建图
        graph = TaskGraph(
            graph_id=str(uuid.uuid4()),
            idea_id=idea_id,
            nodes=nodes
        )
        
        # 验证DAG（确保没有循环依赖）
        if not GraphBuilder._validate_dag(graph):
            raise ValueError("任务图包含循环依赖")
        
        return graph
    
    @staticmethod
    def _should_depend(task_a: Dict[str, Any], task_b: Dict[str, Any]) -> bool:
        """
        判断任务B是否应该依赖任务A
        """
        # 设计任务应该依赖产品设计
        design_keywords = ["design", "ui", "ux", "interface", "界面", "设计"]
        # 开发任务可能依赖产品设计
        dev_keywords = ["dev", "开发", "code", "代码", "implement", "实现"]
        
        task_a_lower = task_a.get("title", "").lower()
        task_b_lower = task_b.get("title", "").lower()
        
        # 如果B是开发任务且A是设计任务，建立依赖
        for keyword in dev_keywords:
            if keyword in task_b_lower:
                for design_kw in design_keywords:
                    if design_kw in task_a_lower:
                        return True
        return False
    
    @staticmethod
    def _validate_dag(graph: TaskGraph) -> bool:
        """
        验证图是否为有效的DAG（拓扑排序检测）
        """
        # 计算入度
        in_degree = {node.id: 0 for node in graph.nodes}
        for node in graph.nodes:
            for dep in node.dependencies:
                if dep in in_degree:
                    in_degree[node.id] += 1
        
        # Kahn算法
        queue = [node_id for node_id, degree in in_degree.items() if degree == 0]
        count = 0
        
        while queue:
            node_id = queue.pop(0)
            count += 1
            
            for node in graph.nodes:
                if node_id in node.dependencies:
                    in_degree[node.id] -= 1
                    if in_degree[node.id] == 0:
                        queue.append(node.id)
        
        return count == len(graph.nodes)
    
    @staticmethod
    def get_execution_order(graph: TaskGraph) -> List[str]:
        """
        获取节点的执行顺序（拓扑排序）
        """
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
            
            for next_node in adjacency[node_id]:
                in_degree[next_node] -= 1
                if in_degree[next_node] == 0:
                    queue.append(next_node)
        
        return order


class GraphManager:
    """管理任务图的存储和访问"""
    
    def __init__(self):
        self.graphs: Dict[str, TaskGraph] = {}
    
    def save_graph(self, graph: TaskGraph) -> None:
        self.graphs[graph.graph_id] = graph
    
    def get_graph(self, graph_id: str) -> Optional[TaskGraph]:
        return self.graphs.get(graph_id)
    
    def update_node_status(self, graph_id: str, node_id: str, status: NodeStatus) -> bool:
        graph = self.get_graph(graph_id)
        if not graph:
            return False
        
        for node in graph.nodes:
            if node.id == node_id:
                node.status = status
                return True
        return False
    
    def get_node(self, graph_id: str, node_id: str) -> Optional[TaskNode]:
        graph = self.get_graph(graph_id)
        if not graph:
            return None
        
        for node in graph.nodes:
            if node.id == node_id:
                return node
        return None


# 全局实例
graph_manager = GraphManager()
