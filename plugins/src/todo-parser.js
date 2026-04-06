import { LIFEUP_TASKS_BLOCK_START, LIFEUP_TASKS_BLOCK_END } from './constants';

export function parseTodoLine(lineText) {
	const match = String(lineText || '').match(/^(\s*)[-*+]\s*\[( |x|X)\]\s+(.+?)\s*$/);
	if (!match) {
		return null;
	}

	const indentRaw = (match[1] || '').replace(/\t/g, '    ');
	return {
		indent: indentRaw.length,
		checked: String(match[2]).toLowerCase() === 'x',
		title: String(match[3] || '').trim(),
	};
}

export function extractTodoFromLine(lineText) {
	const parsed = parseTodoLine(lineText);
	if (!parsed || parsed.checked) {
		return null;
	}
	return parsed.title;
}

export function extractTodoTreeFromText(text) {
	if (!text || !String(text).trim()) {
		return [];
	}

	const lines = String(text).split(/\r?\n/);
	const roots = [];
	const stack = [];

	for (const line of lines) {
		const parsed = parseTodoLine(line);
		if (!parsed) {
			continue;
		}

		while (stack.length > 0 && stack[stack.length - 1].indent >= parsed.indent) {
			stack.pop();
		}

		const node = {
			title: parsed.title,
			checked: parsed.checked,
			children: [],
		};

		if (stack.length === 0) {
			if (parsed.checked) {
				continue;
			}
			roots.push(node);
			stack.push({ indent: parsed.indent, node });
			continue;
		}

		const parent = stack[stack.length - 1].node;
		parent.children.push(node);
		stack.push({ indent: parsed.indent, node });
	}

	return roots;
}

export function buildTodoNodeSignature(node) {
	if (!node) {
		return '';
	}
	const title = String(node.title || '').trim();
	const state = node.checked ? '1' : '0';
	const children = Array.isArray(node.children)
		? node.children.map((child) => buildTodoNodeSignature(child)).join('|')
		: '';
	return `${title}#${state}[${children}]`;
}

export function flattenSubtaskNodes(children, ancestors = []) {
	if (!Array.isArray(children) || children.length === 0) {
		return [];
	}

	const rows = [];
	for (const child of children) {
		const currentPath = [...ancestors, child.title];
		const displayTitle = currentPath.join(' > ');
		rows.push({
			title: displayTitle,
			checked: Boolean(child.checked),
		});

		if (Array.isArray(child.children) && child.children.length > 0) {
			rows.push(...flattenSubtaskNodes(child.children, currentPath));
		}
	}

	return rows;
}

// ── 感想提取 ──

export function extractFeelingBlocksFromText(text, settings) {
	const feelingPrefix = getFeelingPrefix(settings);
	const lines = String(text || '').split(/\r?\n/);
	const blocks = [];

	let recentRootTitle = null;
	let canBindToRecentRoot = false;
	let inManagedBlock = false;

	for (let i = 0; i < lines.length; i += 1) {
		const line = lines[i];
		const trimmed = line.trim();

		if (trimmed === LIFEUP_TASKS_BLOCK_START) {
			inManagedBlock = true;
			continue;
		}
		if (trimmed === LIFEUP_TASKS_BLOCK_END) {
			inManagedBlock = false;
			continue;
		}
		if (inManagedBlock) {
			continue;
		}

		const todo = parseTodoLine(line);
		if (todo) {
			if (todo.indent === 0) {
				recentRootTitle = todo.title;
			}
			canBindToRecentRoot = Boolean(recentRootTitle);
			continue;
		}

		if (!trimmed) {
			canBindToRecentRoot = false;
			continue;
		}

		if (lineHasFeelingPrefix(line, feelingPrefix)) {
			const parts = [];
			let j = i;
			let bindByAdjacency = false;

			if (settings.feelingCaptureMode === 'prefix-until-blank') {
				while (j < lines.length) {
					const currentLine = lines[j];
					const currentTrimmed = currentLine.trim();

					if (!currentTrimmed) break;
					if (currentTrimmed === LIFEUP_TASKS_BLOCK_START || currentTrimmed === LIFEUP_TASKS_BLOCK_END) break;
					if (j !== i && parseTodoLine(currentLine)) break;

					if (lineHasFeelingPrefix(currentLine, feelingPrefix)) {
						const content = extractFeelingContent(currentLine, feelingPrefix);
						if (content) parts.push(content);
					} else {
						parts.push(currentLine.trim());
					}
					j += 1;
				}
			} else {
				while (j < lines.length && lineHasFeelingPrefix(lines[j], feelingPrefix)) {
					const content = extractFeelingContent(lines[j], feelingPrefix);
					if (content) parts.push(content);
					j += 1;
				}
			}

			if (parts.length > 0) {
				const content = parts.join('\n');
				bindByAdjacency = canBindToRecentRoot && Boolean(recentRootTitle);
				const relatedRootTitle = bindByAdjacency ? recentRootTitle : null;
				blocks.push({
					content,
					relatedRootTitle,
					strictOnly: Boolean(settings.strictFeelingBinding),
				});
			}

			i = j - 1;
			if (!settings.strictFeelingBinding) {
				canBindToRecentRoot = bindByAdjacency;
			} else {
				canBindToRecentRoot = false;
			}
			continue;
		}

		canBindToRecentRoot = false;
	}

	return blocks;
}

function getFeelingPrefix(settings) {
	const raw = String(settings.feelingPrefix || '').trim();
	return raw || '>';
}

function lineHasFeelingPrefix(lineText, prefix) {
	const line = String(lineText || '').trimStart();
	return line.startsWith(prefix);
}

function extractFeelingContent(lineText, prefix) {
	const line = String(lineText || '').trimStart();
	if (!line.startsWith(prefix)) {
		return null;
	}
	return line.slice(prefix.length).trim();
}
