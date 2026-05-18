/**
 * Cron状态管理
 * 管理组件的状态和数据流
 */

import {
  CronConfig,
  CronDescription,
  ValidationResult,
  CronType
} from '../types';
import { CronParser } from '../core/parser';
import { CronGenerator } from '../core/generator';
import { CronValidator } from '../core/validator';
import { ChineseDescriptor } from '../services/descriptor';

type EventHandler = (...args: any[]) => void;

export class CronState {
  private config: CronConfig;
  private mode: 'simple' | 'professional';
  private listeners: Map<string, EventHandler[]>;

  private parser: CronParser;
  private generator: CronGenerator;
  private validator: CronValidator;
  private descriptor: ChineseDescriptor;

  constructor(initialValue?: string) {
    this.parser = new CronParser();
    this.generator = new CronGenerator();
    this.validator = new CronValidator();
    this.descriptor = new ChineseDescriptor();

    // 初始化配置
    if (initialValue) {
      try {
        this.config = this.parser.parse(initialValue);
      } catch (error) {
        // 解析失败，使用默认配置
        this.config = {
          type: CronType.DAILY,
          times: [{ hour: 9, minute: 0 }]
        };
      }
    } else {
      // 默认配置：每天上午9点
      this.config = {
        type: CronType.DAILY,
        times: [{ hour: 9, minute: 0 }]
      };
    }

    this.mode = 'simple';
    this.listeners = new Map();
  }

  /**
   * 获取当前配置
   */
  getConfig(): CronConfig {
    // 返回深拷贝，避免外部修改
    return JSON.parse(JSON.stringify(this.config));
  }

  /**
   * 更新配置
   */
  updateConfig(config: CronConfig): void {
    this.config = config;
    this.emit('configChange', config);
    this.emit('change', this.getCronExpression(), this.getDescription());
  }

  /**
   * 从cron表达式更新配置
   */
  updateFromExpression(expression: string): void {
    try {
      const config = this.parser.parse(expression);
      this.updateConfig(config);
    } catch (error) {
      throw new Error(`无法解析cron表达式：${expression}`);
    }
  }

  /**
   * 获取当前模式
   */
  getMode(): 'simple' | 'professional' {
    return this.mode;
  }

  /**
   * 设置模式
   */
  setMode(mode: 'simple' | 'professional'): void {
    if (this.mode !== mode) {
      this.mode = mode;
      this.emit('modeChange', mode);
    }
  }

  /**
   * 切换模式
   */
  toggleMode(): void {
    this.setMode(this.mode === 'simple' ? 'professional' : 'simple');
  }

  /**
   * 获取cron表达式
   */
  getCronExpression(): string {
    try {
      return this.generator.generate(this.config);
    } catch (error) {
      return '0 0 * * *'; // 返回默认值
    }
  }

  /**
   * 获取中文描述
   */
  getDescription(): CronDescription {
    return this.descriptor.describeConfig(this.config);
  }

  /**
   * 验证当前配置
   */
  validate(): ValidationResult {
    return this.validator.validateConfig(this.config);
  }

  /**
   * 验证cron表达式
   */
  validateExpression(expression: string): ValidationResult {
    return this.validator.validate(expression);
  }

  /**
   * 重置为默认配置
   */
  reset(): void {
    this.config = {
      type: CronType.DAILY,
      times: [{ hour: 9, minute: 0 }]
    };
    this.mode = 'simple';
    this.emit('reset');
    this.emit('configChange', this.config);
    this.emit('change', this.getCronExpression(), this.getDescription());
  }

  /**
   * 注册事件监听器
   */
  on(event: string, handler: EventHandler): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(handler);
  }

  /**
   * 移除事件监听器
   */
  off(event: string, handler: EventHandler): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * 触发事件
   */
  private emit(event: string, ...args: any[]): void {
    const handlers = this.listeners.get(event) || [];
    handlers.forEach(handler => {
      try {
        handler(...args);
      } catch (error) {
        console.error(`Error in event handler for "${event}":`, error);
      }
    });
  }

  /**
   * 销毁状态对象
   */
  destroy(): void {
    this.listeners.clear();
  }
}
