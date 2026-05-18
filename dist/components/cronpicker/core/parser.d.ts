/**
 * Cron表达式解析器
 * 将标准cron表达式（5字段格式：分 时 日 月 周）解析为配置对象
 */
import { CronConfig, ICronParser } from '../types';
export declare class CronParser implements ICronParser {
    /**
     * 解析cron表达式
     * @param expression - cron表达式，格式：分 时 日 月 周
     * @returns CronConfig对象
     */
    parse(expression: string): CronConfig;
    /**
     * 解析每日模式
     */
    private parseDailyPattern;
    /**
     * 解析每周模式
     */
    private parseWeeklyPattern;
    /**
     * 解析每月模式
     */
    private parseMonthlyPattern;
    /**
     * 解析每年模式
     */
    private parseYearlyPattern;
    /**
     * 解析时间对（分钟和小时）
     */
    private parseTimePairs;
    /**
     * 解析数字列表（支持逗号、范围、步长）
     */
    private parseNumberList;
}
//# sourceMappingURL=parser.d.ts.map