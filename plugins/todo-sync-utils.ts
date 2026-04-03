export interface TodoSignatureNode {
	title?: string | null;
	checked?: boolean;
	children?: TodoSignatureNode[] | null;
}

export const LIFEUP_GID_MARKER_REGEX = /\s*<!--\s*LIFEUP_GID:(\d+)\s*-->\s*$/i;

export function buildTodoNodeSignature(node: TodoSignatureNode | null | undefined): string {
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

export function buildTaskGidKey(gid: unknown): string | null {
	const n = Number(gid);
	if (!Number.isFinite(n) || n <= 0) {
		return null;
	}
	return `gid:${Math.round(n)}`;
}

export function extractLifeUpGidFromLine(lineText: string): number | null {
	const match = String(lineText || '').match(LIFEUP_GID_MARKER_REGEX);
	if (!match) {
		return null;
	}
	const gid = Number(match[1]);
	if (!Number.isFinite(gid) || gid <= 0) {
		return null;
	}
	return Math.round(gid);
}

export function stripLifeUpGidMarker(lineText: string): string {
	return String(lineText || '').replace(LIFEUP_GID_MARKER_REGEX, '').trimEnd();
}

export function appendLifeUpGidMarkerToTodoLine(lineText: string, gid: unknown): string {
	const n = Number(gid);
	if (!Number.isFinite(n) || n <= 0) {
		return String(lineText || '');
	}
	const cleaned = stripLifeUpGidMarker(lineText);
	return `${cleaned} <!-- LIFEUP_GID:${Math.round(n)} -->`;
}
