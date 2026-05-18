# 项目结构说明

本项目采用标准的Docker前后端分离架构。

## 📁 目录结构

```
cron-picker/
├── README.md                    # 项目主文档
├── docker-compose.yml           # Docker编排配置
├── DESIGN.md                    # 设计文档
├── QUICKSTART.md                # 快速开始
│
├── frontend/                    # 前端代码
│   ├── Dockerfile              # 前端Docker镜像
│   ├── nginx.conf              # Nginx配置
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/                    # 源代码(保留原位置)
│   ├── examples/               # 示例(保留原位置)
│   ├── tests/                  # 测试(保留原位置)
│   └── dist/                   # 编译输出(保留原位置)
│
└── backend/                     # 后端代码
    ├── Dockerfile              # 后端Docker镜像
    ├── package.json
    ├── src/
    │   └── index.js            # API服务入口
    ├── logs/                   # 日志目录
    └── README.md
```

## 🚀 快速启动

### 使用Docker Compose (推荐)

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

启动后访问:
- 前端: http://localhost:8080
- 后端API: http://localhost:3000
- API文档: http://localhost:3000

### 本地开发

**前端:**
```bash
# 源代码在项目根目录
npm install
npm run build
npm run dev
```

**后端:**
```bash
cd backend
npm install
npm run dev
```

## 📝 文件移动说明

由于Windows文件权限限制，前端源代码(`src/`, `examples/`, `tests/`, `dist/`)保留在项目根目录。

Docker构建时会自动从根目录复制这些文件。

**如需手动整理:**

```bash
# Windows PowerShell
Move-Item -Path src -Destination frontend/
Move-Item -Path examples -Destination frontend/
Move-Item -Path tests -Destination frontend/
Move-Item -Path dist -Destination frontend/
Copy-Item package.json frontend/
Copy-Item tsconfig.json frontend/
Copy-Item jest.config.js frontend/
```

## 🔧 配置说明

### 端口配置

在 `docker-compose.yml` 中修改:

```yaml
services:
  frontend:
    ports:
      - "8080:80"  # 宿主机:容器
  backend:
    ports:
      - "3000:3000"
```

### 环境变量

创建 `.env` 文件:

```bash
# 前端
NGINX_PORT=8080

# 后端
API_PORT=3000
CORS_ORIGIN=http://localhost:8080
NODE_ENV=production

# Redis
REDIS_PORT=6379
```

## 📦 服务说明

### Frontend (Nginx)
- 静态文件服务
- 自动GZIP压缩
- 健康检查
- 缓存策略

### Backend (Node.js)
- RESTful API
- Cron表达式处理
- Redis缓存
- 日志记录

### Redis
- 任务队列
- 会话缓存
- 持久化存储

## 🧪 测试

```bash
# 前端测试
npm test

# 后端测试
cd backend
npm test

# 容器健康检查
docker-compose ps
```

## 📚 相关文档

- [README.md](README.md) - 完整项目文档
- [DESIGN.md](DESIGN.md) - 设计方案
- [QUICKSTART.md](QUICKSTART.md) - 快速开始
- [backend/README.md](backend/README.md) - 后端API文档
