/**
 * Webix Cron选择器主组件
 * 表单控件和弹窗集成
 */
import { ICronPicker, CronPickerConfig, CronDescription, ValidationResult, TimePoint } from './types';
export declare class CronPicker implements ICronPicker {
    private state;
    private config;
    private popup;
    private currentView;
    private inputControl;
    constructor(config?: CronPickerConfig);
    /**
     * 初始化UI
     */
    private initializeUI;
    /**
     * 创建输入控件（用于表单集成）
     */
    createFormControl(): any;
    /**
     * 打开配置弹窗
     */
    openConfig(): void;
    /**
     * 关闭配置弹窗
     */
    closeConfig(): void;
    /**
     * 创建弹窗
     */
    private createPopup;
    /**
     * 创建预览面板
     */
    private createPreviewPanel;
    /**
     * 创建按钮面板
     */
    private createButtonPanel;
    /**
     * 渲染当前模式
     */
    private renderCurrentMode;
    /**
     * 渲染简单模式
     */
    private renderSimpleMode;
    /**
     * 创建类型选择器
     */
    private createTypeSelector;
    /**
     * 类型变化处理
     */
    private onTypeChange;
    /**
     * 获取当前时间点
     */
    private getCurrentTimes;
    /**
     * 渲染配置区域
     */
    private renderConfigArea;
    /**
     * 创建每日配置
     */
    private createDailyConfig;
    /**
     * 创建每周配置
     */
    private createWeeklyConfig;
    /**
     * 创建每月配置
     */
    private createMonthlyConfig;
    /**
     * 创建每年配置（简化版本，完整版本需要更多代码）
     */
    private createYearlyConfig;
    /**
     * 创建每季度配置（简化版本）
     */
    private createQuarterlyConfig;
    /**
     * 创建时间选择器
     */
    private createTimeSelector;
    /**
     * 渲染专业模式
     */
    private renderProfessionalMode;
    /**
     * 更新预览
     */
    private updatePreview;
    /**
     * 更新输入控件显示
     */
    private updateInputDisplay;
    /**
     * 切换模式
     */
    switchMode(mode: 'simple' | 'professional'): void;
    /**
     * 添加时间
     */
    addTime(time: TimePoint): void;
    /**
     * 移除时间
     */
    removeTime(timeId: string): void;
    /**
     * 切换日期选择
     */
    private toggleDay;
    /**
     * 更新配置字段
     */
    private updateConfigField;
    getValue(): string;
    setValue(value: string): void;
    getDescription(): CronDescription;
    validate(): ValidationResult;
    reset(): void;
    destroy(): void;
}
//# sourceMappingURL=CronPicker.d.ts.map