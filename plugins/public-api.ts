import type { SyncResult } from './sync-core';

// Optional parameters accepted when creating a LifeUp task.
export interface TaskWriteOptions {
	importance?: number | null;
	difficulty?: number | null;
	urgency?: number | null;
	skill_id?: number | null;
	deadline_text?: string;
	reason?: string;
}

// Normalized AI analysis result returned by analyzeTodo.
export interface AiAnalysis {
	importance: number;
	difficulty: number;
	urgency: number;
	skill_id: number;
	deadline_text: string;
	reason: string;
}

export interface NotifyResultOptions {
	notifyResult?: boolean;
}

export interface DashboardFetchOptions {
	notifySuccess?: boolean;
	notifyError?: boolean;
}

// Stable inter-plugin API contract exposed by this plugin.
export interface LifeUpPublicApi {
	// API major version for compatibility checks in caller plugins.
	apiVersion: 1;
	// Create one LifeUp task by title and optional write parameters.
	createTask: (title: string, options?: TaskWriteOptions) => Promise<unknown>;
	// Push current active diary todos to LifeUp.
	syncActiveDiary: (options?: NotifyResultOptions) => Promise<SyncResult>;
	// Pull tasks from LifeUp and write into current active diary.
	pullTasksToActiveDiary: (options?: NotifyResultOptions) => Promise<boolean>;
	// Analyze todo title via configured AI endpoint.
	analyzeTodo: (todoTitle: string) => Promise<AiAnalysis>;
	// Query dashboard metrics (coin/tomato/items/skills).
	fetchDashboardData: (options?: DashboardFetchOptions) => Promise<unknown>;
}

// Shape of plugin instance when accessed via app.plugins.getPlugin('lifeup-todo-sync').
export interface LifeUpPluginWithApi {
	getApi: () => LifeUpPublicApi;
}
