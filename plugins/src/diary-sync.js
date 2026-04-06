import { TFile, Notice } from 'obsidian';
import { LIFEUP_TASKS_BLOCK_START, LIFEUP_TASKS_BLOCK_END } from './constants';
import { readNumberField } from './lifeup-api';
import {
	extractTodoTreeFromText,
	buildTodoNodeSignature,
	flattenSubtaskNodes,
	extractFeelingBlocksFromText,
} from './todo-parser';

// ── 任务创建 ──

export function parseDeadlineTextToTimestamp(deadlineText) {
	const raw = String(deadlineText || '').trim();
	if (!raw) return null;

	if (/^\d{12,14}$/.test(raw)) {
		const ts = Number(raw);
		return Number.isFinite(ts) ? ts : null;
	}

	const zhMatch = raw.match(/^(今天|明天)\s*(\d{1,2}):(\d{2})$/);
	if (zhMatch) {
		const base = new Date();
		if (zhMatch[1] === '明天') base.setDate(base.getDate() + 1);
		const h = Number(zhMatch[2]);
		const m = Number(zhMatch[3]);
		if (Number.isFinite(h) && Number.isFinite(m) && h >= 0 && h <= 23 && m >= 0 && m <= 59) {
			base.setHours(h, m, 0, 0);
			return base.getTime();
		}
	}

	const parsed = new Date(raw);
	if (!Number.isNaN(parsed.getTime())) {
		return parsed.getTime();
	}

	return null;
}

export async function createLifeUpTaskAdvanced(api, settings, title, options = {}) {
	const coin = Number(options.coin) || 0;
	const category = Number(settings.taskCategoryId) || 0;
	const params = new URLSearchParams();
	params.append('todo', String(title || '').trim());
	params.append('category', String(category));
	params.append('coin', String(coin));

	const importance = Number(options.importance);
	if (Number.isFinite(importance) && importance >= 1 && importance <= 4) {
		params.append('importance', String(Math.round(importance)));
	}

	const difficulty = Number(options.difficulty);
	if (Number.isFinite(difficulty) && difficulty >= 1 && difficulty <= 4) {
		params.append('difficulty', String(Math.round(difficulty)));
	}

	const skillId = Number(options.skill_id);
	if (Number.isFinite(skillId) && skillId > 0) {
		params.append('skills', String(Math.round(skillId)));
	}

	const deadlineTs = parseDeadlineTextToTimestamp(options.deadline_text);
	if (deadlineTs) {
		params.append('deadline', String(deadlineTs));
	}

	const noteParts = [];
	if (options.reason) {
		noteParts.push(`AI说明: ${String(options.reason).trim()}`);
	}
	const urgency = Number(options.urgency);
	if (Number.isFinite(urgency) && urgency >= 1 && urgency <= 4) {
		noteParts.push(`AI紧急度: ${Math.round(urgency)}`);
	}
	if (noteParts.length > 0) {
		params.append('notes', noteParts.join('\n'));
	}

	// URLSearchParams encodes spaces as '+', but LifeUp add_task expects '%20'.
	const queryString = params.toString().replace(/\+/g, '%20');
	const apiUrl = `lifeup://api/add_task?${queryString}`;
	return await api.callLifeUpApi(apiUrl);
}

export async function createLifeUpSubtask(api, mainTaskId, title) {
	const safeTitle = encodeURIComponent(title);
	return await api.callLifeUpApi(`lifeup://api/subtask?main_id=${mainTaskId}&todo=${safeTitle}`);
}

export async function completeLifeUpSubtask(api, mainTaskId, subtaskId) {
	return await api.callLifeUpApi(
		`lifeup://api/subtask_operation?main_id=${mainTaskId}&edit_id=${subtaskId}&operation=complete`
	);
}

export async function createLifeUpTaskWithSubtasks(api, settings, node, mainTaskOptions = {}) {
	const createdTask = await createLifeUpTaskAdvanced(api, settings, node.title, mainTaskOptions);
	const taskId = readNumberField(createdTask, ['task_id', '_ID', 'id']);

	if (!Array.isArray(node.children) || node.children.length === 0) {
		return { taskId };
	}

	if (!taskId) {
		throw new Error('主任务创建成功，但返回中缺少 task_id，无法创建子任务');
	}

	const flattenedChildren = flattenSubtaskNodes(node.children);

	for (const child of flattenedChildren) {
		const subtaskRes = await createLifeUpSubtask(api, taskId, child.title);
		if (child.checked) {
			const subtaskId = readNumberField(subtaskRes, ['subtask_id', 'edit_id', 'id']);
			if (subtaskId) {
				await completeLifeUpSubtask(api, taskId, subtaskId);
			}
		}
	}

	return { taskId };
}

export async function createLifeUpFeeling(api, content, relatedTaskId = null) {
	const safeContent = encodeURIComponent(String(content || '').trim());
	if (!safeContent) return null;

	let apiUrl = `lifeup://api/feeling?content=${safeContent}`;
	if (relatedTaskId != null) {
		apiUrl += `&relate_type=0&relate_id=${Number(relatedTaskId)}`;
	}
	return await api.callLifeUpApi(apiUrl);
}

