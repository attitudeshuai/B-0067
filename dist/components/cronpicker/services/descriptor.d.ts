/**
 * 中文描述生成器
 * 将cron表达式或配置对象转换为易读的中文描述
 */
import { CronConfig, CronDescription, IChineseDescriptor } from '../types';
export declare class ChineseDescriptor implements IChineseDescriptor {
    private parser;
    constructor();
    /**
     * 根据cron表达式生成中文描述
     */
    describe(expression: string): CronDescription;
    /**
     * 根据配置对象生成中文描述
     */
    describeConfig(config: CronConfig): CronDescription;
    /**
     * 描述每日配置
     */
    private describeDaily;
    /**
     * 描述每周配置
     */
    private describeWeekly;
    /**
     * 描述每月配置
     */
    private describeMonthly;
    /**
     * 描述每年配置
     */
    private describeYearly;
    /**
     * 描述每季度配置
     */
    private describeQuarterly;
    /**
     * 格式化时间点列表
     */
    private formatTimes;
    /**
     * 格式化单个时间点
     */
    private formatTime;
    /**
     * 格式化星期列表
     */
    private formatDayList;
    /**
     * 格式化月份中的日期
     */
    private formatMonthDays;
    /**
     * 格式化月份列表
     */
    private formatMonthList;
    /**
     * 格式化季度列表
     */
    private formatQuarters;
    /**
     * 获取季度内月份描述
     */
    private getMonthInQuarterText;
    /**
     * 判断是否为工作日（周一至周五）
     */
    private isWorkdays;
    /**
     * 判断是否为周末（周六、周日）
     */
    private isWeekend;
    /**
     * 判断数组是否连续
     */
    private isConsecutive;
}
//# sourceMappingURL=descriptor.d.ts.map