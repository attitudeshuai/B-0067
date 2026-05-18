/**
 * 中文描述生成器
 * 将cron表达式或配置对象转换为易读的中文描述
 */
import { CronType } from '../types';
import { CronParser } from '../core/parser';
export class ChineseDescriptor {
    constructor() {
        this.parser = new CronParser();
    }
    /**
     * 根据cron表达式生成中文描述
     */
    describe(expression) {
        try {
            const config = this.parser.parse(expression);
            return this.describeConfig(config);
        }
        catch (error) {
            return {
                summary: '自定义规则',
                detailed: `Cron表达式：${expression}`
            };
        }
    }
    /**
     * 根据配置对象生成中文描述
     */
    describeConfig(config) {
        switch (config.type) {
            case CronType.DAILY:
                return this.describeDaily(config);
            case CronType.WEEKLY:
                return this.describeWeekly(config);
            case CronType.MONTHLY:
                return this.describeMonthly(config);
            case CronType.YEARLY:
                return this.describeYearly(config);
            case CronType.QUARTERLY:
                return this.describeQuarterly(config);
            case CronType.CUSTOM:
                return {
                    summary: '自定义规则',
                    detailed: `Cron表达式：${config.expression}`
                };
            default:
                return {
                    summary: '未知规则',
                    detailed: '无法识别的配置类型'
                };
        }
    }
    /**
     * 描述每日配置
     */
    describeDaily(config) {
        if (config.times.length === 0) {
            return {
                summary: '每天',
                detailed: '每天执行'
            };
        }
        const timeStr = this.formatTimes(config.times);
        const count = config.times.length;
        return {
            summary: count === 1 ? `每天${timeStr}` : `每天${count}次`,
            detailed: `每天${timeStr}执行`
        };
    }
    /**
     * 描述每周配置
     */
    describeWeekly(config) {
        const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        if (config.daysOfWeek.length === 0) {
            return {
                summary: '每周',
                detailed: '每周执行'
            };
        }
        const dayStr = this.formatDayList(config.daysOfWeek, weekDays);
        const timeStr = this.formatTimes(config.times);
        // 特殊情况：工作日
        if (this.isWorkdays(config.daysOfWeek)) {
            return {
                summary: `工作日${config.times.length > 0 ? timeStr.split('、')[0] : ''}`,
                detailed: `每个工作日（周一至周五）${timeStr}执行`
            };
        }
        // 特殊情况：周末
        if (this.isWeekend(config.daysOfWeek)) {
            return {
                summary: `周末${config.times.length > 0 ? timeStr.split('、')[0] : ''}`,
                detailed: `每个周末（周六、周日）${timeStr}执行`
            };
        }
        return {
            summary: `每${dayStr}`,
            detailed: `每${dayStr}${timeStr}执行`
        };
    }
    /**
     * 描述每月配置
     */
    describeMonthly(config) {
        if (config.daysOfMonth.length === 0) {
            return {
                summary: '每月',
                detailed: '每月执行'
            };
        }
        const dayStr = this.formatMonthDays(config.daysOfMonth);
        const timeStr = this.formatTimes(config.times);
        return {
            summary: `每月${config.daysOfMonth.length}次`,
            detailed: `每月${dayStr}${timeStr}执行`
        };
    }
    /**
     * 描述每年配置
     */
    describeYearly(config) {
        if (config.months.length === 0 || config.daysOfMonth.length === 0) {
            return {
                summary: '每年',
                detailed: '每年执行'
            };
        }
        const monthStr = this.formatMonthList(config.months);
        const dayStr = this.formatMonthDays(config.daysOfMonth);
        const timeStr = this.formatTimes(config.times);
        return {
            summary: `每年${config.months.length}次`,
            detailed: `每年${monthStr}${dayStr}${timeStr}执行`
        };
    }
    /**
     * 描述每季度配置
     */
    describeQuarterly(config) {
        if (config.quarters.length === 0 || config.daysOfMonth.length === 0) {
            return {
                summary: '每季度',
                detailed: '每季度执行'
            };
        }
        const quarterStr = this.formatQuarters(config.quarters);
        const monthInQuarterStr = this.getMonthInQuarterText(config.monthInQuarter);
        const dayStr = this.formatMonthDays(config.daysOfMonth);
        const timeStr = this.formatTimes(config.times);
        return {
            summary: `每季度${config.quarters.length}次`,
            detailed: `每年${quarterStr}${monthInQuarterStr}${dayStr}${timeStr}执行`
        };
    }
    /**
     * 格式化时间点列表
     */
    formatTimes(times) {
        if (times.length === 0)
            return '';
        const formatted = times.map(t => this.formatTime(t));
        if (formatted.length === 1) {
            return formatted[0];
        }
        return formatted.join('、');
    }
    /**
     * 格式化单个时间点
     */
    formatTime(time) {
        const hour = time.hour;
        const minute = time.minute;
        let period = '';
        let displayHour = hour;
        // 确定时段
        if (hour === 0) {
            period = '凌晨';
            displayHour = 12;
        }
        else if (hour < 6) {
            period = '凌晨';
        }
        else if (hour < 9) {
            period = '早上';
        }
        else if (hour < 12) {
            period = '上午';
        }
        else if (hour === 12) {
            period = '中午';
        }
        else if (hour < 13) {
            period = '下午';
            displayHour = hour;
        }
        else if (hour < 18) {
            period = '下午';
            displayHour = hour - 12;
        }
        else if (hour < 19) {
            period = '傍晚';
            displayHour = hour - 12;
        }
        else {
            period = '晚上';
            displayHour = hour - 12;
        }
        const minuteStr = minute === 0 ? '' : `${minute}分`;
        return `${period}${displayHour}点${minuteStr}`;
    }
    /**
     * 格式化星期列表
     */
    formatDayList(days, labels) {
        if (days.length === 0)
            return '';
        // 检查是否连续
        const sorted = [...days].sort((a, b) => a - b);
        if (this.isConsecutive(sorted) && sorted.length > 2) {
            return `${labels[sorted[0]]}至${labels[sorted[sorted.length - 1]]}`;
        }
        return sorted.map(d => labels[d]).join('、');
    }
    /**
     * 格式化月份中的日期
     */
    formatMonthDays(days) {
        if (days.length === 0)
            return '';
        const sorted = [...days].sort((a, b) => a - b);
        // 检查是否连续
        if (this.isConsecutive(sorted) && sorted.length > 2) {
            return `${sorted[0]}日至${sorted[sorted.length - 1]}日`;
        }
        return sorted.map(d => `${d}日`).join('、');
    }
    /**
     * 格式化月份列表
     */
    formatMonthList(months) {
        if (months.length === 0)
            return '';
        const sorted = [...months].sort((a, b) => a - b);
        // 检查是否连续
        if (this.isConsecutive(sorted) && sorted.length > 2) {
            return `${sorted[0]}月至${sorted[sorted.length - 1]}月`;
        }
        return sorted.map(m => `${m}月`).join('、');
    }
    /**
     * 格式化季度列表
     */
    formatQuarters(quarters) {
        if (quarters.length === 0)
            return '';
        const sorted = [...quarters].sort((a, b) => a - b);
        if (sorted.length === 4) {
            return '每季度';
        }
        return sorted.map(q => `第${q}季度`).join('、');
    }
    /**
     * 获取季度内月份描述
     */
    getMonthInQuarterText(monthInQuarter) {
        const texts = ['', '第1个月', '第2个月', '第3个月'];
        return texts[monthInQuarter] || '';
    }
    /**
     * 判断是否为工作日（周一至周五）
     */
    isWorkdays(days) {
        const sorted = [...days].sort((a, b) => a - b);
        return sorted.length === 5 &&
            sorted[0] === 1 &&
            sorted[1] === 2 &&
            sorted[2] === 3 &&
            sorted[3] === 4 &&
            sorted[4] === 5;
    }
    /**
     * 判断是否为周末（周六、周日）
     */
    isWeekend(days) {
        const sorted = [...days].sort((a, b) => a - b);
        return sorted.length === 2 && sorted[0] === 0 && sorted[1] === 6;
    }
    /**
     * 判断数组是否连续
     */
    isConsecutive(numbers) {
        if (numbers.length <= 1)
            return false;
        for (let i = 1; i < numbers.length; i++) {
            if (numbers[i] !== numbers[i - 1] + 1) {
                return false;
            }
        }
        return true;
    }
}
//# sourceMappingURL=descriptor.js.map