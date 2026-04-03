"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDiarySyncCounters = createDiarySyncCounters;
exports.buildDiarySyncResultNotice = buildDiarySyncResultNotice;
exports.toSyncResult = toSyncResult;
function createDiarySyncCounters() {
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
function buildDiarySyncResultNotice(counters, enableFeelingSync) {
    const commonPart = `日记同步完成：任务新增 ${counters.success}/跳过 ${counters.skipped}/失败 ${counters.failed}；完成同步 ${counters.completeSuccess}/跳过 ${counters.completeSkipped}/失败 ${counters.completeFailed}；标题同步 ${counters.editSuccess}/跳过 ${counters.editSkipped}/失败 ${counters.editFailed}`;
    if (enableFeelingSync) {
        return `${commonPart}；感想新增 ${counters.feelingSuccess}/跳过 ${counters.feelingSkipped}/失败 ${counters.feelingFailed}`;
    }
    return commonPart;
}
function toSyncResult(counters) {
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
