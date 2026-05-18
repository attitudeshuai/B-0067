/**
 * Cron选择器类型定义
 * 定义了所有核心数据结构和接口
 */

/**
 * Cron配置类型枚举
 */
export enum CronType {
  DAILY = 'daily',         // 每日
  WEEKLY = 'weekly',       // 每周
  MONTHLY = 'monthly',     // 每月
  YEARLY = 'yearly',       // 每年
  QUARTERLY = 'quarterly', // 每季度
  CUSTOM = 'custom'        // 自定义表达式
}

/**
 * 时间点（精确到分钟）
 */
export interface TimePoint {
  hour: number;    // 小时：0-23
  minute: number;  // 分钟：0-59
}

/**
 * 每日配置
 */
export interface DailyConfig {
  type: CronType.DAILY;
  times: TimePoint[];  // 一天中的多个时刻
}

/**
 * 每周配置
 */
export interface WeeklyConfig {
  type: CronType.WEEKLY;
  daysOfWeek: number[];  // 星期几：0-6（0=周日）
  times: TimePoint[];
}

/**
 * 每月配置
 */
export interface MonthlyConfig {
  type: CronType.MONTHLY;
  daysOfMonth: number[];  // 日期：1-31
  times: TimePoint[];
}

/**
 * 每年配置
 */
export interface YearlyConfig {
  type: CronType.YEARLY;
  months: number[];       // 月份：1-12
  daysOfMonth: number[];  // 日期：1-31
  times: TimePoint[];
}

/**
 * 每季度配置
 */
export interface QuarterlyConfig {
  type: CronType.QUARTERLY;
  quarters: number[];     // 季度：1-4
  monthInQuarter: number; // 季度中的第几个月：1-3
  daysOfMonth: number[];  // 日期：1-31
  times: TimePoint[];
}

/**
 * 自定义Cron表达式配置
 */
export interface CustomConfig {
  type: CronType.CUSTOM;
  expression: string;  // 标准cron表达式（5字段格式）
}

/**
 * Cron配置联合类型
 */
export type CronConfig =
  | DailyConfig
  | WeeklyConfig
  | MonthlyConfig
  | YearlyConfig
  | QuarterlyConfig
  | CustomConfig;

/**
 * Cron中文描述
 */
export interface CronDescription {
  summary: string;           // 简要描述
  detailed: string;          // 详细描述
  nextExecution?: string;    // 下次执行时间（可选）
}

/**
 * Cron选择器配置选项
 */
export interface CronPickerConfig {
  value?: string;                // cron表达式初始值
  mode?: 'simple' | 'professional';  // 默认模式
  allowModeSwitch?: boolean;     // 是否允许切换模式（默认true）
  showPreview?: boolean;         // 是否显示预览（默认true）
  fontSize?: number;             // 字体大小（默认14px）
  width?: number;                // 组件宽度
  height?: number;               // 组件高度
  onChange?: (cron: string, description: string) => void;  // 值变化回调
  onValidate?: (isValid: boolean, error?: string) => void; // 验证回调
}

/**
 * 验证结果
 */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  warnings?: string[];
}

/**
 * Cron选择器API接口
 */
export interface ICronPicker {
  /**
   * 获取当前cron表达式
   */
  getValue(): string;

  /**
   * 设置cron表达式
   */
  setValue(value: string): void;

  /**
   * 获取中文描述
   */
  getDescription(): CronDescription;

  /**
   * 验证当前配置
   */
  validate(): ValidationResult;

  /**
   * 打开配置弹窗
   */
  openConfig(): void;

  /**
   * 关闭配置弹窗
   */
  closeConfig(): void;

  /**
   * 切换模式
   */
  switchMode(mode: 'simple' | 'professional'): void;

  /**
   * 重置为默认值
   */
  reset(): void;

  /**
   * 销毁组件
   */
  destroy(): void;
}

/**
 * 解析器接口
 */
export interface ICronParser {
  parse(expression: string): CronConfig;
}

/**
 * 生成器接口
 */
export interface ICronGenerator {
  generate(config: CronConfig): string;
}

/**
 * 验证器接口
 */
export interface ICronValidator {
  validate(expression: string): ValidationResult;
  validateConfig(config: CronConfig): ValidationResult;
}

/**
 * 中文描述生成器接口
 */
export interface IChineseDescriptor {
  describe(expression: string): CronDescription;
  describeConfig(config: CronConfig): CronDescription;
}

/**
 * 插件接口（用于扩展）
 */
export interface CronConfigPlugin {
  type: string;
  name: string;
  icon?: string;
  renderUI(container: HTMLElement, config: any, onChange: (data: any) => void): void;
  parseConfig(data: any): string;
  validateConfig(data: any): ValidationResult;
  destroy?(): void;
}
