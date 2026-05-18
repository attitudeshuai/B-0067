/**
 * Cron表达式生成器
 * 将配置对象转换为标准cron表达式
 */
import { CronType } from '../types';
export class CronGenerator {
    /**
     * 生成cron表达式
     * @param config - 配置对象
     * @returns cron表达式字符串
     */
    generate(config) {
        switch (config.type) {
            case CronType.DAILY:
                return this.generateDaily(config);
            case CronType.WEEKLY:
                return this.generateWeekly(config);
            case CronType.MONTHLY:
                return this.generateMonthly(config);
            case CronType.YEARLY:
                return this.generateYearly(config);
            case CronType.QUARTERLY:
                return this.generateQuarterly(config);
            case CronType.CUSTOM:
                return config.expression;
            default:
                throw new Error('未知的配置类型');
        }
    }
    /**
     * 生成每日cron表达式
     */
    generateDaily(config) {
        if (config.times.length === 0) {
            return '0 0 * * *'; // 默认每天凌晨0点
        }
        const { minutes, hours } = this.extractTimeParts(config.times);
        return `${minutes} ${hours} * * *`;
    }
    /**
     * 生成每周cron表达式
     */
    generateWeekly(config) {
        if (config.times.length === 0 || config.daysOfWeek.length === 0) {
            return '0 0 * * 1'; // 默认每周一凌晨0点
        }
        const { minutes, hours } = this.extractTimeParts(config.times);
        const days = this.formatNumberList(config.daysOfWeek);
        return `${minutes} ${hours} * * ${days}`;
    }
    /**
     * 生成每月cron表达式
     */
    generateMonthly(config) {
        if (config.times.length === 0 || config.daysOfMonth.length === 0) {
            return '0 0 1 * *'; // 默认每月1日凌晨0点
        }
        const { minutes, hours } = this.extractTimeParts(config.times);
        const days = this.formatNumberList(config.daysOfMonth);
        return `${minutes} ${hours} ${days} * *`;
    }
    /**
     * 生成每年cron表达式
     */
    generateYearly(config) {
        if (config.times.length === 0 ||
            config.daysOfMonth.length === 0 ||
            config.months.length === 0) {
            return '0 0 1 1 *'; // 默认每年1月1日凌晨0点
        }
        const { minutes, hours } = this.extractTimeParts(config.times);
        const days = this.formatNumberList(config.daysOfMonth);
        const months = this.formatNumberList(config.months);
        return `${minutes} ${hours} ${days} ${months} *`;
    }
    /**
     * 生成每季度cron表达式
     */
    generateQuarterly(config) {
        if (config.times.length === 0 ||
            config.daysOfMonth.length === 0 ||
            config.quarters.length === 0) {
            return '0 0 1 1,4,7,10 *'; // 默认每季度第一个月1日凌晨0点
        }
        // 将季度转换为月份
        const months = [];
        config.quarters.forEach(q => {
            // 每个季度的起始月份：Q1=1,Q2=4,Q3=7,Q4=10
            const startMonth = (q - 1) * 3 + 1;
            // 加上季度内的月份偏移
            const targetMonth = startMonth + config.monthInQuarter - 1;
            if (targetMonth >= 1 && targetMonth <= 12) {
                months.push(targetMonth);
            }
        });
        const { minutes, hours } = this.extractTimeParts(config.times);
        const days = this.formatNumberList(config.daysOfMonth);
        const monthsStr = this.formatNumberList(months);
        return `${minutes} ${hours} ${days} ${monthsStr} *`;
    }
    /**
     * 从时间点数组中提取分钟和小时部分
     */
    extractTimeParts(times) {
        if (times.length === 0) {
            return { minutes: '0', hours: '0' };
        }
        // 提取所有唯一的分钟和小时值
        const uniqueMinutes = [...new Set(times.map(t => t.minute))].sort((a, b) => a - b);
        const uniqueHours = [...new Set(times.map(t => t.hour))].sort((a, b) => a - b);
        // 如果所有时间点的分钟值相同，只需列出分钟一次
        if (uniqueMinutes.length === 1) {
            return {
                minutes: uniqueMinutes[0].toString(),
                hours: this.formatNumberList(uniqueHours)
            };
        }
        // 如果所有时间点的小时值相同，只需列出小时一次
        if (uniqueHours.length === 1) {
            return {
                minutes: this.formatNumberList(uniqueMinutes),
                hours: uniqueHours[0].toString()
            };
        }
        // 复杂情况：分钟和小时都有多个值
        // 检查是否是规律的组合（笛卡尔积）
        const expectedCount = uniqueMinutes.length * uniqueHours.length;
        if (times.length === expectedCount) {
            return {
                minutes: this.formatNumberList(uniqueMinutes),
                hours: this.formatNumberList(uniqueHours)
            };
        }
        // 不规则的组合，取第一个时间点或使用逗号分隔
        // 这种情况可能需要多个cron表达式，这里简化处理
        return {
            minutes: this.formatNumberList(uniqueMinutes),
            hours: this.formatNumberList(uniqueHours)
        };
    }
    /**
     * 格式化数字列表为cron字段
     * 尝试使用范围表示法来简化
     */
    formatNumberList(numbers) {
        if (numbers.length === 0) {
            return '*';
        }
        if (numbers.length === 1) {
            return numbers[0].toString();
        }
        // 检查是否可以用范围表示
        const ranges = [];
        let rangeStart = numbers[0];
        let rangeEnd = numbers[0];
        for (let i = 1; i < numbers.length; i++) {
            if (numbers[i] === rangeEnd + 1) {
                // 连续数字，扩展范围
                rangeEnd = numbers[i];
            }
            else {
                // 不连续，保存当前范围并开始新范围
                if (rangeStart === rangeEnd) {
                    ranges.push(rangeStart.toString());
                }
                else if (rangeEnd === rangeStart + 1) {
                    // 只有两个数字，不用范围表示
                    ranges.push(rangeStart.toString());
                    ranges.push(rangeEnd.toString());
                }
                else {
                    ranges.push(`${rangeStart}-${rangeEnd}`);
                }
                rangeStart = numbers[i];
                rangeEnd = numbers[i];
            }
        }
        // 处理最后一个范围
        if (rangeStart === rangeEnd) {
            ranges.push(rangeStart.toString());
        }
        else if (rangeEnd === rangeStart + 1) {
            ranges.push(rangeStart.toString());
            ranges.push(rangeEnd.toString());
        }
        else {
            ranges.push(`${rangeStart}-${rangeEnd}`);
        }
        return ranges.join(',');
    }
}
//# sourceMappingURL=generator.js.map