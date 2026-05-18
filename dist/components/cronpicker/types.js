/**
 * Cron选择器类型定义
 * 定义了所有核心数据结构和接口
 */
/**
 * Cron配置类型枚举
 */
export var CronType;
(function (CronType) {
    CronType["DAILY"] = "daily";
    CronType["WEEKLY"] = "weekly";
    CronType["MONTHLY"] = "monthly";
    CronType["YEARLY"] = "yearly";
    CronType["QUARTERLY"] = "quarterly";
    CronType["CUSTOM"] = "custom"; // 自定义表达式
})(CronType || (CronType = {}));
//# sourceMappingURL=types.js.map