# 智能简历分析系统

<div align="center">

**AI 赋能的智能简历分析系统** - 基于 Python + FastAPI + React 的简历解析、关键信息提取与岗位匹配评分系统

[![Python](https://img.shields.io/badge/Python-3.10-blue?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue?logo=typescript)](https://www.typescriptlang.org/)

</div>

---

## 项目介绍

这是一个完整的智能简历分析系统，能够自动解析上传的 PDF 简历，提取关键信息，并利用 AI 模型对简历进行评分和关键词匹配，帮助招聘者快速筛选候选人。

### 核心功能

- **简历上传与解析**：支持 PDF 格式简历上传，自动提取文本内容
- **关键信息提取**：利用 AI 模型提取姓名、电话、邮箱、工作年限、学历等关键信息
- **岗位匹配评分**：根据岗位需求计算匹配度评分，分析技能匹配率
- **结果缓存**：基于 Redis 的缓存机制，避免重复计算
- **前端界面**：简洁易用的 React 前端，支持部署到 GitHub Pages

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (React)                          │
│                    GitHub Pages 部署                         │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP API
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    后端 (FastAPI)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ PDF解析模块  │  │  AI分析模块  │  │  缓存模块   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────┬───────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │  Redis   │   │ 阿里云AI  │   │  本地存储 │
    │  缓存    │   │ DashScope │   │  内存    │
    └──────────┘   └──────────┘   └──────────┘
```

## 技术栈

### 后端技术

| 技术 | 版本 | 说明 |
|------|------|------|
| Python | 3.10+ | 开发语言 |
| FastAPI | 0.109 | Web 框架 |
| pdfplumber | 0.10.3 | PDF 解析 |
| OpenAI SDK | 1.12.0 | AI 接口调用 |
| Redis | 5.0.1 | 缓存服务 |
| Pydantic | 2.5.3 | 数据验证 |

### 前端技术

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.2 | UI 框架 |
| TypeScript | 5.2 | 开发语言 |
| Vite | 5.0 | 构建工具 |
| Tailwind CSS | 3.4 | 样式框架 |
| Axios | 1.6 | HTTP 客户端 |

## 项目结构

```
smart-resume-analyzer/
├── backend/                      # 后端应用
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py            # 配置管理
│   │   ├── main.py              # FastAPI 主应用
│   │   ├── models.py            # 数据模型
│   │   └── services/            # 业务服务
│   │       ├── __init__.py
│   │       ├── ai_service.py    # AI 分析服务
│   │       ├── cache_service.py # 缓存服务
│   │       └── pdf_parser.py    # PDF 解析服务
│   ├── .env                     # 环境变量
│   ├── .env.example             # 环境变量示例
│   ├── Dockerfile               # Docker 构建文件
│   ├── index.py                 # FC 入口函数
│   ├── requirements.txt         # Python 依赖
│   └── run.py                   # 本地运行脚本
│
├── frontend/                    # 前端应用
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── index.ts         # API 接口
│   │   ├── types/
│   │   │   └── index.ts         # 类型定义
│   │   ├── App.tsx              # 主组件
│   │   ├── index.css            # 样式文件
│   │   └── main.tsx             # 入口文件
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── docker-compose.yml           # Docker Compose 配置
├── s.yaml                       # 阿里云 FC 部署配置
└── README.md
```

## 快速开始

### 环境要求

| 依赖 | 版本 | 必需 |
|------|------|------|
| Python | 3.10+ | 是 |
| Node.js | 18+ | 是 |
| Redis | 6+ | 可选（缓存功能） |

### 1. 克隆项目

```bash
git clone https://github.com/yourusername/smart-resume-analyzer.git
cd smart-resume-analyzer
```

### 2. 配置环境变量

```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件：

```env
AI_API_KEY=your_api_key_here          # 阿里云百炼 API Key
AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
AI_MODEL=qwen-plus
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0
```

### 3. 启动后端

```bash
# 安装依赖
pip install -r requirements.txt

# 启动服务
python run.py
```

后端服务启动于 `http://localhost:8000`

### 4. 启动前端

```bash
cd ../frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务启动于 `http://localhost:5173`

## Docker 部署

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 停止服务
docker-compose down
```

## 阿里云函数计算部署

### 前置准备

1. 安装 Serverless Devs 工具：
```bash
npm install -g @serverless-devs/s
```

2. 配置阿里云凭证：
```bash
s config add
```

### 部署命令

```bash
# 部署到阿里云 FC
s deploy
```

## API 接口文档

### 1. 上传简历

```
POST /api/resume/upload
Content-Type: multipart/form-data

参数：
- file: PDF 文件

响应：
{
  "resume_id": "abc123",
  "message": "简历上传并解析成功",
  "parsed": true
}
```

### 2. 分析简历

```
GET /api/resume/{resume_id}/analyze

响应：
{
  "resume_id": "abc123",
  "resume_info": {
    "basic_info": {
      "name": "张三",
      "phone": "13800138000",
      "email": "zhangsan@example.com",
      "address": "北京市"
    },
    "job_intent": {
      "position": "Python开发工程师",
      "expected_salary": "20k-30k"
    },
    "background": {
      "work_years": "5年",
      "education": "本科 计算机科学",
      "projects": ["项目A", "项目B"]
    }
  },
  "cached": false
}
```

### 3. 岗位匹配

```
POST /api/resume/{resume_id}/match
Content-Type: application/json

请求体：
{
  "description": "3年以上Python开发经验，熟悉FastAPI..."
}

响应：
{
  "resume_id": "abc123",
  "resume_info": {...},
  "match_result": {
    "overall_score": 85.0,
    "skill_match_rate": 80.0,
    "experience_relevance": 90.0,
    "education_match": true,
    "matched_skills": ["Python", "FastAPI"],
    "missing_skills": ["Docker"],
    "suggestions": ["建议加强容器化技术学习"]
  },
  "cached": false
}
```

## 前端部署到 GitHub Pages

1. 修改 `frontend/package.json` 中的 `homepage` 字段：
```json
{
  "homepage": "https://yourusername.github.io/smart-resume-analyzer"
}
```

2. 修改 `frontend/vite.config.ts` 中的 `base` 字段：
```typescript
export default defineConfig({
  base: '/smart-resume-analyzer/',
  // ...
})
```

3. 部署：
```bash
cd frontend
npm run deploy
```

## 功能演示

### 简历上传
![上传简历](docs/upload.png)

### 信息提取
![信息提取](docs/analysis.png)

### 岗位匹配
![岗位匹配](docs/match.png)

## 常见问题

### Q: PDF 解析失败怎么办？

检查 PDF 文件是否为扫描件或图片格式，本系统仅支持文本型 PDF。如果是扫描件，需要先进行 OCR 处理。

### Q: AI 分析返回空结果？

检查 API Key 是否正确配置，以及阿里云百炼服务是否正常。

### Q: Redis 连接失败？

系统支持无 Redis 运行，缓存功能会被自动禁用，数据将存储在内存中。

## 许可证

MIT License
