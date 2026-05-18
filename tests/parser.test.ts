/**
 * Cron 解析器测试
 */

import { CronParser } from '../src/components/cronpicker/core/parser';
import { CronType } from '../src/components/cronpicker/types';

describe('CronParser', () => {
  let parser: CronParser;

  beforeEach(() => {
    parser = new CronParser();
  });

  describe('每日模式', () => {
    test('应正确解析简单的每日表达式', () => {
      const result = parser.parse('0 9 * * *');
      expect(result.type).toBe(CronType.DAILY);
      expect((result as any).times).toEqual([{ hour: 9, minute: 0 }]);
    });

    test('应正确解析多个时间点', () => {
      const result = parser.parse('0 9,14,18 * * *');
      expect(result.type).toBe(CronType.DAILY);
      expect((result as any).times.length).toBe(3);
      expect((result as any).times).toContainEqual({ hour: 9, minute: 0 });
      expect((result as any).times).toContainEqual({ hour: 14, minute: 0 });
      expect((result as any).times).toContainEqual({ hour: 18, minute: 0 });
    });

    test('应正确解析不同分钟的时间点', () => {
      const result = parser.parse('30 9,14 * * *');
      expect(result.type).toBe(CronType.DAILY);
      expect((result as any).times).toContainEqual({ hour: 9, minute: 30 });
      expect((result as any).times).toContainEqual({ hour: 14, minute: 30 });
    });
  });

  describe('每周模式', () => {
    test('应正确解析工作日表达式', () => {
      const result = parser.parse('0 9 * * 1-5');
      expect(result.type).toBe(CronType.WEEKLY);
      expect((result as any).daysOfWeek).toEqual([1, 2, 3, 4, 5]);
    });

    test('应正确解析特定星期', () => {
      const result = parser.parse('0 9 * * 1,3,5');
      expect(result.type).toBe(CronType.WEEKLY);
      expect((result as any).daysOfWeek).toEqual([1, 3, 5]);
    });

    test('应正确解析周末', () => {
      const result = parser.parse('0 10 * * 0,6');
      expect(result.type).toBe(CronType.WEEKLY);
      expect((result as any).daysOfWeek).toEqual([0, 6]);
    });
  });

  describe('每月模式', () => {
    test('应正确解析每月特定日期', () => {
      const result = parser.parse('0 9 1,15 * *');
      expect(result.type).toBe(CronType.MONTHLY);
      expect((result as any).daysOfMonth).toEqual([1, 15]);
    });

    test('应正确解析日期范围', () => {
      const result = parser.parse('0 9 1-5 * *');
      expect(result.type).toBe(CronType.MONTHLY);
      expect((result as any).daysOfMonth).toEqual([1, 2, 3, 4, 5]);
    });
  });

  describe('每年模式', () => {
    test('应正确解析年度日期', () => {
      const result = parser.parse('0 9 1 1,7 *');
      expect(result.type).toBe(CronType.YEARLY);
      expect((result as any).months).toEqual([1, 7]);
      expect((result as any).daysOfMonth).toEqual([1]);
    });

    test('应正确解析月份范围', () => {
      const result = parser.parse('0 9 1 1-3 *');
      expect(result.type).toBe(CronType.YEARLY);
      expect((result as any).months).toEqual([1, 2, 3]);
    });
  });

  describe('错误处理', () => {
    test('应拒绝无效的字段数量', () => {
      expect(() => parser.parse('0 9 * *')).toThrow();
    });

    test('应拒绝空表达式', () => {
      expect(() => parser.parse('')).toThrow();
    });

    test('应将无法识别的表达式标记为自定义', () => {
      const result = parser.parse('0 9 1 * 1');
      expect(result.type).toBe(CronType.CUSTOM);
    });
  });

  describe('步长表达式', () => {
    test('应正确解析步长', () => {
      const result = parser.parse('*/15 * * * *');
      expect(result.type).toBe(CronType.DAILY);
    });
  });
});
