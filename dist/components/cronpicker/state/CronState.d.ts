/**
 * Cron状态管理
 * 管理组件的状态和数据流
 */
import { CronConfig, CronDescription, ValidationResult } from '../types';
type EventHandler = (...args: any[]) => void;
export declare class CronState {
    private config;
    private mode;
    private listeners;
    private parser;
    private generator;
    private validator;
    private descriptor;
    constructor(initialValue?: string);
    /**
     * 获取当前配置
     */
    getConfig(): CronConfig;
    /**
     * 更新配置
     */
    updateConfig(config: CronConfig): void;
    /**
     * 从cron表达式更新配置
     */
    updateFromExpression(expression: string): void;
    /**
     * 获取当前模式
     */
    getMode(): 'simple' | 'professional';
    /**
     * 设置模式
     */
    setMode(mode: 'simple' | 'professional'): void;
    /**
     * 切换模式
     */
    toggleMode(): void;
    /**
     * 获取cron表达式
     */
    getCronExpression(): string;
    /**
     * 获取中文描述
     */
    getDescription(): CronDescription;
    /**
     * 验证当前配置
     */
    validate(): ValidationResult;
    /**
     * 验证cron表达式
     */
    validateExpression(expression: string): ValidationResult;
    /**
     * 重置为默认配置
     */
    reset(): void;
    /**
     * 注册事件监听器
     */
    on(event: string, handler: EventHandler): void;
    /**
     * 移除事件监听器
     */
    off(event: string, handler: EventHandler): void;
    /**
     * 触发事件
     */
    private emit;
    /**
     * 销毁状态对象
     */
    destroy(): void;
}
export {};
//# sourceMappingURL=CronState.d.ts.map