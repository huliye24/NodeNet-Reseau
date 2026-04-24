"""
Pydantic models for Shore
"""

from typing import Optional, List, Dict, Any
from enum import Enum
from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class NodeStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    DONE = "done"
    FAILED = "failed"


class NodeType(str, Enum):
    IDEA_INPUT = "idea_input"
    TASK = "task"
    AGENT_PM = "agent_pm"
    AGENT_DEV = "agent_dev"
    AGENT_DESIGN = "agent_design"
    AGENT_GROWTH = "agent_growth"
    OUTPUT = "output"


class IdeaInput(BaseModel):
    idea: str = Field(..., description="用户的创业想法")


class IdeaOutput(BaseModel):
    idea_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    idea: str
    status: str = "received"
    created_at: datetime = Field(default_factory=datetime.now)


class TaskNode(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: NodeType
    title: str
    description: Optional[str] = None
    input_data: Optional[Dict[str, Any]] = None
    output_data: Optional[Dict[str, Any]] = None
    status: NodeStatus = NodeStatus.PENDING
    dependencies: List[str] = Field(default_factory=list)
    agent_type: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class TaskGraph(BaseModel):
    graph_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    idea_id: str
    nodes: List[TaskNode] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)


class ExecutionRequest(BaseModel):
    graph_id: str
    start_node_id: Optional[str] = None


class ExecutionStatus(BaseModel):
    graph_id: str
    total_nodes: int
    pending_nodes: int
    running_nodes: int
    done_nodes: int
    failed_nodes: int
    current_node_id: Optional[str] = None
    progress: float = 0.0


class OutputResult(BaseModel):
    output_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    graph_id: str
    idea: str
    product_structure: Optional[Dict[str, Any]] = None
    prd: Optional[Dict[str, Any]] = None
    code_structure: Optional[Dict[str, Any]] = None
    growth_strategy: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=datetime.now)
