import { requestUrl } from 'obsidian';
import {
	DEFAULT_AI_SYSTEM_PROMPT,
	DEFAULT_AI_USER_PROMPT,
	DEFAULT_AI_SKILLS,
} from './constants';

export function getAiSkillDefinitions(settings) {
	const raw = String(settings.aiSkillDefinitionsJson || '').trim();
	if (!raw) {
		return DEFAULT_AI_SKILLS;
	}

	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) {
			return DEFAULT_AI_SKILLS;
		}

		const rows = [];
		const idSet = new Set();
		for (const item of parsed) {
			const id = Number(item?.id);
			if (!Number.isFinite(id)) continue;
			const safeId = Math.round(id);
			if (safeId <= 0 || idSet.has(safeId)) continue;
			idSet.add(safeId);
			rows.push({
				id: safeId,
				description: String(item?.description || item?.name || '').trim(),
			});
		}

		return rows.length > 0 ? rows : DEFAULT_AI_SKILLS;
	} catch (_) {
		return DEFAULT_AI_SKILLS;
	}
}

export function buildAiSkillGuideText(settings) {
	const skills = getAiSkillDefinitions(settings);
	const ids = skills.map((s) => s.id);
	const detailLines = skills.map((s) => `- ${s.id}: ${s.description || '未命名技能'}`);
	return [
		`skill_id 可选数量：${skills.length}`,
		`skill_id 可选 ID：${ids.join(', ')}`,
		'技能说明：',
		...detailLines,
		'请只在上述 ID 中选择 skill_id。',
	].join('\n');
}

export function buildAiSystemPrompt(settings) {
	const value = String(settings.aiSystemPromptTemplate || '').trim() || DEFAULT_AI_SYSTEM_PROMPT;
	const skillGuide = buildAiSkillGuideText(settings);
	if (value.includes('{{skillGuide}}')) {
		return value.replace(/\{\{\s*skillGuide\s*\}\}/g, skillGuide);
	}
	return `${value}\n${skillGuide}`;
}

export function buildAiUserPrompt(settings, todoTitle) {
	const template = String(settings.aiUserPromptTemplate || '').trim() || DEFAULT_AI_USER_PROMPT;
	const skillGuide = buildAiSkillGuideText(settings);
	let prompt = template
		.replace(/\{\{\s*todoTitle\s*\}\}/g, String(todoTitle || '').trim())
		.replace(/\{\{\s*skillGuide\s*\}\}/g, skillGuide);

	if (!template.includes('{{skillGuide}}')) {
		prompt = `${prompt}\n${skillGuide}`;
	}
	return prompt;
}

export function parseJsonFromAiText(text) {
	const raw = String(text || '').trim();
	if (!raw) {
		throw new Error('AI 返回为空');
	}

	try {
		return JSON.parse(raw);
	} catch (_) {
		const fenced = raw.match(/```json\s*([\s\S]*?)```/i) || raw.match(/```\s*([\s\S]*?)```/i);
		if (fenced && fenced[1]) {
			return JSON.parse(fenced[1].trim());
		}
	}

	throw new Error('AI 返回不是有效 JSON');
}

export function normalizeAiAnalysis(result, settings) {
	const safeNum = (v, min, max, fallback) => {
		const n = Number(v);
		if (!Number.isFinite(n) || n < min || n > max) return fallback;
		return Math.round(n);
	};

	const skills = getAiSkillDefinitions(settings);
	const allowedSkillIds = new Set(skills.map((s) => s.id));
	const fallbackSkillId = skills[0]?.id || 1;
	const rawSkillId = Number(result?.skill_id);
	const normalizedSkillId = Number.isFinite(rawSkillId) && allowedSkillIds.has(Math.round(rawSkillId))
		? Math.round(rawSkillId)
		: fallbackSkillId;

	return {
		importance: safeNum(result?.importance, 1, 4, 2),
		difficulty: safeNum(result?.difficulty, 1, 4, 2),
		urgency: safeNum(result?.urgency, 1, 4, 2),
		skill_id: normalizedSkillId,
		deadline_text: String(result?.deadline_text || ''),
		reason: String(result?.reason || ''),
	};
}

export async function callAiChat(settings, getApiKey) {
	return async (messages) => {
		const apiKey = await getApiKey();
		if (!apiKey) {
			throw new Error('未配置 AI API Key');
		}

		const apiUrl = String(settings.aiApiBaseUrl || '').trim();
		if (!apiUrl) {
			throw new Error('未配置 AI API 地址');
		}

		const model = String(settings.aiModel || '').trim() || 'gpt-4o-mini';
		const res = await requestUrl({
			url: apiUrl,
			method: 'POST',
			throw: false,
			headers: {
				Authorization: `Bearer ${apiKey}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ model, messages, temperature: 0.3 }),
			timeout: Number(settings.timeoutMs) || 10000,
		});

		if (res.status < 200 || res.status >= 300) {
			throw new Error(`AI HTTP ${res.status}`);
		}

		const data = res.json || (res.text ? JSON.parse(res.text) : {});
		const content = data?.choices?.[0]?.message?.content;
		if (!content) {
			throw new Error('AI 响应无内容');
		}

		return String(content);
	};
}

export async function analyzeTodoWithAi(settings, getApiKey, todoTitle) {
	const systemPrompt = buildAiSystemPrompt(settings);
	const userPrompt = buildAiUserPrompt(settings, todoTitle);
	const chat = await callAiChat(settings, getApiKey);
	const content = await chat([
		{ role: 'system', content: systemPrompt },
		{ role: 'user', content: userPrompt },
	]);
	const parsed = parseJsonFromAiText(content);
	return normalizeAiAnalysis(parsed, settings);
}
