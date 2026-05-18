/**
 * Cron表达式解析器
 * 将标准cron表达式（5字段格式：分 时 日 月 周）解析为配置对象
 */
import { CronType } from '../types';
export class CronParser {
    /**
     * 解析cron表达式
     * @param expression - cron表达式，格式：分 时 日 月 周
     * @returns CronConfig对象
     */
    parse(expression) {
        if (!expression || typeof expression !== 'string') {
            throw new Error('无效的cron表达式');
        }
        const trimmed = expression.trim();
        const parts = trimmed.split(/\s+/);
        if (parts.length !== 5) {
            throw new Error('cron表达式必须包含5个字段（分 时 日 月 周）');
        }
        const [minute, hour, day, month, week] = parts;
        // 识别模式
        try {
            // 每日模式：* * * * *（日、月、周都是*）
            if (day === '*' && month === '*' && week === '*') {
                return this.parseDailyPattern(minute, hour);
            }
            // 每周模式：* * * * 1-5（日是*，月是*，周不是*）
            if (day === '*' && month === '*' && week !== '*') {
                return this.parseWeeklyPattern(minute, hour, week);
            }
            // 每月模式：* * 1,15 * *（日不是*，月是*，周是*）
            if (day !== '*' && month === '*' && week === '*') {
                return this.parseMonthlyPattern(minute, hour, day);
            }
            // 每年模式：* * 1 1,6 *（日不是*，月不是*，周是*）
            if (day !== '*' && month !== '*' && week === '*') {
                return this.parseYearlyPattern(minute, hour, day, month);
            }
            // 无法识别的模式，返回自定义
            return {
                type: CronType.CUSTOM,
                expression: trimmed
            };
        }
        catch (error) {
            // 解析失败，返回自定义
            return {
                type: CronType.CUSTOM,
                expression: trimmed
            };
        }
    }
    /**
     * 解析每日模式
     */
    parseDailyPattern(minute, hour) {
        const times = this.parseTimePairs(minute, hour);
        return {
            type: CronType.DAILY,
            times
        };
    }
    /**
     * 解析每周模式
     */
    parseWeeklyPattern(minute, hour, week) {
        const times = this.parseTimePairs(minute, hour);
        const daysOfWeek = this.parseNumberList(week, 0, 6);
        return {
            type: CronType.WEEKLY,
            daysOfWeek,
            times
        };
    }
    /**
     * 解析每月模式
     */
    parseMonthlyPattern(minute, hour, day) {
        const times = this.parseTimePairs(minute, hour);
        const daysOfMonth = this.parseNumberList(day, 1, 31);
        return {
            type: CronType.MONTHLY,
            daysOfMonth,
            times
        };
    }
    /**
     * 解析每年模式
     */
    parseYearlyPattern(minute, hour, day, month) {
        const times = this.parseTimePairs(minute, hour);
        const daysOfMonth = this.parseNumberList(day, 1, 31);
        const months = this.parseNumberList(month, 1, 12);
        return {
            type: CronType.YEARLY,
            months,
            daysOfMonth,
            times
        };
    }
    /**
     * 解析时间对（分钟和小时）
     */
    parseTimePairs(minute, hour) {
        const minutes = this.parseNumberList(minute, 0, 59);
        const hours = this.parseNumberList(hour, 0, 23);
        if (minutes.length === 0 || hours.length === 0) {
            return [{ hour: 0, minute: 0 }];
        }
        const times = [];
        // 如果只有一个分钟值，与所有小时值配对
        if (minutes.length === 1) {
            hours.forEach(h => {
                times.push({ hour: h, minute: minutes[0] });
            });
        }
        // 如果只有一个小时值，与所有分钟值配对
        else if (hours.length === 1) {
            minutes.forEach(m => {
                times.push({ hour: hours[0], minute: m });
            });
        }
        // 如果数量相同，一对一配对
        else if (minutes.length === hours.length) {
            for (let i = 0; i < minutes.length; i++) {
                times.push({ hour: hours[i], minute: minutes[i] });
            }
        }
        // 否则笛卡尔积（所有组合）
        else {
            hours.forEach(h => {
                minutes.forEach(m => {
                    times.push({ hour: h, minute: m });
                });
            });
        }
        return times;
    }
    /**
     * 解析数字列表（支持逗号、范围、步长）
     */
    parseNumberList(value, min, max) {
        if (value === '*') {
            return [];
        }
        const numbers = new Set();
        // 按逗号分割
        const parts = value.split(',');
        parts.forEach(part => {
            part = part.trim();
            // 范围：1-5
            if (part.includes('-')) {
                const [startStr, endStr] = part.split('-');
                const start = parseInt(startStr, 10);
                const end = parseInt(endStr, 10);
                if (isNaN(start) || isNaN(end)) {
                    throw new Error(`无效的范围表达式：${part}`);
                }
                for (let i = start; i <= end; i++) {
                    if (i >= min && i <= max) {
                        numbers.add(i);
                    }
                }
            }
            // 步长：*/5 或 1-10/2
            else if (part.includes('/')) {
                const [range, stepStr] = part.split('/');
                const step = parseInt(stepStr, 10);
                if (isNaN(step) || step <= 0) {
                    throw new Error(`无效的步长：${stepStr}`);
                }
                let start = min;
                let end = max;
                if (range !== '*') {
                    if (range.includes('-')) {
                        const [startStr, endStr] = range.split('-');
                        start = parseInt(startStr, 10);
                        end = parseInt(endStr, 10);
                    }
                    else {
                        start = parseInt(range, 10);
                        end = max;
                    }
                }
                for (let i = start; i <= end; i += step) {
                    if (i >= min && i <= max) {
                        numbers.add(i);
                    }
                }
            }
            // 单个值
            else {
                const num = parseInt(part, 10);
                if (isNaN(num)) {
                    throw new Error(`无效的数字：${part}`);
                }
                if (num >= min && num <= max) {
                    numbers.add(num);
                }
            }
        });
        return Array.from(numbers).sort((a, b) => a - b);
    }
}
//# sourceMappingURL=parser.js.map