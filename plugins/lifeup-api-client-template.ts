import type { App } from 'obsidian';
import type { LifeUpPluginWithApi, LifeUpPublicApi } from './public-api';

const LIFEUP_PLUGIN_ID = 'lifeup-todo-sync';

export function getLifeUpApi(app: App): LifeUpPublicApi | null {
	const internalApp = app as unknown as { plugins?: { getPlugin?: (id: string) => unknown } };
	const plugin = internalApp.plugins?.getPlugin?.(LIFEUP_PLUGIN_ID) as LifeUpPluginWithApi | undefined;
	if (!plugin || typeof plugin.getApi !== 'function') {
		return null;
	}
	return plugin.getApi();
}

export async function exampleCallCreateTask(app: App): Promise<boolean> {
	const api = getLifeUpApi(app);
	if (!api) {
		return false;
	}

	await api.createTask('示例任务（来自其他插件）', {
		importance: 3,
		difficulty: 2,
	});
	return true;
}

export async function exampleCallSyncDiary(app: App): Promise<boolean> {
	const api = getLifeUpApi(app);
	if (!api) {
		return false;
	}

	await api.syncActiveDiary({ notifyResult: false });
	return true;
}
