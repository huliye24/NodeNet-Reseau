"""
API Routes for Shore
"""

from fastapi import APIRouter, HTTPException
from typing import Optional
import uuid

from ..models import (
    IdeaInput, IdeaOutput, TaskGraph, TaskNode,
    ExecutionRequest, ExecutionStatus, OutputResult, NodeType, NodeStatus
)
from ..core import GraphBuilder, GraphManager, execution_engine
from ..services import LlmService

router = APIRouter(prefix="/api", tags=["shore"])

# 存储
ideas: dict = {}
graphs: dict = {}
outputs: dict = {}


@router.post("/idea", response_model=IdeaOutput)
async def submit_idea(idea_input: IdeaInput):
    """提交创业想法"""
    idea_id = str(uuid.uuid4())
    idea = IdeaOutput(
        idea_id=idea_id,
        idea=idea_input.idea,
        status="received"
    )
    ideas[idea_id] = idea
    return idea


@router.post("/decompose")
async def decompose_idea(idea_id: str):
    """将想法拆解为任务"""
    if idea_id not in ideas:
        raise HTTPException(status_code=404, detail="Idea not found")
    
    idea = ideas[idea_id]
    llm = LlmService()
    
    try:
        tasks = llm.decompose_idea(idea.idea)
        return {
            "idea_id": idea_id,
            "tasks": tasks
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/graph", response_model=TaskGraph)
async def create_graph(idea_id: str):
    """构建任务图"""
    if idea_id not in ideas:
        raise HTTPException(status_code=404, detail="Idea not found")
    
    idea = ideas[idea_id]
    llm = LlmService()
    
    try:
        # 获取任务列表
        tasks = llm.decompose_idea(idea.idea)
        
        # 构建图
        graph = GraphBuilder.build_graph(idea_id, tasks)
        graphs[graph.graph_id] = graph
        
        return graph
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/execute")
async def execute_graph(request: ExecutionRequest):
    """执行任务图"""
    if request.graph_id not in graphs:
        raise HTTPException(status_code=404, detail="Graph not found")
    
    graph = graphs[request.graph_id]
    
    try:
        results = await execution_engine.execute(graph)
        return {
            "graph_id": request.graph_id,
            "status": "completed",
            "results": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/execute/node")
async def execute_single_node(graph_id: str, node_id: str):
    """执行单个节点"""
    if graph_id not in graphs:
        raise HTTPException(status_code=404, detail="Graph not found")
    
    graph = graphs[graph_id]
    execution_engine.graphs[graph_id] = graph
    
    try:
        result = await execution_engine.execute_node(graph_id, node_id)
        return {
            "node_id": node_id,
            "result": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status/{graph_id}", response_model=ExecutionStatus)
async def get_status(graph_id: str):
    """获取执行状态"""
    if graph_id not in graphs:
        raise HTTPException(status_code=404, detail="Graph not found")
    
    status = execution_engine.get_status(graph_id)
    if not status:
        raise HTTPException(status_code=404, detail="Status not found")
    
    return status


@router.get("/graph/{graph_id}")
async def get_graph(graph_id: str):
    """获取任务图"""
    if graph_id not in graphs:
        raise HTTPException(status_code=404, detail="Graph not found")
    
    return graphs[graph_id]


@router.get("/output/{graph_id}")
async def get_output(graph_id: str):
    """获取输出结果"""
    if graph_id not in graphs:
        raise HTTPException(status_code=404, detail="Graph not found")
    
    graph = graphs[graph_id]
    idea = ideas.get(graph.idea_id)
    
    # 汇总所有节点的输出
    output_data = {}
    for node in graph.nodes:
        if node.output_data:
            output_data[node.id] = {
                "title": node.title,
                "type": node.type.value,
                "status": node.status.value,
                "result": node.output_data
            }
    
    return OutputResult(
        output_id=str(uuid.uuid4()),
        graph_id=graph_id,
        idea=idea.idea if idea else "",
        product_structure=output_data,
        created_at=graph.created_at
    )


@router.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy", "service": "shore"}
