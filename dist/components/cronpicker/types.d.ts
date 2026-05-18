/**
 * Cron选择器类型定义
 * 定义了所有核心数据结构和接口
 */
/**
 * Cron配置类型枚举
 */
export declare enum CronType {
    DAILY = "daily",// 每日
    WEEKLY = "weekly",// 每周
    MONTHLY = "monthly",// 每月
    YEARLY = "yearly",// 每年
    QUARTERLY = "quarterly",// 每季度
    CUSTOM = "custom"
}
/**
 * 时间点（精确到分钟）
 */
export interface TimePoint {
    hour: number;
    minute: number;
}
/**
 * 每日配置
 */
export interface DailyConfig {
    type: CronType.DAILY;
    times: TimePoint[];
}
/**
 * 每周配置
 */
export interface WeeklyConfig {
    type: CronType.WEEKLY;
    daysOfWeek: number[];
    times: TimePoint[];
}
/**
 * 每月配置
 */
export interface MonthlyConfig {
    type: CronType.MONTHLY;
    daysOfMonth: number[];
    times: TimePoint[];
}
/**
 * 每年配置
 */
export interface YearlyConfig {
    type: CronType.YEARLY;
    months: number[];
    daysOfMonth: number[];
    times: TimePoint[];
}
/**
 * 每季度配置
 */
export interface QuarterlyConfig {
    type: CronType.QUARTERLY;
    quarters: number[];
    monthInQuarter: number;
    daysOfMonth: number[];
    times: TimePoint[];
}
/**
 * 自定义Cron表达式配置
 */
export interface CustomConfig {
    type: CronType.CUSTOM;
    expression: string;
}
/**
 * Cron配置联合类型
 */
export type CronConfig = DailyConfig | WeeklyConfig | MonthlyConfig | YearlyConfig | QuarterlyConfig | CustomConfig;
/**
 * Cron中文描述
 */
export interface CronDescription {
    summary: string;
    detailed: string;
    nextExecution?: string;
}
/**
 * Cron选择器配置选项
 */
export interface CronPickerConfig {
    value?: string;
    mode?: 'simple' | 'professional';
    allowModeSwitch?: boolean;
    showPreview?: boolean;
    fontSize?: number;
    width?: number;
    height?: number;
    onChange?: (cron: string, description: string) => void;
    onValidate?: (isValid: boolean, error?: string) => void;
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
//# sourceMappingURL=types.d.ts.map