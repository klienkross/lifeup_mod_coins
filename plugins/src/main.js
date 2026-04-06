import {
	Plugin,
	Notice,
	MarkdownView,
	TFile,
	Platform,
} from 'obsidian';

import {
	VIEW_TYPE_LIFEUP_PANEL,
	SETTINGS_VERSION,
	AI_KEYCHAIN_SERVICE,
	AI_KEYCHAIN_ACCOUNT,
	DEFAULT_SETTINGS,
	DEFAULT_AI_SYSTEM_PROMPT,
	DEFAULT_AI_USER_PROMPT,
	DEFAULT_AI_SKILLS_JSON,
} from './constants';

import { LifeUpApi, sanitizeNumber, notifyError } from './lifeup-api';
import { extractTodoFromLine, extractTodoTreeFromText } from './todo-parser';
import { analyzeTodoWithAi } from './ai-analyzer';
import {
	createLifeUpTaskAdvanced,
	createLifeUpTaskWithSubtasks,
	syncDiaryFileTodos,
	pullTasksToDiaryFile,
	isDiaryFileMatch,
} from './diary-sync';
import { LifeUpPanelView, fetchDashboardData } from './panel-view';
import { AiAnalysisPreviewModal, TaskWriteOptionsModal } from './modals';
import { LifeUpSettingTab } from './settings-tab';

class LifeUpTodoPlugin extends Plugin {
	async onload() {
		try {
			await this.loadSettings();
		} catch (err) {
			this.settings = Object.assign({}, DEFAULT_SETTINGS, { settingsVersion: SETTINGS_VERSION });
			await this.saveSettings();
			notifyError('插件配置异常，已自动回退为默认设置：', err);
		}

		this.api = new LifeUpApi(() => this.settings);

		this.dashboardState = {
			connected: false,
			lastError: '',
			data: null,
		};

		this.keytar = null;
		this.keytarReady = false;
		await this.initKeytar();

		this.autoSyncTimers = new Map();
		this.taskPullTimers = new Map();

		this.registerView(
			VIEW_TYPE_LIFEUP_PANEL,
			(leaf) => new LifeUpPanelView(leaf, this)
		);

		this.addSettingTab(new LifeUpSettingTab(this.app, this));

		this._registerRibbonIcons();
		this._registerEditorMenu();
		this._registerCommands();
		this._registerFileEvents();
	}

