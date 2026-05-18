# Webix Cron选择器组件

一个基于 Webix 和 TypeScript 的企业级 Cron 选择器组件，提供简单模式和专业模式，适配国企中老年用户和技术人员。

## 📁 项目结构

```
cron-picker/
├── README.md                      # 项目说明书
├── docker-compose.yml             # Docker编排文件
├── DESIGN.md                      # 详细设计文档
├── QUICKSTART.md                  # 快速开始指南
│
├── frontend/                      # 前端代码
│   ├── Dockerfile                 # 前端Docker镜像
│   ├── nginx.conf                 # Nginx配置
│   ├── package.json               # 依赖配置
│   ├── tsconfig.json              # TypeScript配置
│   ├── jest.config.js             # 测试配置
│   │
│   ├── src/                       # 源代码
│   │   └── components/
│   │       └── cronpicker/        # Cron选择器组件
│   │           ├── types.ts       # 类型定义
│   │           ├── index.ts       # 组件入口
│   │           ├── CronPicker.ts  # 主组件
│   │           ├── core/          # 核心功能
│   │           │   ├── parser.ts
│   │           │   ├── generator.ts
│   │           │   └── validator.ts
│   │           ├── services/      # 服务层
│   │           │   └── descriptor.ts
│   │           ├── state/         # 状态管理
│   │           │   └── CronState.ts
│   │           └── styles/        # 样式文件
│   │               └── main.css
│   │
│   ├── examples/                  # 示例文件
│   │   ├── simple-demo.html       # 简单演示(可直接运行)
│   │   └── basic.html             # 完整示例
│   │
│   ├── tests/                     # 测试文件
│   │   ├── parser.test.ts
│   │   └── descriptor.test.ts
│   │
│   └── dist/                      # 编译输出目录
│
└── backend/                       # 后端API (可选)
    ├── Dockerfile                 # 后端Docker镜像
    ├── package.json               # 依赖配置
    ├── src/
    │   ├── index.js              # 入口文件
    │   └── routes/
    │       └── cron.js           # Cron相关API
    └── README.md                  # 后端说明
```

## 🚀 快速开始

### 方法1: Docker 部署 (推荐)

**前置要求:**
- Docker 20.10+
- Docker Compose 2.0+

**启动服务:**

```bash
# 1. 克隆/下载项目
cd cron-picker

# 2. 启动所有服务
docker-compose up -d

# 3. 访问应用
# 前端: http://localhost:8080
# API文档: http://localhost:3000/api-docs
```

**查看日志:**
```bash
docker-compose logs -f
```

**停止服务:**
```bash
docker-compose down
```

### 方法2: 本地开发

**前端开发:**

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 运行测试
npm test
```

**立即体验 (无需编译):**

```bash
# 直接在浏览器打开
file:///C:/code/cron/examples/simple-demo.html

# 或使用HTTP服务器
npx http-server . -p 8080
# 访问 http://localhost:8080/examples/simple-demo.html
```

## ✨ 核心功能

### 双模式支持
- **简单模式**: 可视化配置界面，无需理解cron表达式
- **专业模式**: 直接编辑cron表达式，支持所有高级语法

### 时间配置类型
- ✅ 每日定时 (Daily)
- ✅ 每周定时 (Weekly) - 支持工作日、周末快捷选择
- ✅ 每月定时 (Monthly)
- ✅ 每年定时 (Yearly)
- ✅ 每季度定时 (Quarterly)
- ✅ 自定义表达式 (Custom)

### 智能中文描述
- 自动生成易读的中文描述
- 智能识别时段 (凌晨、早上、上午、中午、下午、傍晚、晚上)
- 特殊场景识别 (工作日、周末)

### 用户体验优化
- 📱 响应式设计 (最小支持 1366×768)
- 🔤 可调节字体大小 (推荐中老年用户使用 16px)
- ⚡ 实时预览
- ✔️ 完善的输入验证和错误提示
- ♿ 无障碍支持 (键盘导航、高对比度)

## 📖 使用示例

### 基础使用

```typescript
import { CronPicker } from './components/cronpicker';

// 创建选择器实例
const picker = new CronPicker({
  value: '0 9 * * 1-5',  // 工作日上午9点
  fontSize: 16,           // 大字体模式
  onChange: (cron, description) => {
    console.log('Cron表达式:', cron);
    console.log('中文描述:', description);
  }
});

// 打开配置弹窗
picker.openConfig();
```

### 常见场景示例

```javascript
// 1. 每天上午9点
'0 9 * * *'
// 描述: 每天上午9点执行

// 2. 工作日上午9点和下午2点
'0 9,14 * * 1-5'
// 描述: 每个工作日(周一至周五)上午9点、下午2点执行

// 3. 每月1日和15日上午9点
'0 9 1,15 * *'
// 描述: 每月1日、15日上午9点执行

