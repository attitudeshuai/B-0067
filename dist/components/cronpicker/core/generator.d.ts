/**
 * Cron表达式生成器
 * 将配置对象转换为标准cron表达式
 */
import { CronConfig, ICronGenerator } from '../types';
export declare class CronGenerator implements ICronGenerator {
    /**
     * 生成cron表达式
     * @param config - 配置对象
     * @returns cron表达式字符串
     */
    generate(config: CronConfig): string;
    /**
     * 生成每日cron表达式
     */
    private generateDaily;
    /**
     * 生成每周cron表达式
     */
    private generateWeekly;
    /**
     * 生成每月cron表达式
     */
    private generateMonthly;
    /**
     * 生成每年cron表达式
     */
    private generateYearly;
    /**
     * 生成每季度cron表达式
     */
    private generateQuarterly;
    /**
     * 从时间点数组中提取分钟和小时部分
     */
    private extractTimeParts;
    /**
     * 格式化数字列表为cron字段
     * 尝试使用范围表示法来简化
     */
    private formatNumberList;
}
//# sourceMappingURL=generator.d.ts.map