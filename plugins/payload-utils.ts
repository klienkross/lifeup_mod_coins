export function readNumberField(
	source: Record<string, unknown> | null | undefined,
	keys: string[],
	fallback: number | null = null
): number | null {
	if (!source || typeof source !== 'object') {
		return fallback;
	}

	for (const key of keys) {
		const value = source[key];
		if (value == null) {
			continue;
		}
		const num = Number(value);
		if (Number.isFinite(num)) {
			return num;
		}
	}

	return fallback;
}

export function extractFirstNumber(
	source: Record<string, unknown> | null | undefined,
	keys: string[]
): number | null {
	if (!source || typeof source !== 'object') {
		return null;
	}

	for (const key of keys) {
		const value = Number(source[key]);
		if (Number.isFinite(value)) {
			return value;
		}
	}

	return null;
}

export function normalizeTaskListPayload(payload: unknown): Record<string, unknown>[] {
	if (Array.isArray(payload)) {
		return payload as Record<string, unknown>[];
	}
	if (payload && typeof payload === 'object') {
		const boxed = payload as { tasks?: unknown; data?: unknown };
		if (Array.isArray(boxed.tasks)) {
			return boxed.tasks as Record<string, unknown>[];
		}
		if (Array.isArray(boxed.data)) {
			return boxed.data as Record<string, unknown>[];
		}
	}
	return [];
}

export function parseSubTasksValue(subTasksValue: unknown): Record<string, unknown>[] {
	if (Array.isArray(subTasksValue)) {
		return subTasksValue as Record<string, unknown>[];
	}
	if (typeof subTasksValue === 'string' && subTasksValue.trim()) {
		try {
			const parsed = JSON.parse(subTasksValue);
			return Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
		} catch (_) {
			return [];
		}
	}
	return [];
}
