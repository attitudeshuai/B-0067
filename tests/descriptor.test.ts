/**
 * 中文描述生成器测试
 */

import { ChineseDescriptor } from '../src/components/cronpicker/services/descriptor';
import { CronType } from '../src/components/cronpicker/types';

describe('ChineseDescriptor', () => {
  let descriptor: ChineseDescriptor;

  beforeEach(() => {
    descriptor = new ChineseDescriptor();
  });

  describe('每日描述', () => {
    test('应正确描述每天上午9点', () => {
      const result = descriptor.describe('0 9 * * *');
      expect(result.summary).toContain('每天');
      expect(result.detailed).toContain('上午9点');
    });

    test('应正确描述每天多个时间点', () => {
      const result = descriptor.describe('0 9,14,18 * * *');
      expect(result.summary).toContain('每天');
      expect(result.detailed).toContain('上午9点');
      expect(result.detailed).toContain('下午2点');
      expect(result.detailed).toContain('下午6点');
    });

    test('应正确描述凌晨时间', () => {
      const result = descriptor.describe('0 2 * * *');
      expect(result.detailed).toContain('凌晨');
    });

    test('应正确描述中午时间', () => {
      const result = descriptor.describe('0 12 * * *');
      expect(result.detailed).toContain('中午');
    });

    test('应正确描述晚上时间', () => {
      const result = descriptor.describe('0 20 * * *');
      expect(result.detailed).toContain('晚上');
    });
  });

  describe('每周描述', () => {
    test('应正确描述工作日', () => {
      const result = descriptor.describe('0 9 * * 1-5');
      expect(result.summary).toContain('工作日');
      expect(result.detailed).toContain('周一至周五');
    });

    test('应正确描述周末', () => {
      const result = descriptor.describe('0 10 * * 0,6');
      expect(result.summary).toContain('周末');
    });

    test('应正确描述特定星期', () => {
      const result = descriptor.describe('0 9 * * 1,3,5');
      expect(result.detailed).toContain('周一');
      expect(result.detailed).toContain('周三');
      expect(result.detailed).toContain('周五');
    });
  });

  describe('每月描述', () => {
    test('应正确描述每月1号', () => {
      const result = descriptor.describe('0 9 1 * *');
      expect(result.detailed).toContain('每月');
      expect(result.detailed).toContain('1日');
    });

    test('应正确描述多个日期', () => {
      const result = descriptor.describe('0 9 1,15 * *');
      expect(result.detailed).toContain('1日');
      expect(result.detailed).toContain('15日');
    });

    test('应正确描述连续日期范围', () => {
      const result = descriptor.describe('0 9 1-5 * *');
      expect(result.detailed).toMatch(/1日至5日/);
    });
  });

  describe('每年描述', () => {
    test('应正确描述年度日期', () => {
      const result = descriptor.describe('0 9 1 1,7 *');
      expect(result.detailed).toContain('每年');
      expect(result.detailed).toContain('1月');
      expect(result.detailed).toContain('7月');
      expect(result.detailed).toContain('1日');
    });
  });

  describe('时间格式化', () => {
    test('应正确格式化整点时间', () => {
      const result = descriptor.describe('0 9 * * *');
      expect(result.detailed).toContain('上午9点');
      expect(result.detailed).not.toContain('0分');
    });

    test('应正确格式化带分钟的时间', () => {
      const result = descriptor.describe('30 9 * * *');
      expect(result.detailed).toContain('30分');
    });

    test('应正确处理12小时制转换', () => {
      const result = descriptor.describe('0 14 * * *');
      expect(result.detailed).toContain('下午2点');
    });
  });

  describe('配置对象描述', () => {
    test('应正确描述每日配置对象', () => {
      const config = {
        type: CronType.DAILY as const,
        times: [{ hour: 9, minute: 0 }]
      };
      const result = descriptor.describeConfig(config);
      expect(result.detailed).toContain('每天');
      expect(result.detailed).toContain('上午9点');
    });

    test('应正确描述自定义配置', () => {
      const config = {
        type: CronType.CUSTOM as const,
        expression: '0 9 * * *'
      };
      const result = descriptor.describeConfig(config);
      expect(result.summary).toBe('自定义规则');
    });
  });
});
