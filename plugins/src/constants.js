export const VIEW_TYPE_LIFEUP_PANEL = 'lifeup-data-panel-view';
export const LIFEUP_TASKS_BLOCK_START = '<!-- LIFEUP_TASKS_START -->';
export const LIFEUP_TASKS_BLOCK_END = '<!-- LIFEUP_TASKS_END -->';
export const SETTINGS_VERSION = 4;
export const AI_KEYCHAIN_SERVICE = 'lifeup-todo-sync-plugin';
export const AI_KEYCHAIN_ACCOUNT = 'ai-api-key';

export const DEFAULT_AI_SYSTEM_PROMPT = [
	'你是任务分析助手。请根据用户给出的待办标题，输出 JSON。',
	'必须只返回 JSON，不要返回多余文本。',
	'字段：importance(1-4), difficulty(1-4), urgency(1-4), skill_id(1-6), deadline_text(字符串), reason(简短说明)。',
	'若无法判断 deadline_text，可给空字符串。',
].join('\n');

export const DEFAULT_AI_USER_PROMPT = '待办标题：{{todoTitle}}\n请给出结构化评估。';

export const DEFAULT_AI_SKILLS = [
	{ id: 1, description: '体能/健康' },
	{ id: 2, description: '学习/认知' },
	{ id: 3, description: '工作/产出' },
	{ id: 4, description: '关系/社交' },
	{ id: 5, description: '生活/家务' },
	{ id: 6, description: '长期目标/成长' },
];

export const DEFAULT_AI_SKILLS_JSON = JSON.stringify(DEFAULT_AI_SKILLS, null, 2);

export const DEFAULT_SETTINGS = {
	baseUrl: 'http://localhost:8080',
	taskCategoryId: 0,
	goldItemIds: '',
	enableSkillQuery: false,
	diarySyncMode: 'manual',
	enableDiaryAutoSync: false,
	diaryFolder: '',
	diaryTitlePattern: '^\\d{4}-\\d{2}-\\d{2}$',
	onlySyncTodayDiary: false,
	enableFeelingSync: false,
	feelingPrefix: '> ',
	feelingCaptureMode: 'prefix-only',
	strictFeelingBinding: true,
	enableAiFeature: false,
	useSystemKeychain: true,
	aiApiBaseUrl: 'https://api.openai.com/v1/chat/completions',
	aiModel: 'gpt-4o-mini',
	aiApiKey: '',
	aiSystemPromptTemplate: DEFAULT_AI_SYSTEM_PROMPT,
	aiUserPromptTemplate: DEFAULT_AI_USER_PROMPT,
	aiSkillDefinitionsJson: DEFAULT_AI_SKILLS_JSON,
	enableTaskPullToDiary: false,
	taskPullMode: 'auto',
	pullTaskCategoryId: 0,
	pullSectionTitle: '## LifeUp 待办（自动写入）',
	diarySyncedMap: {},
	syncRetentionDays: 7,
	timeoutMs: 10000,
	settingsVersion: SETTINGS_VERSION,
};
