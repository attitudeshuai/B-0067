/**
 * Cron表达式验证器
 * 验证cron表达式和配置的有效性
 */
import { CronConfig, ValidationResult, ICronValidator } from '../types';
export declare class CronValidator implements ICronValidator {
    private parser;
    constructor();
    /**
     * 验证cron表达式
     */
    validate(expression: string): ValidationResult;
    /**
     * 验证配置对象
     */
    validateConfig(config: CronConfig): ValidationResult;
    /**
     * 验证字段
     */
    private validateField;
    /**
     * 验证每日配置
     */
    private validateDailyConfig;
    /**
     * 验证每周配置
     */
    private validateWeeklyConfig;
    /**
     * 验证每月配置
     */
    private validateMonthlyConfig;
    /**
     * 验证每年配置
     */
    private validateYearlyConfig;
    /**
     * 验证每季度配置
     */
    private validateQuarterlyConfig;
}
//# sourceMappingURL=validator.d.ts.map