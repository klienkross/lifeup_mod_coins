export interface DiarySyncCounters {
	success: number;
	failed: number;
	skipped: number;
	completeSuccess: number;
	completeFailed: number;
	completeSkipped: number;
	editSuccess: number;
	editFailed: number;
	editSkipped: number;
	feelingSuccess: number;
	feelingFailed: number;
	feelingSkipped: number;
}

export interface SyncResult {
	success: number;
	failed: number;
	skipped: number;
	completeSuccess?: number;
	completeFailed?: number;
	completeSkipped?: number;
	editSuccess?: number;
	editFailed?: number;
	editSkipped?: number;
	feelingSuccess?: number;
	feelingFailed?: number;
	feelingSkipped?: number;
}

export function createDiarySyncCounters(): DiarySyncCounters {
	return {
		success: 0,
		failed: 0,
		skipped: 0,
		completeSuccess: 0,
		completeFailed: 0,
		completeSkipped: 0,
		editSuccess: 0,
		editFailed: 0,
		editSkipped: 0,
		feelingSuccess: 0,
		feelingFailed: 0,
		feelingSkipped: 0,
	};
}

export function buildDiarySyncResultNotice(counters: DiarySyncCounters, enableFeelingSync: boolean): string {
	const commonPart = `日记同步完成：任务新增 ${counters.success}/跳过 ${counters.skipped}/失败 ${counters.failed}；完成同步 ${counters.completeSuccess}/跳过 ${counters.completeSkipped}/失败 ${counters.completeFailed}；标题同步 ${counters.editSuccess}/跳过 ${counters.editSkipped}/失败 ${counters.editFailed}`;
	if (enableFeelingSync) {
		return `${commonPart}；感想新增 ${counters.feelingSuccess}/跳过 ${counters.feelingSkipped}/失败 ${counters.feelingFailed}`;
	}
	return commonPart;
}

export function toSyncResult(counters: DiarySyncCounters): SyncResult {
	return {
		success: counters.success,
		failed: counters.failed,
		skipped: counters.skipped,
		completeSuccess: counters.completeSuccess,
		completeFailed: counters.completeFailed,
		completeSkipped: counters.completeSkipped,
		editSuccess: counters.editSuccess,
		editFailed: counters.editFailed,
		editSkipped: counters.editSkipped,
		feelingSuccess: counters.feelingSuccess,
		feelingFailed: counters.feelingFailed,
		feelingSkipped: counters.feelingSkipped,
	};
}
