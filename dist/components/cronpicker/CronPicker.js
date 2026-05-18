/**
 * Webix Cron选择器主组件
 * 表单控件和弹窗集成
 */
import { CronState } from './state/CronState';
import { CronType } from './types';
export class CronPicker {
    constructor(config = {}) {
        this.config = {
            allowModeSwitch: true,
            showPreview: true,
            fontSize: 14,
            ...config
        };
        this.state = new CronState(config.value);
        // 监听状态变化
        this.state.on('change', (cron, desc) => {
            this.updateInputDisplay();
            if (this.config.onChange) {
                this.config.onChange(cron, desc.detailed);
            }
        });
        this.initializeUI();
    }
    /**
     * 初始化UI
     */
    initializeUI() {
        // 创建弹窗将在openConfig时创建
    }
    /**
     * 创建输入控件（用于表单集成）
     */
    createFormControl() {
        const self = this;
        const fontSize = this.config.fontSize || 14;
        this.inputControl = {
            view: 'text',
            name: 'cronpicker',
            label: '执行时间',
            readonly: true,
            css: 'cronpicker-input',
            value: this.getDescription().detailed,
            on: {
                onItemClick: function () {
                    self.openConfig();
                }
            },
            template: function (obj) {
                const desc = self.getDescription();
                return `
          <div style="font-size: ${fontSize}px; cursor: pointer; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
            <span style="font-weight: bold;">📅</span>
            <span style="margin-left: 8px;">${desc.detailed}</span>
            <span style="float: right; color: #999;">点击配置 ▼</span>
          </div>
        `;
            }
        };
        return this.inputControl;
    }
    /**
     * 打开配置弹窗
     */
    openConfig() {
        if (this.popup) {
            this.popup.show();
            return;
        }
        this.popup = this.createPopup();
        this.popup.show();
    }
    /**
     * 关闭配置弹窗
     */
    closeConfig() {
        if (this.popup) {
            this.popup.hide();
        }
    }
    /**
     * 创建弹窗
     */
    createPopup() {
        const self = this;
        const fontSize = this.config.fontSize || 14;
        return webix.ui({
            view: 'window',
            id: 'cronPickerWindow',
            head: {
                view: 'toolbar',
                cols: [
                    {
                        view: 'label',
                        label: '定时任务设置',
                        css: { 'font-size': `${fontSize + 2}px`, 'font-weight': 'bold' }
                    },
                    {},
                    {
                        view: 'button',
                        id: 'modeSwitchButton',
                        value: this.state.getMode() === 'simple' ? '切换到专业模式' : '切换到简单模式',
                        width: 140,
                        click: function () {
                            self.switchMode(self.state.getMode() === 'simple' ? 'professional' : 'simple');
                            const btn = webix.$$('modeSwitchButton');
                            if (btn) {
                                btn.setValue(self.state.getMode() === 'simple' ? '切换到专业模式' : '切换到简单模式');
                            }
                        }
                    }
                ]
            },
            position: 'center',
            modal: true,
            width: 700,
            height: 550,
            body: {
                rows: [
                    { id: 'cronPickerContent', template: '' },
                    this.createPreviewPanel(),
                    this.createButtonPanel()
                ]
            },
            on: {
                onShow: function () {
                    self.renderCurrentMode();
                }
            }
        });
    }
    /**
     * 创建预览面板
     */
    createPreviewPanel() {
        const fontSize = this.config.fontSize || 14;
        const desc = this.getDescription();
        return {
            id: 'cronPickerPreview',
            template: `
        <div style="padding: 12px; background: #f5f5f5; border-radius: 4px; margin: 10px;">
          <div style="font-size: ${fontSize}px; font-weight: bold; margin-bottom: 8px;">预览：</div>
          <div style="font-size: ${fontSize + 2}px; color: #333;">
            📅 ${desc.detailed}
          </div>
        </div>
      `,
            height: 80
        };
    }
    /**
     * 创建按钮面板
     */
    createButtonPanel() {
        const self = this;
        return {
            view: 'toolbar',
            cols: [
                {},
                {
                    view: 'button',
                    value: '取消',
                    width: 100,
                    click: function () {
                        self.closeConfig();
                    }
                },
                {
                    view: 'button',
                    value: '确定',
                    type: 'form',
                    width: 100,
                    click: function () {
                        const validation = self.validate();
                        if (validation.isValid) {
                            self.closeConfig();
                            self.updateInputDisplay();
                        }
                        else {
                            webix.message({ type: 'error', text: validation.error || '配置无效' });
                        }
                    }
                }
            ]
        };
    }
    /**
     * 渲染当前模式
     */
    renderCurrentMode() {
        const content = webix.$$('cronPickerContent');
        if (!content)
            return;
        if (this.state.getMode() === 'simple') {
            this.renderSimpleMode(content);
        }
        else {
            this.renderProfessionalMode(content);
        }
        this.updatePreview();
    }
    /**
     * 渲染简单模式
     */
    renderSimpleMode(container) {
        const self = this;
        const config = this.state.getConfig();
        const fontSize = this.config.fontSize || 14;
        const ui = {
            rows: [
                this.createTypeSelector(),
                { height: 10 },
                { id: 'cronConfigArea', rows: [] }
            ]
        };
        container.destructor();
        webix.ui(ui, container);
        // 根据当前配置类型渲染对应的配置区域
        this.renderConfigArea(config.type);
    }
    /**
     * 创建类型选择器
     */
    createTypeSelector() {
        const self = this;
        const config = this.state.getConfig();
        const fontSize = this.config.fontSize || 14;
        return {
            view: 'segmented',
            id: 'cronTypeSelector',
            value: config.type,
            options: [
                { id: CronType.DAILY, value: '每天' },
                { id: CronType.WEEKLY, value: '每周' },
                { id: CronType.MONTHLY, value: '每月' },
                { id: CronType.YEARLY, value: '每年' },
                { id: CronType.QUARTERLY, value: '每季度' }
            ],
            on: {
                onChange: function (newType) {
                    self.onTypeChange(newType);
                }
            }
        };
    }
    /**
     * 类型变化处理
     */
    onTypeChange(newType) {
        // 创建新的配置
        let newConfig;
        const currentTimes = this.getCurrentTimes();
        switch (newType) {
            case CronType.DAILY:
                newConfig = { type: CronType.DAILY, times: currentTimes };
                break;
            case CronType.WEEKLY:
                newConfig = { type: CronType.WEEKLY, daysOfWeek: [1], times: currentTimes };
                break;
            case CronType.MONTHLY:
                newConfig = { type: CronType.MONTHLY, daysOfMonth: [1], times: currentTimes };
                break;
            case CronType.YEARLY:
                newConfig = { type: CronType.YEARLY, months: [1], daysOfMonth: [1], times: currentTimes };
                break;
            case CronType.QUARTERLY:
                newConfig = { type: CronType.QUARTERLY, quarters: [1], monthInQuarter: 1, daysOfMonth: [1], times: currentTimes };
                break;
            default:
                return;
        }
        this.state.updateConfig(newConfig);
        this.renderConfigArea(newType);
        this.updatePreview();
    }
    /**
     * 获取当前时间点
     */
    getCurrentTimes() {
        const config = this.state.getConfig();
        if ('times' in config && config.times && config.times.length > 0) {
            return config.times;
        }
        return [{ hour: 9, minute: 0 }];
    }
    /**
     * 渲染配置区域
     */
    renderConfigArea(type) {
        const area = webix.$$('cronConfigArea');
        if (!area)
            return;
        area.removeView(area.getChildViews()[0]);
        let ui;
        switch (type) {
            case CronType.DAILY:
                ui = this.createDailyConfig();
                break;
            case CronType.WEEKLY:
                ui = this.createWeeklyConfig();
                break;
            case CronType.MONTHLY:
                ui = this.createMonthlyConfig();
                break;
            case CronType.YEARLY:
                ui = this.createYearlyConfig();
                break;
            case CronType.QUARTERLY:
                ui = this.createQuarterlyConfig();
                break;
            default:
                ui = { template: '请选择配置类型' };
        }
        webix.ui(ui, area);
    }
    /**
     * 创建每日配置
     */
    createDailyConfig() {
        return {
            rows: [
                { template: '<div style="font-size: 16px; font-weight: bold; padding: 10px;">选择执行时间：</div>', height: 40 },
                this.createTimeSelector()
            ]
        };
    }
    /**
     * 创建每周配置
     */
    createWeeklyConfig() {
        const self = this;
        const config = this.state.getConfig();
        const daysOfWeek = config.daysOfWeek || [1];
        return {
            rows: [
                {
                    template: '<div style="font-size: 16px; font-weight: bold; padding: 10px;">选择星期：</div>',
                    height: 40
                },
                {
                    view: 'segmented',
                    id: 'weekDaySelector',
                    multiselect: true,
                    value: daysOfWeek.join(','),
                    options: [
                        { id: '1', value: '周一' },
                        { id: '2', value: '周二' },
                        { id: '3', value: '周三' },
                        { id: '4', value: '周四' },
                        { id: '5', value: '周五' },
                        { id: '6', value: '周六' },
                        { id: '0', value: '周日' }
                    ],
                    on: {
                        onChange: function (newVal) {
                            const days = newVal.split(',').map(Number).filter(n => !isNaN(n));
                            self.updateConfigField('daysOfWeek', days);
                        }
                    }
                },
                { height: 10 },
                this.createTimeSelector()
            ]
        };
    }
    /**
     * 创建每月配置
     */
    createMonthlyConfig() {
        const self = this;
        const config = this.state.getConfig();
        const daysOfMonth = config.daysOfMonth || [1];
        const dayButtons = [];
        for (let i = 1; i <= 31; i++) {
            dayButtons.push({
                view: 'button',
                value: i.toString(),
                width: 50,
                css: daysOfMonth.includes(i) ? 'day-selected' : '',
                click: function () {
                    self.toggleDay(i, this);
                }
            });
        }
        return {
            rows: [
                {
                    template: '<div style="font-size: 16px; font-weight: bold; padding: 10px;">选择日期：</div>',
                    height: 40
                },
                {
                    view: 'scrollview',
                    scroll: 'y',
                    height: 150,
                    body: {
                        rows: [
                            { cols: dayButtons.slice(0, 10) },
                            { cols: dayButtons.slice(10, 20) },
                            { cols: dayButtons.slice(20, 31) }
                        ]
                    }
                },
                { height: 10 },
                this.createTimeSelector()
            ]
        };
    }
    /**
     * 创建每年配置（简化版本，完整版本需要更多代码）
     */
    createYearlyConfig() {
        return {
            template: '<div style="padding: 20px;">每年配置（待完整实现）</div>'
        };
    }
    /**
     * 创建每季度配置（简化版本）
     */
    createQuarterlyConfig() {
        return {
            template: '<div style="padding: 20px;">每季度配置（待完整实现）</div>'
        };
    }
    /**
     * 创建时间选择器
     */
    createTimeSelector() {
        const self = this;
        const config = this.state.getConfig();
        const times = config.times || [];
        return {
            rows: [
                {
                    template: '<div style="font-size: 16px; font-weight: bold; padding: 10px;">执行时间：</div>',
                    height: 40
                },
                {
                    cols: [
                        { view: 'counter', id: 'hourInput', label: '时', value: 9, min: 0, max: 23, width: 150 },
                        { view: 'counter', id: 'minuteInput', label: '分', value: 0, min: 0, max: 59, width: 150 },
                        {
                            view: 'button',
                            value: '添加时间',
                            width: 120,
                            click: function () {
                                const hour = webix.$$('hourInput').getValue();
                                const minute = webix.$$('minuteInput').getValue();
                                self.addTime({ hour, minute });
                            }
                        }
                    ]
                },
                {
                    id: 'timeList',
                    view: 'list',
                    height: 120,
                    data: times.map((t) => ({
                        id: `${t.hour}-${t.minute}`,
                        value: `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`
                    })),
                    template: '#value# <span style="float: right; cursor: pointer;" onclick="cronPickerInstance.removeTime(\'#id#\')">删除</span>'
                }
            ]
        };
    }
    /**
     * 渲染专业模式
     */
    renderProfessionalMode(container) {
        const self = this;
        const expression = this.state.getCronExpression();
        const fontSize = this.config.fontSize || 14;
        const ui = {
            rows: [
                {
                    view: 'textarea',
                    id: 'cronExpression',
                    label: 'Cron表达式',
                    labelWidth: 100,
                    value: expression,
                    height: 100,
                    on: {
                        onChange: function (newVal) {
                            try {
                                self.state.updateFromExpression(newVal);
                                self.updatePreview();
                            }
                            catch (error) {
                                // 忽略无效表达式
                            }
                        }
                    }
                },
                {
                    template: `
            <div style="padding: 15px; font-size: ${fontSize}px; background: #f9f9f9; border-radius: 4px;">
              <div style="font-weight: bold; margin-bottom: 10px;">格式说明：</div>
              <div>格式：<code>分 时 日 月 周</code></div>
              <ul style="margin-top: 10px; padding-left: 20px;">
                <li>分钟：0-59</li>
                <li>小时：0-23</li>
                <li>日期：1-31</li>
                <li>月份：1-12</li>
                <li>星期：0-6（0=周日）</li>
              </ul>
              <div style="margin-top: 10px; font-weight: bold;">特殊字符：</div>
              <ul style="padding-left: 20px;">
                <li>* 表示任意值</li>
                <li>, 表示多个值（例如：1,2,3）</li>
                <li>- 表示范围（例如：1-5）</li>
                <li>/ 表示步长（例如：*/5）</li>
              </ul>
            </div>
          `,
                    height: 250
                }
            ]
        };
        container.destructor();
        webix.ui(ui, container);
    }
    /**
     * 更新预览
     */
    updatePreview() {
        const preview = webix.$$('cronPickerPreview');
        if (!preview)
            return;
        const desc = this.getDescription();
        const fontSize = this.config.fontSize || 14;
        preview.setHTML(`
      <div style="padding: 12px; background: #f5f5f5; border-radius: 4px; margin: 10px;">
        <div style="font-size: ${fontSize}px; font-weight: bold; margin-bottom: 8px;">预览：</div>
        <div style="font-size: ${fontSize + 2}px; color: #333;">
          📅 ${desc.detailed}
        </div>
      </div>
    `);
    }
    /**
     * 更新输入控件显示
     */
    updateInputDisplay() {
        if (this.inputControl) {
            this.inputControl.refresh();
        }
    }
    /**
     * 切换模式
     */
    switchMode(mode) {
        this.state.setMode(mode);
        this.renderCurrentMode();
    }
    /**
     * 添加时间
     */
    addTime(time) {
        const config = this.state.getConfig();
        if ('times' in config) {
            const newTimes = [...config.times, time];
            this.updateConfigField('times', newTimes);
            this.updatePreview();
            // 刷新时间列表
            const timeList = webix.$$('timeList');
            if (timeList) {
                timeList.clearAll();
                timeList.parse(newTimes.map(t => ({
                    id: `${t.hour}-${t.minute}`,
                    value: `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`
                })));
            }
        }
    }
    /**
     * 移除时间
     */
    removeTime(timeId) {
        const config = this.state.getConfig();
        if ('times' in config) {
            const [hourStr, minuteStr] = timeId.split('-');
            const hour = parseInt(hourStr);
            const minute = parseInt(minuteStr);
            const newTimes = config.times.filter(t => !(t.hour === hour && t.minute === minute));
            this.updateConfigField('times', newTimes);
            this.updatePreview();
            const timeList = webix.$$('timeList');
            if (timeList) {
                timeList.remove(timeId);
            }
        }
    }
    /**
     * 切换日期选择
     */
    toggleDay(day, button) {
        const config = this.state.getConfig();
        if ('daysOfMonth' in config) {
            let days = [...config.daysOfMonth];
            const index = days.indexOf(day);
            if (index > -1) {
                days.splice(index, 1);
                button.config.css = '';
            }
            else {
                days.push(day);
                button.config.css = 'day-selected';
            }
            days.sort((a, b) => a - b);
            this.updateConfigField('daysOfMonth', days);
            button.refresh();
            this.updatePreview();
        }
    }
    /**
     * 更新配置字段
     */
    updateConfigField(field, value) {
        const config = this.state.getConfig();
        config[field] = value;
        this.state.updateConfig(config);
    }
    // ICronPicker 接口实现
    getValue() {
        return this.state.getCronExpression();
    }
    setValue(value) {
        this.state.updateFromExpression(value);
        this.updateInputDisplay();
    }
    getDescription() {
        return this.state.getDescription();
    }
    validate() {
        return this.state.validate();
    }
    reset() {
        this.state.reset();
        this.updateInputDisplay();
    }
    destroy() {
        if (this.popup) {
            this.popup.close();
            this.popup = null;
        }
        this.state.destroy();
    }
}
// 全局实例引用（用于模板中的事件处理）
window.cronPickerInstance = null;
//# sourceMappingURL=CronPicker.js.map