/**
 * Cron表达式验证器
 * 验证cron表达式和配置的有效性
 */
import { CronType } from '../types';
import { CronParser } from './parser';
export class CronValidator {
    constructor() {
        this.parser = new CronParser();
    }
    /**
     * 验证cron表达式
     */
    validate(expression) {
        if (!expression || typeof expression !== 'string') {
            return {
                isValid: false,
                error: 'Cron表达式不能为空'
            };
        }
        const trimmed = expression.trim();
        const parts = trimmed.split(/\s+/);
        if (parts.length !== 5) {
            return {
                isValid: false,
                error: 'Cron表达式必须包含5个字段（分 时 日 月 周）'
            };
        }
        const [minute, hour, day, month, week] = parts;
        const warnings = [];
        // 验证每个字段
        const minuteResult = this.validateField(minute, 0, 59, '分钟');
        if (!minuteResult.isValid)
            return minuteResult;
        if (minuteResult.warnings)
            warnings.push(...minuteResult.warnings);
        const hourResult = this.validateField(hour, 0, 23, '小时');
        if (!hourResult.isValid)
            return hourResult;
        if (hourResult.warnings)
            warnings.push(...hourResult.warnings);
        const dayResult = this.validateField(day, 1, 31, '日期');
        if (!dayResult.isValid)
            return dayResult;
        if (dayResult.warnings)
            warnings.push(...dayResult.warnings);
        const monthResult = this.validateField(month, 1, 12, '月份');
        if (!monthResult.isValid)
            return monthResult;
        if (monthResult.warnings)
            warnings.push(...monthResult.warnings);
        const weekResult = this.validateField(week, 0, 6, '星期');
        if (!weekResult.isValid)
            return weekResult;
        if (weekResult.warnings)
            warnings.push(...weekResult.warnings);
        // 检查日期和星期的冲突
        if (day !== '*' && week !== '*') {
            warnings.push('同时指定日期和星期可能导致意外的执行时间');
        }
        return {
            isValid: true,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 验证配置对象
     */
    validateConfig(config) {
        switch (config.type) {
            case CronType.DAILY:
                return this.validateDailyConfig(config);
            case CronType.WEEKLY:
                return this.validateWeeklyConfig(config);
            case CronType.MONTHLY:
                return this.validateMonthlyConfig(config);
            case CronType.YEARLY:
                return this.validateYearlyConfig(config);
            case CronType.QUARTERLY:
                return this.validateQuarterlyConfig(config);
            case CronType.CUSTOM:
                return this.validate(config.expression);
            default:
                return {
                    isValid: false,
                    error: '未知的配置类型'
                };
        }
    }
    /**
     * 验证字段
     */
    validateField(value, min, max, fieldName) {
        if (!value) {
            return {
                isValid: false,
                error: `${fieldName}字段不能为空`
            };
        }
        if (value === '*') {
            return { isValid: true };
        }
        const warnings = [];
        // 按逗号分割
        const parts = value.split(',');
        for (const part of parts) {
            const trimmed = part.trim();
            // 范围：1-5
            if (trimmed.includes('-')) {
                const [startStr, endStr] = trimmed.split('-');
                const start = parseInt(startStr, 10);
                const end = parseInt(endStr, 10);
                if (isNaN(start) || isNaN(end)) {
                    return {
                        isValid: false,
                        error: `${fieldName}的范围表达式无效：${trimmed}`
                    };
                }
                if (start < min || start > max || end < min || end > max) {
                    return {
                        isValid: false,
                        error: `${fieldName}的值必须在${min}-${max}之间`
                    };
                }
                if (start > end) {
                    return {
                        isValid: false,
                        error: `${fieldName}的范围起始值不能大于结束值：${trimmed}`
                    };
                }
            }
            // 步长：*/5 或 1-10/2
            else if (trimmed.includes('/')) {
                const [range, stepStr] = trimmed.split('/');
                const step = parseInt(stepStr, 10);
                if (isNaN(step) || step <= 0) {
                    return {
                        isValid: false,
                        error: `${fieldName}的步长无效：${stepStr}`
                    };
                }
                if (range !== '*' && !range.includes('-')) {
                    const start = parseInt(range, 10);
                    if (isNaN(start) || start < min || start > max) {
                        return {
                            isValid: false,
                            error: `${fieldName}的值必须在${min}-${max}之间`
                        };
                    }
                }
            }
            // 单个值
            else {
                const num = parseInt(trimmed, 10);
                if (isNaN(num)) {
                    return {
                        isValid: false,
                        error: `${fieldName}的值无效：${trimmed}`
                    };
                }
                if (num < min || num > max) {
                    return {
                        isValid: false,
                        error: `${fieldName}的值必须在${min}-${max}之间`
                    };
                }
            }
        }
        return {
            isValid: true,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 验证每日配置
     */
    validateDailyConfig(config) {
        if (!config.times || config.times.length === 0) {
            return {
                isValid: false,
                error: '请至少添加一个执行时间'
            };
        }
        for (const time of config.times) {
            if (time.hour < 0 || time.hour > 23) {
                return {
                    isValid: false,
                    error: `小时值必须在0-23之间，当前值：${time.hour}`
                };
            }
            if (time.minute < 0 || time.minute > 59) {
                return {
                    isValid: false,
                    error: `分钟值必须在0-59之间，当前值：${time.minute}`
                };
            }
        }
        return { isValid: true };
    }
    /**
     * 验证每周配置
     */
    validateWeeklyConfig(config) {
        if (!config.daysOfWeek || config.daysOfWeek.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个星期'
            };
        }
        if (!config.times || config.times.length === 0) {
            return {
                isValid: false,
                error: '请至少添加一个执行时间'
            };
        }
        for (const day of config.daysOfWeek) {
            if (day < 0 || day > 6) {
                return {
                    isValid: false,
                    error: `星期值必须在0-6之间，当前值：${day}`
                };
            }
        }
        // 验证时间部分
        for (const time of config.times) {
            if (time.hour < 0 || time.hour > 23) {
                return {
                    isValid: false,
                    error: `小时值必须在0-23之间，当前值：${time.hour}`
                };
            }
            if (time.minute < 0 || time.minute > 59) {
                return {
                    isValid: false,
                    error: `分钟值必须在0-59之间，当前值：${time.minute}`
                };
            }
        }
        return { isValid: true };
    }
    /**
     * 验证每月配置
     */
    validateMonthlyConfig(config) {
        if (!config.daysOfMonth || config.daysOfMonth.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个日期'
            };
        }
        if (!config.times || config.times.length === 0) {
            return {
                isValid: false,
                error: '请至少添加一个执行时间'
            };
        }
        const warnings = [];
        for (const day of config.daysOfMonth) {
            if (day < 1 || day > 31) {
                return {
                    isValid: false,
                    error: `日期值必须在1-31之间，当前值：${day}`
                };
            }
            if (day > 28) {
                warnings.push(`${day}日在某些月份可能不存在`);
            }
        }
        // 验证时间部分
        for (const time of config.times) {
            if (time.hour < 0 || time.hour > 23) {
                return {
                    isValid: false,
                    error: `小时值必须在0-23之间，当前值：${time.hour}`
                };
            }
            if (time.minute < 0 || time.minute > 59) {
                return {
                    isValid: false,
                    error: `分钟值必须在0-59之间，当前值：${time.minute}`
                };
            }
        }
        return {
            isValid: true,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 验证每年配置
     */
    validateYearlyConfig(config) {
        if (!config.months || config.months.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个月份'
            };
        }
        if (!config.daysOfMonth || config.daysOfMonth.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个日期'
            };
        }
        if (!config.times || config.times.length === 0) {
            return {
                isValid: false,
                error: '请至少添加一个执行时间'
            };
        }
        for (const month of config.months) {
            if (month < 1 || month > 12) {
                return {
                    isValid: false,
                    error: `月份值必须在1-12之间，当前值：${month}`
                };
            }
        }
        // 验证日期和时间部分
        const warnings = [];
        for (const day of config.daysOfMonth) {
            if (day < 1 || day > 31) {
                return {
                    isValid: false,
                    error: `日期值必须在1-31之间，当前值：${day}`
                };
            }
            if (day > 28) {
                warnings.push(`${day}日在某些月份可能不存在`);
            }
        }
        for (const time of config.times) {
            if (time.hour < 0 || time.hour > 23) {
                return {
                    isValid: false,
                    error: `小时值必须在0-23之间，当前值：${time.hour}`
                };
            }
            if (time.minute < 0 || time.minute > 59) {
                return {
                    isValid: false,
                    error: `分钟值必须在0-59之间，当前值：${time.minute}`
                };
            }
        }
        return {
            isValid: true,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 验证每季度配置
     */
    validateQuarterlyConfig(config) {
        if (!config.quarters || config.quarters.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个季度'
            };
        }
        if (config.monthInQuarter < 1 || config.monthInQuarter > 3) {
            return {
                isValid: false,
                error: '季度中的月份必须在1-3之间'
            };
        }
        if (!config.daysOfMonth || config.daysOfMonth.length === 0) {
            return {
                isValid: false,
                error: '请至少选择一个日期'
            };
        }
        if (!config.times || config.times.length === 0) {
            return {
                isValid: false,
                error: '请至少添加一个执行时间'
            };
        }
        for (const quarter of config.quarters) {
            if (quarter < 1 || quarter > 4) {
                return {
                    isValid: false,
                    error: `季度值必须在1-4之间，当前值：${quarter}`
                };
            }
        }
        // 验证日期和时间部分
        const warnings = [];
        for (const day of config.daysOfMonth) {
            if (day < 1 || day > 31) {
                return {
                    isValid: false,
                    error: `日期值必须在1-31之间，当前值：${day}`
                };
            }
            if (day > 28) {
                warnings.push(`${day}日在某些月份可能不存在`);
            }
        }
        for (const time of config.times) {
            if (time.hour < 0 || time.hour > 23) {
                return {
                    isValid: false,
                    error: `小时值必须在0-23之间，当前值：${time.hour}`
                };
            }
            if (time.minute < 0 || time.minute > 59) {
                return {
                    isValid: false,
                    error: `分钟值必须在0-59之间，当前值：${time.minute}`
                };
            }
        }
        return {
            isValid: true,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
}
//# sourceMappingURL=validator.js.map