	onunload() {
		for (const timerId of this.autoSyncTimers.values()) {
			window.clearTimeout(timerId);
		}
		this.autoSyncTimers.clear();
		for (const timerId of this.taskPullTimers.values()) {
			window.clearTimeout(timerId);
		}
		this.taskPullTimers.clear();
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_LIFEUP_PANEL);
	}

	// ── 设置 ──

	async loadSettings() {
		const loadedRaw = await this.loadData();
		const loaded = (loadedRaw && typeof loadedRaw === 'object') ? loadedRaw : {};
		const migrated = this._migrateSettings(loaded);
		this.settings = this._sanitizeSettings(migrated);

		if (this.settings.settingsVersion !== SETTINGS_VERSION) {
			this.settings.settingsVersion = SETTINGS_VERSION;
		}

		this._cleanupSyncedMap();

		const changed = JSON.stringify(loaded) !== JSON.stringify(this.settings);
		if (changed) {
			await this.saveSettings();
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	_migrateSettings(rawSettings) {
		const migrated = Object.assign({}, rawSettings || {});
		const currentVersion = Number(migrated.settingsVersion || 0);

		if (currentVersion < 1) {
			if (migrated.defaultGold != null && migrated.defaultCoin == null) {
				migrated.defaultCoin = migrated.defaultGold;
			}
			if (migrated.category != null && migrated.taskCategoryId == null) {
				migrated.taskCategoryId = migrated.category;
			}
			if (migrated.diarySyncMode == null) {
				migrated.diarySyncMode = migrated.enableDiaryAutoSync ? 'auto' : 'manual';
			}
			if (migrated.taskPullMode == null) {
				migrated.taskPullMode = 'auto';
			}
			if (migrated.feelingCaptureMode == null) {
				migrated.feelingCaptureMode = 'prefix-only';
			}
		}

		if (currentVersion < 2) {
			if (migrated.aiSystemPromptTemplate == null) {
				migrated.aiSystemPromptTemplate = migrated.aiSystemPrompt || migrated.systemPrompt || DEFAULT_AI_SYSTEM_PROMPT;
			}
			if (migrated.aiUserPromptTemplate == null) {
				migrated.aiUserPromptTemplate = migrated.aiUserPrompt || migrated.userPrompt || DEFAULT_AI_USER_PROMPT;
			}
			if (typeof migrated.aiSystemPromptTemplate !== 'string' || !migrated.aiSystemPromptTemplate.trim()) {
				migrated.aiSystemPromptTemplate = DEFAULT_AI_SYSTEM_PROMPT;
			}
			if (typeof migrated.aiUserPromptTemplate !== 'string' || !migrated.aiUserPromptTemplate.trim()) {
				migrated.aiUserPromptTemplate = DEFAULT_AI_USER_PROMPT;
			}
		}

		if (currentVersion < 3) {
			if (migrated.aiSkillDefinitionsJson == null) {
				migrated.aiSkillDefinitionsJson = migrated.aiSkillsJson || migrated.skillDefinitionsJson || DEFAULT_AI_SKILLS_JSON;
			}
			if (typeof migrated.aiSkillDefinitionsJson !== 'string' || !migrated.aiSkillDefinitionsJson.trim()) {
				migrated.aiSkillDefinitionsJson = DEFAULT_AI_SKILLS_JSON;
			}
		}

		if (currentVersion < 4) {
			// 合并 host+port → baseUrl
			if (!migrated.baseUrl || !migrated.baseUrl.trim()) {
				const host = (migrated.host || 'localhost').trim() || 'localhost';
				const port = Number(migrated.port) || 8080;
				const hasProtocol = /^https?:\/\//i.test(host);
				const normalizedHost = hasProtocol ? host : `http://${host}`;
				migrated.baseUrl = `${normalizedHost.replace(/\/+$/, '')}:${port}`;
			}
			delete migrated.host;
			delete migrated.port;

			// goldItemId → goldItemIds
			if (migrated.goldItemId != null && migrated.goldItemIds == null) {
				const id = Number(migrated.goldItemId);
				migrated.goldItemIds = id > 0 ? String(id) : '';
			}
			delete migrated.goldItemId;
		}

		migrated.settingsVersion = SETTINGS_VERSION;
		return migrated;
	}

	_sanitizeSettings(rawSettings) {
		const safe = Object.assign({}, DEFAULT_SETTINGS);
		const raw = rawSettings || {};

		safe.baseUrl = typeof raw.baseUrl === 'string' && raw.baseUrl.trim() ? raw.baseUrl : DEFAULT_SETTINGS.baseUrl;
		safe.taskCategoryId = sanitizeNumber(raw.taskCategoryId, DEFAULT_SETTINGS.taskCategoryId);
		safe.goldItemIds = typeof raw.goldItemIds === 'string' ? raw.goldItemIds : DEFAULT_SETTINGS.goldItemIds;
		safe.enableSkillQuery = Boolean(raw.enableSkillQuery);

		safe.diarySyncMode = ['manual', 'auto'].includes(raw.diarySyncMode) ? raw.diarySyncMode : DEFAULT_SETTINGS.diarySyncMode;
		safe.enableDiaryAutoSync = safe.diarySyncMode === 'auto';
		safe.diaryFolder = typeof raw.diaryFolder === 'string' ? raw.diaryFolder : DEFAULT_SETTINGS.diaryFolder;
		safe.diaryTitlePattern = typeof raw.diaryTitlePattern === 'string' ? raw.diaryTitlePattern : DEFAULT_SETTINGS.diaryTitlePattern;
		safe.onlySyncTodayDiary = Boolean(raw.onlySyncTodayDiary);

		safe.enableFeelingSync = Boolean(raw.enableFeelingSync);
		safe.feelingPrefix = typeof raw.feelingPrefix === 'string' && raw.feelingPrefix.length > 0 ? raw.feelingPrefix : DEFAULT_SETTINGS.feelingPrefix;
		safe.feelingCaptureMode = ['prefix-only', 'prefix-until-blank'].includes(raw.feelingCaptureMode) ? raw.feelingCaptureMode : DEFAULT_SETTINGS.feelingCaptureMode;
		safe.strictFeelingBinding = raw.strictFeelingBinding == null ? DEFAULT_SETTINGS.strictFeelingBinding : Boolean(raw.strictFeelingBinding);

		safe.enableAiFeature = Boolean(raw.enableAiFeature);
		safe.useSystemKeychain = raw.useSystemKeychain == null ? DEFAULT_SETTINGS.useSystemKeychain : Boolean(raw.useSystemKeychain);
		safe.aiApiBaseUrl = typeof raw.aiApiBaseUrl === 'string' && raw.aiApiBaseUrl.trim() ? raw.aiApiBaseUrl : DEFAULT_SETTINGS.aiApiBaseUrl;
		safe.aiModel = typeof raw.aiModel === 'string' && raw.aiModel.trim() ? raw.aiModel : DEFAULT_SETTINGS.aiModel;
		safe.aiApiKey = typeof raw.aiApiKey === 'string' ? raw.aiApiKey : DEFAULT_SETTINGS.aiApiKey;
		safe.aiSystemPromptTemplate = typeof raw.aiSystemPromptTemplate === 'string' && raw.aiSystemPromptTemplate.trim() ? raw.aiSystemPromptTemplate : DEFAULT_SETTINGS.aiSystemPromptTemplate;
		safe.aiUserPromptTemplate = typeof raw.aiUserPromptTemplate === 'string' && raw.aiUserPromptTemplate.trim() ? raw.aiUserPromptTemplate : DEFAULT_SETTINGS.aiUserPromptTemplate;
		safe.aiSkillDefinitionsJson = typeof raw.aiSkillDefinitionsJson === 'string' && raw.aiSkillDefinitionsJson.trim() ? raw.aiSkillDefinitionsJson : DEFAULT_SETTINGS.aiSkillDefinitionsJson;

		safe.enableTaskPullToDiary = Boolean(raw.enableTaskPullToDiary);
		safe.taskPullMode = ['manual', 'auto'].includes(raw.taskPullMode) ? raw.taskPullMode : DEFAULT_SETTINGS.taskPullMode;
		safe.pullTaskCategoryId = sanitizeNumber(raw.pullTaskCategoryId, DEFAULT_SETTINGS.pullTaskCategoryId);
		safe.pullSectionTitle = typeof raw.pullSectionTitle === 'string' && raw.pullSectionTitle.trim() ? raw.pullSectionTitle : DEFAULT_SETTINGS.pullSectionTitle;

		if (raw.diarySyncedMap && typeof raw.diarySyncedMap === 'object' && !Array.isArray(raw.diarySyncedMap)) {
			safe.diarySyncedMap = raw.diarySyncedMap;
		} else {
			safe.diarySyncedMap = {};
		}

		safe.syncRetentionDays = sanitizeNumber(raw.syncRetentionDays, DEFAULT_SETTINGS.syncRetentionDays);
		safe.timeoutMs = sanitizeNumber(raw.timeoutMs, DEFAULT_SETTINGS.timeoutMs);
		safe.settingsVersion = SETTINGS_VERSION;
		return safe;
	}

	_cleanupSyncedMap() {
		const map = this.settings.diarySyncedMap;
		if (!map || typeof map !== 'object') return;

		const retentionDays = Number(this.settings.syncRetentionDays) || 7;
		const cutoff = new Date();
		cutoff.setDate(cutoff.getDate() - retentionDays);
		cutoff.setHours(0, 0, 0, 0);

		for (const filePath of Object.keys(map)) {
			const basename = filePath.replace(/^.*[\\/]/, '').replace(/\.[^.]*$/, '');
			const match = basename.match(/^(\d{4})-(\d{2})-(\d{2})$/);
			if (!match) continue;

			const fileDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
			if (fileDate < cutoff) {
				delete map[filePath];
			}
		}
	}

	// ── Keytar ──

	async initKeytar() {
		this.keytar = null;
		this.keytarReady = false;

		if (!Platform.isDesktopApp || !this.settings.useSystemKeychain) return;

		try {
			this.keytar = require('keytar');
			this.keytarReady = Boolean(this.keytar);
		} catch (err) {
			console.warn('[lifeup-todo-plugin] keytar 不可用，将回退到 data.json:', err);
			this.keytar = null;
			this.keytarReady = false;
		}
	}

	async getAiApiKey() {
		if (this.settings.useSystemKeychain && this.keytarReady) {
			try {
				const key = await this.keytar.getPassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT);
				if (key) return key;
			} catch (err) {
				console.warn('[lifeup-todo-plugin] 读取钥匙串失败，回退 data.json:', err);
			}
		}
		return String(this.settings.aiApiKey || '');
	}

	async setAiApiKey(rawValue) {
		const key = String(rawValue || '').trim();

		if (this.settings.useSystemKeychain && this.keytarReady) {
			try {
				if (key) {
					await this.keytar.setPassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT, key);
				} else {
					await this.keytar.deletePassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT);
				}
				this.settings.aiApiKey = '';
				await this.saveSettings();
				return 'keychain';
			} catch (err) {
				console.warn('[lifeup-todo-plugin] 写入钥匙串失败，回退 data.json:', err);
			}
		}

		this.settings.aiApiKey = key;
		await this.saveSettings();
		return 'data';
	}

	// ── 注册 UI ──

	_registerRibbonIcons() {
		this.addRibbonIcon('gauge', '打开 LifeUp 数据面板', async () => {
			await this.activatePanelView();
		});

		this.addRibbonIcon('list-todo', '同步当前日记待办到 LifeUp', async () => {
			await this.syncActiveDiaryFile({ notifyResult: true });
		});

		this.addRibbonIcon('download', '从 LifeUp 写入当前日记', async () => {
			await this.pullTasksToActiveDiary({ notifyResult: true });
		});
	}

	_registerEditorMenu() {
		this.registerEvent(
			this.app.workspace.on('editor-menu', (menu, editor, view) => {
				if (!(view instanceof MarkdownView)) return;

				const cursor = editor.getCursor();
				const lineText = editor.getLine(cursor.line) || '';
				const singleTodo = extractTodoFromLine(lineText);
				const selectedTodoNodes = extractTodoTreeFromText(editor.getSelection());

				if (singleTodo) {
					menu.addItem((item) => {
						item.setTitle('写入 LifeUp：当前待办').setIcon('check-circle')
							.onClick(async () => { await this.pushTodosToLifeUp([{ title: singleTodo }]); });
					});

					if (this.settings.enableAiFeature) {
						menu.addItem((item) => {
							item.setTitle('AI 分析当前待办（预览）').setIcon('sparkles')
								.onClick(async () => { await this.previewAiAnalysis(singleTodo); });
						});
					}
				}

				if (selectedTodoNodes.length > 0) {
					menu.addItem((item) => {
						item.setTitle(`写入 LifeUp：选中待办（${selectedTodoNodes.length}）`).setIcon('list-checks')
							.onClick(async () => { await this.pushTodosToLifeUp(selectedTodoNodes); });
					});
				}
			})
		);
	}

	_registerCommands() {
		this.addCommand({
			id: 'send-current-todo-to-lifeup',
			name: '把光标所在待办写入 LifeUp',
			editorCallback: async (editor) => {
				const cursor = editor.getCursor();
				const lineText = editor.getLine(cursor.line) || '';
				const todo = extractTodoFromLine(lineText);
				if (!todo) {
					new Notice('当前行不是未完成待办（格式示例：- [ ] 任务）');
					return;
				}
				await this.pushTodosToLifeUp([{ title: todo }]);
			},
		});

		this.addCommand({
			id: 'ai-analyze-current-todo-preview',
			name: 'AI 分析当前待办（预览）',
			editorCallback: async (editor) => {
				const cursor = editor.getCursor();
				const lineText = editor.getLine(cursor.line) || '';
				const todo = extractTodoFromLine(lineText);
				if (!todo) {
					new Notice('当前行不是未完成待办（格式示例：- [ ] 任务）');
					return;
				}
				await this.previewAiAnalysis(todo);
			},
		});

		this.addCommand({
			id: 'open-lifeup-data-panel',
			name: '打开 LifeUp 数据面板',
			callback: async () => { await this.activatePanelView(); },
		});

		this.addCommand({
			id: 'test-lifeup-connection',
			name: '测试 LifeUp 连接',
			callback: async () => { await this.testConnection(); },
		});

		this.addCommand({
			id: 'refresh-lifeup-dashboard-data',
			name: '刷新 LifeUp 数据面板',
			callback: async () => {
				await this.fetchDashboardData({ notifySuccess: true, notifyError: true });
				await this.refreshPanelView();
			},
		});

		this.addCommand({
			id: 'sync-diary-todos-to-lifeup',
			name: '同步当前日记待办到 LifeUp',
			checkCallback: (checking) => {
				const active = this.app.workspace.getActiveFile();
				const canRun = active instanceof TFile;
				if (!checking && canRun) {
					this.syncActiveDiaryFile({ notifyResult: true });
				}
				return canRun;
			},
		});

		this.addCommand({
			id: 'pull-lifeup-tasks-into-diary',
			name: '从 LifeUp 写入当前日记任务',
			checkCallback: (checking) => {
				const active = this.app.workspace.getActiveFile();
				const canRun = active instanceof TFile;
				if (!checking && canRun) {
					this.pullTasksToActiveDiary({ notifyResult: true });
				}
				return canRun;
			},
		});
	}

	_registerFileEvents() {
		this.registerEvent(
			this.app.vault.on('modify', (file) => { this._scheduleDiaryAutoSync(file); })
		);
		this.registerEvent(
			this.app.vault.on('create', (file) => { this._scheduleDiaryAutoSync(file); })
		);
		this.registerEvent(
			this.app.vault.on('rename', (file, oldPath) => {
				if (!(file instanceof TFile)) return;
				if (this.settings.diarySyncedMap && this.settings.diarySyncedMap[oldPath]) {
					this.settings.diarySyncedMap[file.path] = this.settings.diarySyncedMap[oldPath];
					delete this.settings.diarySyncedMap[oldPath];
					this.saveSettings();
				}
				this._scheduleDiaryAutoSync(file);
			})
		);
		this.registerEvent(
			this.app.workspace.on('file-open', (file) => { this._scheduleTaskPullToDiary(file); })
		);
	}

	// ── 面板 ──

	async activatePanelView() {
		const workspace = this.app.workspace;
		let leaf = workspace.getLeavesOfType(VIEW_TYPE_LIFEUP_PANEL)[0];
		if (!leaf) {
			leaf = workspace.getRightLeaf(false);
			await leaf.setViewState({ type: VIEW_TYPE_LIFEUP_PANEL, active: true });
		}
		await workspace.revealLeaf(leaf);
		await this.refreshPanelView();
	}

	async refreshPanelView() {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_LIFEUP_PANEL);
		for (const leaf of leaves) {
			const view = leaf.view;
			if (view && typeof view.refresh === 'function') {
				await view.refresh();
			}
		}
	}

	async fetchDashboardData(options = {}) {
		return await fetchDashboardData(this, options);
	}

	async testConnection() {
		try {
			await this.api.querySimple('coin');
			this.dashboardState.connected = true;
			this.dashboardState.lastError = '';
			new Notice('LifeUp 连接成功');
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			this.dashboardState.connected = false;
			this.dashboardState.lastError = message;
			notifyError('LifeUp 连接失败：', err);
		}
		await this.refreshPanelView();
	}

	// ── 任务推送（合并了原来的 pushTodosToLifeUp 和 pushTodoNodesToLifeUp）──

	async pushTodosToLifeUp(todoNodes) {
		if (!todoNodes || todoNodes.length === 0) {
			new Notice('没有可写入的待办');
			return;
		}

		let success = 0, failed = 0, cancelled = 0;

		for (const node of todoNodes) {
			const title = typeof node === 'string' ? node : node.title;
			try {
				const modalResult = await this._promptTaskWriteOptions(title, {});
				if (!modalResult || !modalResult.confirmed) {
					cancelled += 1;
					continue;
				}

				const hasChildren = node.children && node.children.length > 0;
				if (hasChildren) {
					await createLifeUpTaskWithSubtasks(this.api, this.settings, node, modalResult.options || {});
				} else {
					await createLifeUpTaskAdvanced(this.api, this.settings, title, modalResult.options || {});
				}
				success += 1;
			} catch (err) {
				failed += 1;
				console.error('[lifeup-todo-plugin] 创建任务失败:', title, err);
			}
		}

		if (failed === 0 && cancelled === 0) {
			new Notice(`已写入 LifeUp：${success} 条待办`);
		} else {
			new Notice(`写入完成：成功 ${success}，取消 ${cancelled}，失败 ${failed}`);
		}
	}

	async _promptTaskWriteOptions(todoTitle, initialOptions = {}) {
		return await new Promise((resolve) => {
			new TaskWriteOptionsModal(this.app, this, todoTitle, initialOptions, (payload) => resolve(payload)).open();
		});
	}

	// ── AI ──

	async previewAiAnalysis(todoTitle) {
		if (!this.settings.enableAiFeature) {
			new Notice('请先在设置中启用实验性 AI 功能');
			return;
		}

		try {
			new Notice('AI 分析中...');
			const analysis = await analyzeTodoWithAi(this.settings, () => this.getAiApiKey(), todoTitle);
			new AiAnalysisPreviewModal(this.app, this, todoTitle, analysis).open();
		} catch (err) {
			notifyError('AI 分析失败：', err);
		}
	}

	// ── 日记同步 ──

	async syncActiveDiaryFile(options = {}) {
		const active = this.app.workspace.getActiveFile();
		if (!(active instanceof TFile)) {
			if (options.notifyResult) new Notice('当前没有可同步的文件');
			return { success: 0, failed: 0, skipped: 0 };
		}
		return await syncDiaryFileTodos(this, active, options);
	}

	async pullTasksToActiveDiary(options = {}) {
		const active = this.app.workspace.getActiveFile();
		if (!(active instanceof TFile)) {
			if (options.notifyResult) new Notice('当前没有可写入的日记文件');
			return false;
		}
		return await pullTasksToDiaryFile(this, active, options);
	}

	_scheduleDiaryAutoSync(file) {
		if (this.settings.diarySyncMode !== 'auto') return;
		if (!(file instanceof TFile)) return;
		if (!isDiaryFileMatch(file, this.settings)) return;

		const prev = this.autoSyncTimers.get(file.path);
		if (prev) window.clearTimeout(prev);

		const timerId = window.setTimeout(async () => {
			this.autoSyncTimers.delete(file.path);
			await syncDiaryFileTodos(this, file, { notifyResult: false });
		}, 1200);

		this.autoSyncTimers.set(file.path, timerId);
	}

	_scheduleTaskPullToDiary(file) {
		if (!this.settings.enableTaskPullToDiary) return;
		if (this.settings.taskPullMode !== 'auto') return;
		if (!(file instanceof TFile)) return;
		if (!isDiaryFileMatch(file, this.settings)) return;

		const prev = this.taskPullTimers.get(file.path);
		if (prev) window.clearTimeout(prev);

		const timerId = window.setTimeout(async () => {
			this.taskPullTimers.delete(file.path);
			try {
				await pullTasksToDiaryFile(this, file, { notifyResult: false });
			} catch (err) {
				console.error('[lifeup-todo-plugin] 自动写入日记失败:', err);
			}
		}, 500);

		this.taskPullTimers.set(file.path, timerId);
	}
}

module.exports = LifeUpTodoPlugin;
