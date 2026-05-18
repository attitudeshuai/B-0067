# Cron选择器后端API

提供cron表达式验证、解析和任务调度相关的API服务。

## 功能特性

- ✅ Cron表达式验证
- ✅ Cron表达式解析
- ✅ 计算下次执行时间
- ✅ 生成中文描述
- ✅ Redis缓存支持
- ✅ 健康检查端点
- ✅ CORS跨域支持

## API端点

### 健康检查
```
GET /health
```

### 验证表达式
```
POST /api/cron/validate
Content-Type: application/json

{
  "expression": "0 9 * * *"
}

响应:
{
  "success": true,
  "isValid": true,
  "expression": "0 9 * * *"
}
```

### 解析表达式
```
POST /api/cron/parse
Content-Type: application/json

{
  "expression": "0 9 * * 1-5"
}

响应:
{
  "success": true,
  "expression": "0 9 * * 1-5",
  "fields": {
    "minute": [0],
    "hour": [9],
    "dayOfMonth": [1-31],
    "month": [1-12],
    "dayOfWeek": [1,2,3,4,5]
  }
}
```

### 获取下次执行时间
```
POST /api/cron/next-executions
Content-Type: application/json

{
  "expression": "0 9 * * *",
  "count": 5
}

响应:
{
  "success": true,
  "expression": "0 9 * * *",
  "nextExecutions": [
    "2025-01-28T09:00:00+08:00",
    "2025-01-29T09:00:00+08:00",
    ...
  ]
}
```

## 本地开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产模式
npm start
```

## 环境变量

```bash
PORT=8000
CORS_ORIGIN=http://localhost:3000
NODE_ENV=production
REDIS_URL=redis://localhost:6379
```

## Docker部署

```bash
# 构建镜像
docker build -t cron-picker-backend .

# 运行容器
docker run -p 8000:8000 cron-picker-backend
```
