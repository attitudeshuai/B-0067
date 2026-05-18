# 前端Dockerfile - 多阶段构建
FROM node:18-alpine AS builder

# 设置工作目录
WORKDIR /app

# 复制package文件 (从项目根目录)
COPY package*.json ./
COPY tsconfig.json ./
COPY jest.config.js ./

# 安装依赖
RUN npm ci

# 复制源代码 (从项目根目录)
COPY src/ ./src/
COPY examples/ ./examples/
COPY tests/ ./tests/

# 构建TypeScript
RUN npm run build

# 生产阶段 - Nginx
FROM nginx:1.25-alpine

# 复制自定义nginx配置 (从frontend目录)
COPY frontend/nginx.conf /etc/nginx/nginx.conf

# 复制编译后的文件
COPY --from=builder /app/dist /usr/share/nginx/html/dist
COPY --from=builder /app/examples /usr/share/nginx/html/examples

# 复制静态资源 (从项目根目录)
COPY src/components/cronpicker/styles /usr/share/nginx/html/styles

# 创建首页（客户端重定向到示例页面）
RUN echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Webix Cron选择器</title><meta http-equiv="refresh" content="0;url=/examples/simple-demo.html"></head><body><p>正在跳转到演示页面...</p><p>如果没有自动跳转，请点击 <a href="/examples/simple-demo.html">这里</a></p></body></html>' > /usr/share/nginx/html/index.html

# 创建健康检查端点
RUN echo '<!DOCTYPE html><html><body>OK</body></html>' > /usr/share/nginx/html/health

# 暴露端口
EXPOSE 80

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]
