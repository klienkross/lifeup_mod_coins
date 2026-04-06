import { Modal, Notice } from 'obsidian';
import { notifyError } from './lifeup-api';
import { getAiSkillDefinitions } from './ai-analyzer';

export class AiAnalysisPreviewModal extends Modal {
	constructor(app, plugin, todoTitle, analysis) {
		super(app);
		this.plugin = plugin;
		this.todoTitle = todoTitle;
		this.analysis = analysis;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl('h3', { text: 'AI 分析预览' });
		contentEl.createEl('p', { text: `待办：${this.todoTitle}` });

		const list = contentEl.createEl('ul');
		list.createEl('li', { text: `重要程度（importance）：${this.analysis.importance}` });
		list.createEl('li', { text: `困难程度（difficulty）：${this.analysis.difficulty}` });
		list.createEl('li', { text: `紧急程度（urgency）：${this.analysis.urgency}` });
		list.createEl('li', { text: `建议属性 ID（skill_id）：${this.analysis.skill_id}` });
		list.createEl('li', { text: `时间建议（deadline_text）：${this.analysis.deadline_text || '-'}` });

		if (this.analysis.reason) {
			contentEl.createEl('p', { text: `说明：${this.analysis.reason}` });
		}

		const actionRow = contentEl.createDiv({ cls: 'lifeup-panel-actions' });
		const applyBtn = actionRow.createEl('button', { text: '按 AI 结果写入 LifeUp' });
		const closeBtn = actionRow.createEl('button', { text: '关闭' });

		applyBtn.addEventListener('click', async () => {
			applyBtn.disabled = true;
			try {
				const { createLifeUpTaskAdvanced } = await import('./diary-sync');
				await createLifeUpTaskAdvanced(this.plugin.api, this.plugin.settings, this.todoTitle, this.analysis);
				new Notice('已按 AI 结果写入 LifeUp');
				this.close();
			} catch (err) {
				notifyError('写入失败：', err);
				applyBtn.disabled = false;
			}
		});

		closeBtn.addEventListener('click', () => this.close());
	}
}

export class TaskWriteOptionsModal extends Modal {
	constructor(app, plugin, todoTitle, initialOptions, onSubmit) {
		super(app);
		this.plugin = plugin;
		this.todoTitle = String(todoTitle || '').trim();
		this.initialOptions = initialOptions || {};
		this.onSubmit = onSubmit;
		this.closedBySubmit = false;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl('h3', { text: '写入前编辑参数' });
		contentEl.createEl('p', { text: `待办：${this.todoTitle}` });

		const form = contentEl.createDiv({ cls: 'lifeup-prewrite-form' });

		const parseRangeValue = (raw, min, max) => {
			if (raw == null || raw === '') return null;
			const n = Number(raw);
			if (!Number.isFinite(n) || n < min || n > max) return null;
			return Math.round(n);
		};

		const createRow = (label, placeholder, value = '') => {
			const row = form.createDiv({ cls: 'lifeup-prewrite-row' });
			row.createEl('label', { text: label });
			const input = row.createEl('input', { type: 'text' });
			input.placeholder = placeholder;
			input.value = value;
			return input;
		};

		const skillIds = getAiSkillDefinitions(this.plugin.settings).map((item) => item.id);

		const coinInput = createRow('金币奖励 (coin)', '默认 0', String(this.initialOptions.coin || '0'));
		const importanceInput = createRow('importance (1-4)', '留空则不传', String(this.initialOptions.importance || ''));
		const difficultyInput = createRow('difficulty (1-4)', '留空则不传', String(this.initialOptions.difficulty || ''));
		const skillLabel = `skill_id (${skillIds.join('/')})`;
		const skillHint = `可选: ${skillIds.join(', ')}；留空则不传`;
		const skillInput = createRow(skillLabel, skillHint, String(this.initialOptions.skill_id || ''));
		const deadlineInput = createRow('deadline_text', '例如 2026-03-09 18:00 / 今天 22:00', String(this.initialOptions.deadline_text || ''));

		const tips = contentEl.createEl('small', {
			text: `提示：importance/difficulty 范围 1~4，skill_id 可选 ${skillIds.join(', ')}；留空将使用默认写入行为。`,
		});
		tips.addClass('lifeup-prewrite-tip');

		const actions = contentEl.createDiv({ cls: 'lifeup-panel-actions' });
		const submitBtn = actions.createEl('button', { text: '确认写入' });
		const cancelBtn = actions.createEl('button', { text: '取消' });

		submitBtn.addEventListener('click', () => {
			const coinParsed = Number(coinInput.value.trim());
			const coin = Number.isFinite(coinParsed) ? coinParsed : 0;
			const importance = parseRangeValue(importanceInput.value.trim(), 1, 4);
			const difficulty = parseRangeValue(difficultyInput.value.trim(), 1, 4);
			const rawSkillId = skillInput.value.trim();
			const parsedSkillId = Number(rawSkillId);
			const skillId = Number.isFinite(parsedSkillId) && skillIds.includes(Math.round(parsedSkillId))
				? Math.round(parsedSkillId)
				: null;
			const deadlineText = String(deadlineInput.value || '').trim();

			this.closedBySubmit = true;
			this.onSubmit({
				confirmed: true,
				options: { coin, importance, difficulty, skill_id: skillId, deadline_text: deadlineText },
			});
			this.close();
		});

		cancelBtn.addEventListener('click', () => {
			this.closedBySubmit = true;
			this.onSubmit({ confirmed: false, options: null });
			this.close();
		});
	}

	onClose() {
		if (!this.closedBySubmit && this.onSubmit) {
			this.onSubmit({ confirmed: false, options: null });
		}
		this.contentEl.empty();
	}
}
