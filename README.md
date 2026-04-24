# Shore - AI Startup Collaboration OS

一个由"人 + AI Agent + 任务节点"组成的创业协作操作系统。

## 核心功能

1. **Idea Input** - 用户输入创业想法
2. **Task Decomposition** - AI 将 idea 拆解为任务
3. **Task Graph** - 构建任务依赖关系图 (DAG)
4. **Execution Engine** - 执行任务网络
5. **Output System** - 输出结构化结果

## 技术栈

- **后端**: FastAPI + Python
- **前端**: Next.js + React
- **AI**: OpenAI GPT API
- **可视化**: React Flow

## 快速开始

### 后端启动
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 前端启动
```bash
cd frontend
npm install
npm run dev
```

## API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/idea | 提交创业想法 |
| POST | /api/graph | 构建任务图 |
| POST | /api/execute | 执行任务 |
| GET | /api/status | 获取执行状态 |
| GET | /api/output | 获取输出结果 |

## 许可证

MIT
