import { ItemView, Notice } from 'obsidian';
import { VIEW_TYPE_LIFEUP_PANEL } from './constants';
import { readNumberField, notifyError } from './lifeup-api';
import { getAiSkillDefinitions } from './ai-analyzer';

export class LifeUpPanelView extends ItemView {
	constructor(leaf, plugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType() {
		return VIEW_TYPE_LIFEUP_PANEL;
	}

	getDisplayText() {
		return 'LifeUp 数据面板';
	}

	getIcon() {
		return 'gauge';
	}

	async onOpen() {
		await this.refresh();
	}

	async refresh() {
		try {
			await this.plugin.fetchDashboardData();
		} catch (_) {
			// 已写入连接状态与错误信息
		}

		const container = this.contentEl;
		container.empty();
		container.addClass('lifeup-panel');

		container.createEl('h3', { text: 'LifeUp 数据面板' });

		const statusText = this.plugin.dashboardState.connected ? '已连接' : '未连接';
		const statusLine = container.createEl('div', { text: `连接状态：${statusText}` });
		statusLine.addClass('lifeup-panel-status');

		if (this.plugin.dashboardState.lastError) {
			const errorLine = container.createEl('div', { text: `错误：${this.plugin.dashboardState.lastError}` });
			errorLine.addClass('lifeup-panel-error');
		}

		const buttonRow = container.createDiv({ cls: 'lifeup-panel-actions' });
		const connectBtn = buttonRow.createEl('button', { text: '连接测试' });
		const refreshBtn = buttonRow.createEl('button', { text: '刷新数据' });

		connectBtn.addEventListener('click', async () => {
			await this.plugin.testConnection();
			await this.refresh();
		});

		refreshBtn.addEventListener('click', async () => {
			try {
				await this.plugin.fetchDashboardData({ notifySuccess: true, notifyError: true });
			} catch (_) {
				// 已通知
			}
			await this.refresh();
		});

		const inlineSettings = container.createDiv({ cls: 'lifeup-panel-inline-settings' });
		const skillSetting = inlineSettings.createDiv({ cls: 'lifeup-panel-inline-setting' });
		skillSetting.createEl('label', { text: '显示技能等级' });
		const skillToggle = skillSetting.createEl('input', { type: 'checkbox' });
		skillToggle.checked = Boolean(this.plugin.settings.enableSkillQuery);
		skillToggle.addEventListener('change', async () => {
			this.plugin.settings.enableSkillQuery = Boolean(skillToggle.checked);
			await this.plugin.saveSettings();
			await this.refresh();
		});

		const itemSetting = inlineSettings.createDiv({ cls: 'lifeup-panel-inline-setting' });
		itemSetting.createEl('label', { text: '查询物品 ID（逗号分隔）' });
		const itemInput = itemSetting.createEl('input', { type: 'text' });
		itemInput.value = this.plugin.settings.goldItemIds || '';
		itemInput.placeholder = '例如 5,12,30';
		itemInput.addEventListener('change', async () => {
			this.plugin.settings.goldItemIds = itemInput.value.trim();
			await this.plugin.saveSettings();
			await this.refresh();
		});

		const data = this.plugin.dashboardState.data;
		if (!data) {
			container.createEl('div', { text: '暂无数据，请先连接并刷新。' });
			return;
		}

		const summaryList = container.createEl('ul', { cls: 'lifeup-panel-list' });
		this._renderRow(summaryList, '金币', data.coin);

		const tomatoSection = container.createEl('details', { cls: 'lifeup-panel-details' });
		tomatoSection.open = true;
		tomatoSection.createEl('summary', { text: '番茄数量' });
		const tomatoList = tomatoSection.createEl('ul', { cls: 'lifeup-panel-list' });
		this._renderRow(tomatoList, '可用番茄', data.tomatoAvailable);
		this._renderRow(tomatoList, '总番茄', data.tomatoTotal);
		this._renderRow(tomatoList, '已兑换番茄', data.tomatoExchanged);

		for (const item of data.items || []) {
			const nameText = item.name ? `${item.name}(${item.id})` : `物品(${item.id})`;
			this._renderRow(summaryList, `${nameText} 拥有数`, item.own);
		}

		if (this.plugin.settings.enableSkillQuery) {
			const skillSection = container.createEl('details', { cls: 'lifeup-panel-details' });
			skillSection.open = true;
			skillSection.createEl('summary', { text: '技能等级（query_skill）' });
			const skillList = skillSection.createEl('ul', { cls: 'lifeup-panel-list' });
			for (const skill of data.skills || []) {
				const levelText = skill.level == null ? '-' : String(skill.level);
				const totalExpText = skill.totalExp == null ? '-' : String(skill.totalExp);
				const lineText = `${skill.name}(ID:${skill.id})：Lv.${levelText} / EXP ${totalExpText}`;
				skillList.createEl('li', { text: lineText });
			}
		}

		container.createEl('small', { text: `更新时间：${data.updatedAt}` });
	}

	_renderRow(listEl, label, value) {
		const li = listEl.createEl('li');
		li.createSpan({ text: `${label}：` });
		li.createSpan({ text: value == null ? '-' : String(value) });
	}
}

// ── Dashboard 数据获取（并行优化）──

export async function fetchDashboardData(plugin, options = {}) {
	const { notifySuccess = false, notifyError: shouldNotifyError = false } = options;
	const { api, settings } = plugin;

	try {
		const itemIds = parseItemIds(settings.goldItemIds);

		// 并行请求 coin / tomato / items
		const [coinRaw, tomatoRaw, ...itemRaws] = await Promise.all([
			api.querySimple('coin'),
			api.querySimple('tomato'),
			...itemIds.map((id) => api.querySimple('item', { item_id: id }).catch(() => null)),
		]);

		let skills = [];
		if (settings.enableSkillQuery) {
			const skillDefs = getAiSkillDefinitions(settings);
			// 并行请求所有技能
			skills = await Promise.all(
				skillDefs.map(async (skillDef) => {
					const skillId = Number(skillDef.id);
					const fallbackName = String(skillDef.description || `属性${skillId}`);
					try {
						const raw = await api.callLifeUpApi(`lifeup://api/query_skill?id=${skillId}`);
						return {
							id: skillId,
							name: raw?.name ?? fallbackName,
							level: readNumberField(raw, ['level']),
							totalExp: readNumberField(raw, ['total_exp']),
							currentLevelExp: readNumberField(raw, ['current_level_exp']),
							untilNextLevelExp: readNumberField(raw, ['until_next_level_exp']),
						};
					} catch (_) {
						return {
							id: skillId,
							name: fallbackName,
							level: null,
							totalExp: null,
							currentLevelExp: null,
							untilNextLevelExp: null,
						};
					}
				})
			);
		}

		const items = itemIds.map((id, i) => {
			const raw = itemRaws[i];
			return {
				id,
				name: raw?.name ?? null,
				own: raw ? readNumberField(raw, ['own_number', 'value']) : null,
			};
		});

		const data = {
			coin: readNumberField(coinRaw, ['value', 'coin']),
			tomatoAvailable: readNumberField(tomatoRaw, ['available']),
			tomatoTotal: readNumberField(tomatoRaw, ['total']),
			tomatoExchanged: readNumberField(tomatoRaw, ['exchanged']),
			items,
			skills,
			updatedAt: new Date().toLocaleString(),
		};

		plugin.dashboardState.connected = true;
		plugin.dashboardState.lastError = '';
		plugin.dashboardState.data = data;

		if (notifySuccess) new Notice('LifeUp 数据读取成功');
		return data;
	} catch (err) {
		plugin.dashboardState.connected = false;
		plugin.dashboardState.lastError = err instanceof Error ? err.message : String(err);
		if (shouldNotifyError) notifyError('LifeUp 连接失败：', err);
		throw err;
	}
}

function parseItemIds(raw) {
	if (!raw || typeof raw !== 'string') return [];
	return raw.split(/[,，\s]+/)
		.map((s) => Number(s.trim()))
		.filter((n) => Number.isFinite(n) && n > 0);
}