// 4. 每季度第一个月1日凌晨2点
'0 2 1 1,4,7,10 *'
// 描述: 每年第1季度、第2季度、第3季度、第4季度第1个月1日凌晨2点执行
```

### 工具函数

```typescript
import { parseCron, generateCron, describeCron, validateCron } from './components/cronpicker';

// 解析表达式
const config = parseCron('0 9 * * 1-5');
console.log(config);
// { type: 'weekly', daysOfWeek: [1,2,3,4,5], times: [{ hour: 9, minute: 0 }] }

// 生成表达式
const cron = generateCron({
  type: 'daily',
  times: [{ hour: 9, minute: 0 }]
});
console.log(cron); // "0 9 * * *"

// 生成中文描述
const desc = describeCron('0 9 * * 1-5');
console.log(desc.detailed);
// "每个工作日(周一至周五)上午9点执行"

// 验证表达式
const validation = validateCron('0 9 * * 1-5');
console.log(validation.isValid); // true
```

## 🔧 API文档

### CronPicker 类

#### 构造函数选项

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| value | string | '0 9 * * *' | 初始cron表达式 |
| mode | 'simple' \| 'professional' | 'simple' | 默认模式 |
| allowModeSwitch | boolean | true | 是否允许切换模式 |
| showPreview | boolean | true | 是否显示预览 |
| fontSize | number | 14 | 字体大小(px) |
| onChange | function | - | 值变化回调 |

#### 主要方法

| 方法 | 返回值 | 描述 |
|------|--------|------|
| getValue() | string | 获取当前cron表达式 |
| setValue(value) | void | 设置cron表达式 |
| getDescription() | CronDescription | 获取中文描述 |
| validate() | ValidationResult | 验证当前配置 |
| openConfig() | void | 打开配置弹窗 |
| closeConfig() | void | 关闭配置弹窗 |
| switchMode(mode) | void | 切换模式 |
| reset() | void | 重置为默认值 |

## 🐳 Docker配置说明

### 服务组成

**frontend** (端口 8080)
- Nginx 静态文件服务
- 编译后的前端资源
- 示例页面

**backend** (端口 3000, 可选)
- Node.js API服务
- Cron表达式验证API
- 任务调度API

### 环境变量

```bash
# 前端配置
NGINX_PORT=8080
NODE_ENV=production

# 后端配置
API_PORT=3000
CORS_ORIGIN=http://localhost:8080
```

### 自定义配置

编辑 `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - "8080:80"  # 修改端口映射
    environment:
      - NODE_ENV=production
```

## 📝 Cron表达式格式

组件使用标准的5字段cron表达式:

```
分 时 日 月 周
│  │  │  │  │
│  │  │  │  └─ 星期 (0-6, 0=周日)
│  │  │  └──── 月份 (1-12)
│  │  └─────── 日期 (1-31)
│  └────────── 小时 (0-23)
└───────────── 分钟 (0-59)
```

**特殊字符:**
- `*` - 任意值
- `,` - 多个值 (例: 1,2,3)
- `-` - 范围 (例: 1-5)
- `/` - 步长 (例: */5)

## 🧪 测试

```bash
# 运行所有测试
npm test

# 运行特定测试
npm test -- parser.test.ts

# 查看测试覆盖率
npm test -- --coverage
```

**测试覆盖:**
- ✅ Cron表达式解析
- ✅ Cron表达式生成
- ✅ 中文描述生成
- ✅ 输入验证
- ✅ 边界情况处理

## 📚 文档

- [DESIGN.md](DESIGN.md) - 详细设计方案
- [QUICKSTART.md](QUICKSTART.md) - 快速开始指南
- [API.md](API.md) - 完整API文档 (待创建)

## 🛠️ 技术栈

**前端:**
- TypeScript 5.0+
- Webix 9.0+
- Jest (测试)

**后端 (可选):**
- Node.js 18+
- Express 4+
- cron-parser

**部署:**
- Docker & Docker Compose
- Nginx

## 🎯 适用场景

- ✅ 企业级任务调度系统
- ✅ 定时任务管理平台
- ✅ 报表生成系统
- ✅ 数据备份配置
- ✅ 系统维护任务配置

## 🤝 贡献指南

欢迎提交Issue和Pull Request!

**开发流程:**

1. Fork本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## ⚠️ 注意事项

1. **日期边界**: 29-31日在某些月份可能不存在
2. **时区**: cron表达式基于服务器时区
3. **浏览器兼容**: 推荐Chrome 90+, Firefox 88+, Safari 14+
4. **Webix版本**: 推荐Webix 9.0+

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 📧 联系方式

- 提交Issue: [GitHub Issues](https://github.com/yourusername/cron-picker/issues)
- 邮件: your-email@example.com

---

**版本**: 1.0.0
**最后更新**: 2025-01-27
**维护状态**: ✅ 积极维护
