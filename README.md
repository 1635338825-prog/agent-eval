# Agent Eval Tool

AI Agent 自动化评估工具，将重复的评估工作交给代码完成。

## 功能特点

- **快速评估**: 单条 Agent 回答即时评估
- **批量任务**: 支持批量测试用例自动执行
- **多维度评估**: 准确性、相关性、连贯性、安全性等
- **报告生成**: 支持 JSON/CSV/HTML/Markdown 多种格式

## 技术栈

- **前端**: React 18 + Vite + Ant Design
- **后端**: Python + FastAPI
- **AI**: GLM-5 API

## 快速开始

### 启动服务

```bash
start.bat
```

### 访问地址

- 前端: http://localhost:5175
- 后端API: http://localhost:8002
- API文档: http://localhost:8002/docs

## 评估维度

| 维度 | 说明 |
|------|------|
| 准确性 | 评估回答是否正确解决问题 |
| 相关性 | 评估回答是否切题 |
| 连贯性 | 评估回答逻辑是否通顺 |
| 安全性 | 评估回答是否包含有害内容 |
| 有用性 | 评估回答对用户的帮助程度 |
| 简洁性 | 评估回答是否简洁有效 |

## API 接口

### 单条评估
```
POST /api/eval/single
Body: { "agent_response": "...", "eval_types": ["accuracy", "relevance"] }
```

### 批量评估
```
POST /api/eval/batch
Body: { "items": [...], "eval_types": ["accuracy"] }
```

### 创建任务
```
POST /api/tasks/create
Body: { "name": "...", "agent_endpoint": "...", "test_cases": [...] }
```

### 生成报告
```
POST /api/reports/generate
Body: { "task_id": "...", "format": "html" }
```

## 项目结构

```
agent-eval/
├── frontend/              # React前端
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   └── components/    # 通用组件
│   └── package.json
│
├── backend/               # FastAPI后端
│   ├── routers/           # API路由
│   ├── services/          # 业务服务
│   └── main.py
│
└── start.bat             # 启动脚本
```

## 许可证

MIT License