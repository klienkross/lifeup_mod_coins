import { PluginSettingTab, Setting, Notice } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	DEFAULT_AI_SYSTEM_PROMPT,
	DEFAULT_AI_USER_PROMPT,
	DEFAULT_AI_SKILLS_JSON,
} from './constants';

export class LifeUpSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'LifeUp 同步与面板设置' });
		containerEl.createEl('p', { text: '建议按顺序配置：连接 → 日记写入 → 日记同步 → 面板显示。' });

		this._renderConnectionSection(containerEl);
		this._renderDiarySyncSection(containerEl);
		this._renderTaskPullSection(containerEl);
		this._renderAiSection(containerEl);
	}

	// ── 1) 连接配置 ──

	_renderConnectionSection(containerEl) {
		containerEl.createEl('h3', { text: '1) 连接配置' });

		new Setting(containerEl)
			.setName('云人升代理地址')
			.setDesc('例如 192.168.1.10:8080 或 https://192.168.1.10:8080，可省略 http://')
			.addText((text) =>
				text
					.setPlaceholder('192.168.1.10:8080')
					.setValue(this.plugin.settings.baseUrl || '')
					.onChange(async (value) => {
						this.plugin.settings.baseUrl = value.trim();
						renderBaseUrlValidation();
						await this.plugin.saveSettings();
					})
			);

		const baseUrlValidationEl = containerEl.createEl('div', { cls: 'lifeup-setting-validation' });
		const renderBaseUrlValidation = () => {
			const result = this.plugin.api.validateProxyBaseUrl(this.plugin.settings.baseUrl || '');
			baseUrlValidationEl.setText(result.message);
			baseUrlValidationEl.toggleClass('is-valid', result.ok);
			baseUrlValidationEl.toggleClass('is-invalid', !result.ok);
		};
		renderBaseUrlValidation();

		new Setting(containerEl)
			.setName('请求超时（毫秒）')
			.setDesc('默认 10000')
			.addText((text) =>
				text
					.setPlaceholder('10000')
					.setValue(String(this.plugin.settings.timeoutMs))
					.onChange(async (value) => {
						const parsed = Number(value);
						this.plugin.settings.timeoutMs = Number.isFinite(parsed) ? parsed : 10000;
						await this.plugin.saveSettings();
					})
			);
	}

	// ── 2) Obsidian → LifeUp（日记同步）──

	_renderDiarySyncSection(containerEl) {
		containerEl.createEl('h3', { text: '2) Obsidian → LifeUp（日记同步）' });

		new Setting(containerEl)
			.setName('任务清单 ID（category, type=task）')
			.setDesc('创建任务时传入 LifeUp 的 category 参数')
			.addText((text) =>
				text
					.setPlaceholder('0')
					.setValue(String(this.plugin.settings.taskCategoryId))
					.onChange(async (value) => {
						const parsed = Number(value);
						this.plugin.settings.taskCategoryId = Number.isFinite(parsed) ? parsed : 0;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('日记同步模式')
			.setDesc('推荐手动按钮；自动模式可能把打字过程中的待办同步出去')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('manual', '手动（按钮/命令）')
					.addOption('auto', '自动（文件变更触发）')
					.setValue(this.plugin.settings.diarySyncMode || 'manual')
					.onChange(async (value) => {
						this.plugin.settings.diarySyncMode = value === 'auto' ? 'auto' : 'manual';
						this.plugin.settings.enableDiaryAutoSync = this.plugin.settings.diarySyncMode === 'auto';
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('日记文件夹')
			.setDesc('例如 Daily 或 journal/daily（相对库路径）')
			.addText((text) =>
				text
					.setPlaceholder('Daily')
					.setValue(this.plugin.settings.diaryFolder || '')
					.onChange(async (value) => {
						this.plugin.settings.diaryFolder = (value || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('日记标题格式（正则）')
			.setDesc('用于匹配文件名，如 ^\\d{4}-\\d{2}-\\d{2}$')
			.addText((text) =>
				text
					.setPlaceholder('^\\d{4}-\\d{2}-\\d{2}$')
					.setValue(this.plugin.settings.diaryTitlePattern || '')
					.onChange(async (value) => {
						this.plugin.settings.diaryTitlePattern = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('仅同步本地今天日记')
			.setDesc('开启后要求文件名等于本地日期（YYYY-MM-DD），如 2026-03-02')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.onlySyncTodayDiary))
					.onChange(async (value) => {
						this.plugin.settings.onlySyncTodayDiary = Boolean(value);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('启用感想同步')
			.setDesc('同步日记中的感想行到 LifeUp feeling 接口')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.enableFeelingSync))
					.onChange(async (value) => {
						this.plugin.settings.enableFeelingSync = Boolean(value);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('同步记录保留天数')
			.setDesc('自动清理 N 天前的日记同步记录，防止数据无限增长（默认 7）')
			.addText((text) =>
				text
					.setPlaceholder('7')
					.setValue(String(this.plugin.settings.syncRetentionDays))
					.onChange(async (value) => {
						const parsed = Number(value);
						this.plugin.settings.syncRetentionDays = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 7;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('感想行前缀')
			.setDesc('例如 > 或 >!；连续前缀行会合并为一条感想')
			.addText((text) =>
				text
					.setPlaceholder('>')
					.setValue(String(this.plugin.settings.feelingPrefix || '> '))
					.onChange(async (value) => {
						this.plugin.settings.feelingPrefix = value || '> ';
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('感想采集模式')
			.setDesc('仅限有前缀，或从前缀行开始采集到下一个空行')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('prefix-only', '仅限有前缀')
					.addOption('prefix-until-blank', '前缀起始，持续到下一个空行')
					.setValue(this.plugin.settings.feelingCaptureMode || 'prefix-only')
					.onChange(async (value) => {
						this.plugin.settings.feelingCaptureMode = value === 'prefix-until-blank' ? 'prefix-until-blank' : 'prefix-only';
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('感想严格绑定模式')
			.setDesc('开启后：感想必须紧跟事项块（中间无空行/普通文本）才会绑定为事项感想')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.strictFeelingBinding))
					.onChange(async (value) => {
						this.plugin.settings.strictFeelingBinding = Boolean(value);
						await this.plugin.saveSettings();
					})
			);
	}

	// ── 3) LifeUp → Obsidian（写回日记）──

	_renderTaskPullSection(containerEl) {
		containerEl.createEl('h3', { text: '3) LifeUp → Obsidian（写回日记）' });

		new Setting(containerEl)
			.setName('启用从 LifeUp 写入日记')
			.setDesc('从指定 categoryId 拉取任务并写入日记固定区块')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.enableTaskPullToDiary))
					.onChange(async (value) => {
						this.plugin.settings.enableTaskPullToDiary = Boolean(value);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('写入触发模式')
			.setDesc('自动：打开匹配日记时写入；手动：按钮/命令触发')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('auto', '自动（打开日记时）')
					.addOption('manual', '手动（按钮/命令）')
					.setValue(this.plugin.settings.taskPullMode || 'auto')
					.onChange(async (value) => {
						this.plugin.settings.taskPullMode = value === 'manual' ? 'manual' : 'auto';
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('拉取任务清单 ID（categoryId）')
			.setDesc('调用 /tasks/{categoryId} 写入日记')
			.addText((text) =>
				text
					.setPlaceholder('0')
					.setValue(String(this.plugin.settings.pullTaskCategoryId))
					.onChange(async (value) => {
						const parsed = Number(value);
						this.plugin.settings.pullTaskCategoryId = Number.isFinite(parsed) ? parsed : 0;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('写入区块标题')
			.setDesc('写入日记的标题文本，如 ## LifeUp 待办（自动写入）')
			.addText((text) =>
				text
					.setPlaceholder('## LifeUp 待办（自动写入）')
					.setValue(this.plugin.settings.pullSectionTitle || '')
					.onChange(async (value) => {
						this.plugin.settings.pullSectionTitle = value;
						await this.plugin.saveSettings();
					})
			);

		containerEl.createEl('p', {
			text: '"显示技能等级"和"查询物品 ID"已移动到右侧 LifeUp 数据面板中设置。',
		});
	}

	// ── 4) 实验性 AI 配置 ──

	_renderAiSection(containerEl) {
		containerEl.createEl('h3', { text: '4) 实验性 AI 配置' });

		new Setting(containerEl)
			.setName('启用实验性 AI 功能')
			.setDesc('用于后续 AI 自动评估和建议功能')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.enableAiFeature))
					.onChange(async (value) => {
						this.plugin.settings.enableAiFeature = Boolean(value);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('优先使用系统钥匙串（桌面）')
			.setDesc('桌面端优先写入系统钥匙串；移动端或失败时自动回退 data.json')
			.addToggle((toggle) =>
				toggle
					.setValue(Boolean(this.plugin.settings.useSystemKeychain))
					.onChange(async (value) => {
						this.plugin.settings.useSystemKeychain = Boolean(value);
						await this.plugin.saveSettings();
						await this.plugin.initKeytar();
					})
			);

		new Setting(containerEl)
			.setName('AI API 地址')
			.setDesc('例如 OpenAI 兼容接口地址')
			.addText((text) =>
				text
					.setPlaceholder('https://api.openai.com/v1/chat/completions')
					.setValue(String(this.plugin.settings.aiApiBaseUrl || ''))
					.onChange(async (value) => {
						this.plugin.settings.aiApiBaseUrl = value.trim() || DEFAULT_SETTINGS.aiApiBaseUrl;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('AI 模型')
			.setDesc('例如 gpt-4o-mini')
			.addText((text) =>
				text
					.setPlaceholder('gpt-4o-mini')
					.setValue(String(this.plugin.settings.aiModel || ''))
					.onChange(async (value) => {
						this.plugin.settings.aiModel = value.trim() || DEFAULT_SETTINGS.aiModel;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('AI System 提示词模板')
			.setDesc('发送给模型的 system 提示词，可按你的偏好调整')
			.addTextArea((text) =>
				text
					.setPlaceholder('你是任务分析助手...')
					.setValue(String(this.plugin.settings.aiSystemPromptTemplate || DEFAULT_AI_SYSTEM_PROMPT))
					.onChange(async (value) => {
						this.plugin.settings.aiSystemPromptTemplate = value || DEFAULT_AI_SYSTEM_PROMPT;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('AI User 提示词模板')
			.setDesc('支持变量 {{todoTitle}}，例如：待办标题：{{todoTitle}}')
			.addTextArea((text) =>
				text
					.setPlaceholder('待办标题：{{todoTitle}}')
					.setValue(String(this.plugin.settings.aiUserPromptTemplate || DEFAULT_AI_USER_PROMPT))
					.onChange(async (value) => {
						this.plugin.settings.aiUserPromptTemplate = value || DEFAULT_AI_USER_PROMPT;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('AI Skills 定义（JSON）')
			.setDesc('用于约束 skill_id 的可选 ID/个数/说明。格式: [{"id":1,"description":"体能"}]')
			.addTextArea((text) =>
				text
					.setPlaceholder('[{"id":1,"description":"体能/健康"}]')
					.setValue(String(this.plugin.settings.aiSkillDefinitionsJson || DEFAULT_AI_SKILLS_JSON))
					.onChange(async (value) => {
						this.plugin.settings.aiSkillDefinitionsJson = value || DEFAULT_AI_SKILLS_JSON;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('AI API Key')
			.setDesc('输入后自动保存；桌面优先钥匙串，失败自动回退本地配置')
			.addText((text) => {
				text.inputEl.type = 'password';
				text
					.setPlaceholder('sk-...')
					.setValue('')
					.onChange(async (value) => {
						await this.plugin.setAiApiKey(value);
					});
			});
	}
}
