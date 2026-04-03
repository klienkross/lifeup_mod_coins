const { ItemView } = require('obsidian');
const { VIEW_TYPE_LIFEUP_PANEL } = require('./view-constants');

interface LifeUpPanelPluginContract {
	fetchDashboardData: (options?: { notifySuccess?: boolean; notifyError?: boolean }) => Promise<unknown>;
	testConnection: () => Promise<void>;
	dashboardState: {
		connected: boolean;
		lastError: string;
		data: {
			coin: number | null;
			tomatoAvailable: number | null;
			tomatoTotal: number | null;
			tomatoExchanged: number | null;
			goldOwn: number | null;
			goldItemId: number | null;
			skills: Array<{
				id: number;
				name: string;
				level: number | null;
				totalExp: number | null;
			}>;
			updatedAt: string;
		} | null;
	};
	settings: {
		enableSkillQuery: boolean;
	};
}

class LifeUpPanelView extends ItemView {
	plugin: LifeUpPanelPluginContract;

	constructor(leaf: unknown, plugin: LifeUpPanelPluginContract) {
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

		const data = this.plugin.dashboardState.data;
		if (!data) {
			container.createEl('div', { text: '暂无数据，请先连接并刷新。' });
			return;
		}

		const list = container.createEl('ul', { cls: 'lifeup-panel-list' });
		this.renderRow(list, '金币', data.coin);
		this.renderRow(list, '可用番茄', data.tomatoAvailable);
		this.renderRow(list, '总番茄', data.tomatoTotal);
		this.renderRow(list, '已兑换番茄', data.tomatoExchanged);

		if (data.goldItemId) {
			this.renderRow(list, `物品(${data.goldItemId})拥有数`, data.goldOwn);
		}

		if (this.plugin.settings.enableSkillQuery) {
			container.createEl('h4', { text: '属性查询（query_skill: 按 AI Skills 定义）' });
			const skillList = container.createEl('ul', { cls: 'lifeup-panel-list' });
			for (const skill of data.skills || []) {
				const levelText = skill.level == null ? '-' : String(skill.level);
				const totalExpText = skill.totalExp == null ? '-' : String(skill.totalExp);
				const lineText = `${skill.name}(ID:${skill.id})：Lv.${levelText} / EXP ${totalExpText}`;
				skillList.createEl('li', { text: lineText });
			}
		}

		container.createEl('small', { text: `更新时间：${data.updatedAt}` });
	}

	renderRow(listEl: any, label: string, value: unknown) {
		const li = listEl.createEl('li');
		li.createSpan({ text: `${label}：` });
		li.createSpan({ text: value == null ? '-' : String(value) });
	}
}

module.exports = {
	LifeUpPanelView,
};
