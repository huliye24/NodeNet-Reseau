"""
LLM Service for Shore - Task decomposition using OpenAI
"""

import os
import json
from typing import List, Dict, Any, Optional
from openai import OpenAI


class LLMService:
    def __init__(self, api_key: Optional[str] = None):
        self.client = OpenAI(api_key=api_key or os.getenv("OPENAI_API_KEY"))
        self.model = os.getenv("LLM_MODEL", "gpt-4o-mini")
    
    def decompose_idea(self, idea: str) -> List[Dict[str, Any]]:
        """
        将创业想法拆解为任务列表
        """
        prompt = f"""你是一个专业的创业顾问和产品经理。请将以下创业想法拆解为具体的任务列表。

创业想法: {idea}

请以JSON格式返回任务列表，每个任务包含:
- title: 任务标题
- description: 任务描述
- type: 任务类型 (task, agent_pm, agent_dev, agent_design, agent_growth)
- estimated_time: 预估时间（小时）
- priority: 优先级 (P0, P1, P2)

只返回JSON数组，不要其他内容。"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个专业的创业顾问和产品经理。"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.7
        )
        
        result = json.loads(response.choices[0].message.content)
        
        # 处理返回的JSON，确保是任务列表格式
        if "tasks" in result:
            return result["tasks"]
        elif isinstance(result, list):
            return result
        else:
            return [result]
    
    def optimize_tasks(self, tasks: List[Dict[str, Any]], idea: str) -> List[Dict[str, Any]]:
        """
        PM Agent - 优化任务分解
        """
        prompt = f"""请优化以下任务列表，使其更适合创业MVP开发。

原始想法: {idea}

原始任务:
{json.dumps(tasks, ensure_ascii=False, indent=2)}

请优化任务列表，确保:
1. 任务之间有清晰的依赖关系
2. MVP阶段聚焦核心功能
3. 返回优化后的JSON任务列表"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个专业的PM，擅长任务分解和项目管理。"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.5
        )
        
        result = json.loads(response.choices[0].message.content)
        return result.get("optimized_tasks", result.get("tasks", tasks))
    
    def generate_code(self, task: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Dev Agent - 生成代码
        """
        prompt = f"""作为Dev Agent，请为以下任务生成代码。

任务: {task.get('title')}
描述: {task.get('description', '')}

上下文:
{json.dumps(context, ensure_ascii=False, indent=2)}

请生成代码实现，返回JSON格式:
{{"code": "代码内容", "language": "编程语言", "notes": "实现说明"}}

只返回JSON，不要其他内容。"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个全栈开发工程师，擅长生成高质量代码。"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.3
        )
        
        return json.loads(response.choices[0].message.content)
    
    def generate_design(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """
        Design Agent - 生成UI设计
        """
        prompt = f"""作为Design Agent，请为以下任务生成UI设计方案。

任务: {task.get('title')}
描述: {task.get('description', '')}

请返回JSON格式的设计方案:
{{"components": ["组件列表"], "layout": "布局描述", "styles": "样式说明", "color_palette": ["配色方案"]}}

只返回JSON，不要其他内容。"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个专业的UI/UX设计师。"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.5
        )
        
        return json.loads(response.choices[0].message.content)
    
    def generate_growth_strategy(self, product: Dict[str, Any]) -> Dict[str, Any]:
        """
        Growth Agent - 生成增长策略
        """
        prompt = f"""作为Growth Agent，请为以下产品生成增长策略。

产品信息:
{json.dumps(product, ensure_ascii=False, indent=2)}

请返回JSON格式的增长策略:
{{"strategies": ["策略列表"], "channels": ["渠道列表"], "kpis": ["KPI指标"], "timeline": "时间线"}}

只返回JSON，不要其他内容。"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "你是一个专业的增长黑客，擅长用户获取和留存。"},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.6
        )
        
        return json.loads(response.choices[0].message.content)


# 全局实例
llm_service = LLMService()
