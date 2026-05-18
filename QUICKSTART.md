# Webix Cron选择器 - 快速测试指南

## 问题说明

由于TypeScript模块编译后的代码在浏览器中需要特殊的模块加载器（如webpack、rollup等），直接在HTML中引用可能会出现问题。

## 解决方案

### 方案1：使用简化演示（立即可用）

我创建了一个不依赖编译的纯JavaScript演示页面：

**直接打开文件：**
```
examples/simple-demo.html
```

这个文件包含：
- ✅ Cron表达式解析功能
- ✅ 中文描述生成
- ✅ 多个实用示例
- ✅ 无需编译，直接在浏览器中运行

**功能演示：**
1. 解析任意cron表达式
2. 查看中文描述
3. 常见场景快速测试
4. 从配置生成表达式

### 方案2：完整组件（需要构建工具）

如果要使用完整的Webix UI组件（带弹窗界面），需要：

**步骤1：安装打包工具**
```bash
npm install --save-dev webpack webpack-cli ts-loader
```

**步骤2：创建webpack配置**
创建 `webpack.config.js`：
```javascript
const path = require('path');

module.exports = {
  entry: './src/components/cronpicker/index.ts',
  mode: 'development',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  output: {
    filename: 'cronpicker.bundle.js',
    path: path.resolve(__dirname, 'dist'),
    library: 'CronPicker',
    libraryTarget: 'umd',
    globalObject: 'this'
  },
};
```

**步骤3：构建**
```bash
npx webpack
```

**步骤4：在HTML中使用**
```html
<script src="dist/cronpicker.bundle.js"></script>
```

## 立即测试

**最简单的方法：**

1. 在浏览器中打开：
   ```
   file:///c:/code/cron/examples/simple-demo.html
   ```

2. 或者使用HTTP服务器：
   ```bash
   # 如果已安装Python
   python -m http.server 8000

   # 然后访问
   # http://localhost:8000/examples/simple-demo.html
   ```

## 功能测试清单

在simple-demo.html中，你可以测试：

- [x] 每天上午9点：`0 9 * * *`
- [x] 每天3次：`0 9,14,18 * * *`
- [x] 工作日上午9点：`0 9 * * 1-5`
- [x] 每月1日和15日：`0 9 1,15 * *`
- [x] 自定义表达式解析
- [x] 中文描述生成
- [x] 时段识别（凌晨、早上、上午等）
- [x] 特殊场景识别（工作日、周末）

## 核心功能代码

simple-demo.html已经包含了完整的：

1. **Cron解析器** - 解析标准5字段表达式
2. **中文描述生成器** - 自动生成易读描述
3. **时间格式化** - 智能识别时段
4. **验证功能** - 错误提示

## 下一步

如果需要完整的Webix UI界面（可视化配置弹窗），请告诉我，我会帮你配置webpack打包。

目前的simple-demo.html可以让你**立即**测试核心功能！
