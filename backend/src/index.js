/**
 * Cron选择器后端API服务
 * 提供cron表达式验证、解析和任务调度功能
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cronParser = require('cron-parser');

const app = express();
const PORT = process.env.PORT || 8000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// 中间件
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN }));
app.use(compression());
app.use(express.json());
app.use(morgan('combined'));

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API根路径
app.get('/', (req, res) => {
  res.json({
    name: 'Cron Picker API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      validate: '/api/cron/validate',
      parse: '/api/cron/parse',
      nextExecutions: '/api/cron/next-executions'
    }
  });
});

/**
 * 验证cron表达式
 * POST /api/cron/validate
 * Body: { "expression": "0 9 * * *" }
 */
app.post('/api/cron/validate', (req, res) => {
  try {
    const { expression } = req.body;

    if (!expression) {
      return res.status(400).json({
        success: false,
        error: 'Cron表达式不能为空'
      });
    }

    // 使用cron-parser验证
    cronParser.parseExpression(expression);

    res.json({
      success: true,
      isValid: true,
      expression: expression
    });
  } catch (error) {
    res.json({
      success: true,
      isValid: false,
      error: error.message
    });
  }
});

/**
 * 解析cron表达式
 * POST /api/cron/parse
 * Body: { "expression": "0 9 * * *" }
 */
app.post('/api/cron/parse', (req, res) => {
  try {
    const { expression } = req.body;

    if (!expression) {
      return res.status(400).json({
        success: false,
        error: 'Cron表达式不能为空'
      });
    }

    const interval = cronParser.parseExpression(expression);
    const fields = interval.fields;

    res.json({
      success: true,
      expression: expression,
      fields: {
        second: fields.second,
        minute: fields.minute,
        hour: fields.hour,
        dayOfMonth: fields.dayOfMonth,
        month: fields.month,
        dayOfWeek: fields.dayOfWeek
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 获取下次执行时间
 * POST /api/cron/next-executions
 * Body: { "expression": "0 9 * * *", "count": 5 }
 */
app.post('/api/cron/next-executions', (req, res) => {
  try {
    const { expression, count = 5 } = req.body;

    if (!expression) {
      return res.status(400).json({
        success: false,
        error: 'Cron表达式不能为空'
      });
    }

    const interval = cronParser.parseExpression(expression);
    const executions = [];

    for (let i = 0; i < Math.min(count, 10); i++) {
      executions.push(interval.next().toString());
    }

    res.json({
      success: true,
      expression: expression,
      nextExecutions: executions
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 生成中文描述
 * POST /api/cron/describe
 * Body: { "expression": "0 9 * * 1-5" }
 */
app.post('/api/cron/describe', (req, res) => {
  try {
    const { expression } = req.body;

    if (!expression) {
      return res.status(400).json({
        success: false,
        error: 'Cron表达式不能为空'
      });
    }

    // 这里应该调用前端的描述生成器逻辑
    // 简化示例，实际应该实现完整的中文描述
    const interval = cronParser.parseExpression(expression);

    res.json({
      success: true,
      expression: expression,
      description: {
        summary: '定时任务',
        detailed: `表达式: ${expression}`
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'API端点不存在'
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 Cron Picker API服务已启动`);
  console.log(`📍 监听端口: ${PORT}`);
  console.log(`🌐 CORS允许: ${CORS_ORIGIN}`);
  console.log(`⏰ 启动时间: ${new Date().toISOString()}`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到SIGTERM信号，正在关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('收到SIGINT信号，正在关闭服务器...');
  process.exit(0);
});
