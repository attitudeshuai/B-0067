# 后端API Dockerfile
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 安装dumb-init (用于正确处理信号)
RUN apk add --no-cache dumb-init

# 复制package文件
COPY package*.json ./

# 安装依赖
RUN npm install --only=production

# 复制源代码
COPY src/ ./src/

# 创建日志目录
RUN mkdir -p logs

# 设置非root用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:8000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 使用dumb-init启动
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/index.js"]