async function resolveTaskIdByTitle(api, taskTitle) {
	if (!taskTitle) return null;
	try {
		const taskRaw = await api.querySimple('task', { task_name: taskTitle, withSubTasks: true });
		return readNumberField(taskRaw, ['_ID', 'task_id', 'id']);
	} catch (_) {
		return null;
	}
}

// ── 日记匹配 ──

function normalizeFolderPath(folderPath) {
	return (folderPath || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
}

function getDiaryTitleRegex(settings) {
	const rawPattern = (settings.diaryTitlePattern || '').trim();
	if (!rawPattern) return null;
	try {
		return new RegExp(rawPattern);
	} catch (_) {
		return null;
	}
}

export function getLocalDateTitle() {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function getDiaryFileMismatchReason(file, settings) {
	if (!(file instanceof TFile)) return '当前不是文件';
	if (file.extension !== 'md') return '当前文件不是 Markdown';

	const folder = normalizeFolderPath(settings.diaryFolder);
	if (!folder) return '未配置"日记文件夹"';

	const filePath = (file.path || '').replace(/\\/g, '/');
	const inFolder = filePath === folder || filePath.startsWith(`${folder}/`);
	if (!inFolder) return `文件不在日记文件夹下（当前：${filePath}，配置：${folder}）`;

	const titleRegex = getDiaryTitleRegex(settings);
	if (!titleRegex) return '日记标题正则无效';
	if (!titleRegex.test(file.basename)) return `文件名不匹配标题正则（当前：${file.basename}）`;

	if (settings.onlySyncTodayDiary) {
		const todayTitle = getLocalDateTitle();
		if (file.basename !== todayTitle) {
			return `已启用"仅同步本地今天"，当前文件名应为 ${todayTitle}`;
		}
	}

	return null;
}

export function isDiaryFileMatch(file, settings) {
	return getDiaryFileMismatchReason(file, settings) === null;
}

// ── LifeUp 任务拉取 → 日记 ──

function normalizeTaskListPayload(payload) {
	if (Array.isArray(payload)) return payload;
	if (payload && typeof payload === 'object') {
		if (Array.isArray(payload.tasks)) return payload.tasks;
		if (Array.isArray(payload.data)) return payload.data;
	}
	return [];
}

function parseSubTasksValue(subTasksValue) {
	if (Array.isArray(subTasksValue)) return subTasksValue;
	if (typeof subTasksValue === 'string' && subTasksValue.trim()) {
		try {
			const parsed = JSON.parse(subTasksValue);
			return Array.isArray(parsed) ? parsed : [];
		} catch (_) {
			return [];
		}
	}
	return [];
}

export function renderLifeUpTasksMarkdown(tasks, categoryId, sectionTitle) {
	const title = (sectionTitle || '').trim() || '## LifeUp 待办（自动写入）';
	const lines = [];
	lines.push(LIFEUP_TASKS_BLOCK_START);
	lines.push(title);
	lines.push(`> categoryId: ${categoryId} | updated: ${new Date().toLocaleString()}`);
	lines.push('');

	if (!tasks || tasks.length === 0) {
		lines.push('- [ ] （该清单暂无任务）');
	} else {
		for (const task of tasks) {
			const taskName = String(task?.name || task?.todo || '未命名任务').trim();
			const statusNum = Number(task?.status);
			const done = Number.isFinite(statusNum) ? statusNum === 1 : false;
			lines.push(`- [${done ? 'x' : ' '}] ${taskName}`);

			const subTasks = parseSubTasksValue(task?.subTasks);
			for (const subTask of subTasks) {
				const subName = String(subTask?.todo || subTask?.name || '未命名子任务').trim();
				const subStatusNum = Number(subTask?.status);
				const subDone = Number.isFinite(subStatusNum) ? subStatusNum === 1 : false;
				lines.push(`  - [${subDone ? 'x' : ' '}] ${subName}`);
			}
		}
	}

	lines.push('');
	lines.push(LIFEUP_TASKS_BLOCK_END);
	return lines.join('\n');
}

export function replaceManagedLifeUpTasksBlock(sourceText, newBlock) {
	const text = String(sourceText || '');
	const blockRegex = new RegExp(`${LIFEUP_TASKS_BLOCK_START}[\\s\\S]*?${LIFEUP_TASKS_BLOCK_END}`);
	if (blockRegex.test(text)) {
		return text.replace(blockRegex, newBlock);
	}

	const trimmed = text.replace(/\s+$/, '');
	if (!trimmed) return `${newBlock}\n`;
	return `${trimmed}\n\n${newBlock}\n`;
}

export function stripManagedLifeUpTasksBlock(sourceText) {
	const text = String(sourceText || '');
	const blockRegex = new RegExp(`${LIFEUP_TASKS_BLOCK_START}[\\s\\S]*?${LIFEUP_TASKS_BLOCK_END}`, 'g');
	return text.replace(blockRegex, '').trim();
}

// ── 日记同步核心 ──

export async function syncDiaryFileTodos(plugin, file, options = {}) {
	const { notifyResult = false } = options;
	const { settings, api, app } = plugin;

	const mismatchReason = getDiaryFileMismatchReason(file, settings);
	if (mismatchReason) {
		if (notifyResult) new Notice(`未执行日记同步：${mismatchReason}`);
		return { success: 0, failed: 0, skipped: 0 };
	}

	const content = await app.vault.cachedRead(file);
	const syncContent = stripManagedLifeUpTasksBlock(content);
	const currentTodoNodes = extractTodoTreeFromText(syncContent);
	if (currentTodoNodes.length === 0) {
		return { success: 0, failed: 0, skipped: 0 };
	}

	const syncedMap = settings.diarySyncedMap || {};
	const syncedList = Array.isArray(syncedMap[file.path]) ? syncedMap[file.path] : [];
	const syncedSet = new Set(syncedList);
	const taskIdMap = new Map();

	let success = 0, failed = 0, skipped = 0;
	let feelingSuccess = 0, feelingFailed = 0, feelingSkipped = 0;

	for (const node of currentTodoNodes) {
		const signature = buildTodoNodeSignature(node);
		if (syncedSet.has(signature) || syncedSet.has(node.title)) {
			skipped += 1;
			continue;
		}

		try {
			const created = await createLifeUpTaskWithSubtasks(api, settings, node);
			const createdTaskId = readNumberField(created, ['taskId']);
			if (createdTaskId) taskIdMap.set(node.title, createdTaskId);
			syncedSet.add(signature);
			syncedSet.add(node.title);
			success += 1;
		} catch (err) {
			failed += 1;
			console.error('[lifeup-todo-plugin] 自动同步失败:', node.title, err);
		}
	}

	if (settings.enableFeelingSync) {
		const feelingBlocks = extractFeelingBlocksFromText(syncContent, settings);
		for (const block of feelingBlocks) {
			const relatedTitle = block.relatedRootTitle || '';
			const feelingSignature = `feeling:${relatedTitle}:${block.content}`;
			if (syncedSet.has(feelingSignature)) {
				feelingSkipped += 1;
				continue;
			}

			let relatedTaskId = null;
			if (relatedTitle) {
				relatedTaskId = taskIdMap.get(relatedTitle) || null;
				if (!relatedTaskId) {
					relatedTaskId = await resolveTaskIdByTitle(api, relatedTitle);
					if (relatedTaskId) taskIdMap.set(relatedTitle, relatedTaskId);
				}
			}

			try {
				await createLifeUpFeeling(api, block.content, relatedTaskId);
				syncedSet.add(feelingSignature);
				feelingSuccess += 1;
			} catch (err) {
				feelingFailed += 1;
				console.error('[lifeup-todo-plugin] 感想同步失败:', block.content, err);
			}
		}
	}

	syncedMap[file.path] = Array.from(syncedSet);
	settings.diarySyncedMap = syncedMap;
	await plugin.saveSettings();

	if (notifyResult) {
		if (settings.enableFeelingSync) {
			new Notice(`日记同步完成：任务 新增 ${success}/跳过 ${skipped}/失败 ${failed}；感想 新增 ${feelingSuccess}/跳过 ${feelingSkipped}/失败 ${feelingFailed}`);
		} else {
			new Notice(`日记同步完成：新增 ${success}，跳过 ${skipped}，失败 ${failed}`);
		}
	}

	return { success, failed, skipped, feelingSuccess, feelingFailed, feelingSkipped };
}

export async function pullTasksToDiaryFile(plugin, file, options = {}) {
	const { notifyResult = false } = options;
	const { settings, api, app } = plugin;

	const mismatchReason = getDiaryFileMismatchReason(file, settings);
	if (mismatchReason) {
		if (notifyResult) new Notice(`未写入日记：${mismatchReason}`);
		return false;
	}

	const categoryId = Number(settings.pullTaskCategoryId);
	if (!Number.isFinite(categoryId) || categoryId < 0) {
		if (notifyResult) new Notice('未写入日记：请先设置"拉取任务清单 ID"');
		return false;
	}

	const payload = await api.callLifeUpCloud(`/tasks/${categoryId}`);
	const tasks = normalizeTaskListPayload(payload);
	const block = renderLifeUpTasksMarkdown(tasks, categoryId, settings.pullSectionTitle);
	const currentText = await app.vault.cachedRead(file);
	const nextText = replaceManagedLifeUpTasksBlock(currentText, block);

	if (nextText !== currentText) {
		await app.vault.modify(file, nextText);
	}

	if (notifyResult) {
		new Notice(`已写入日记：${tasks.length} 条 LifeUp 任务`);
	}
	return true;
}
