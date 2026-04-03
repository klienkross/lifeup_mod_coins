"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLifeUpApi = getLifeUpApi;
exports.exampleCallCreateTask = exampleCallCreateTask;
exports.exampleCallSyncDiary = exampleCallSyncDiary;
const LIFEUP_PLUGIN_ID = 'lifeup-todo-sync';
function getLifeUpApi(app) {
    const internalApp = app;
    const plugin = internalApp.plugins?.getPlugin?.(LIFEUP_PLUGIN_ID);
    if (!plugin || typeof plugin.getApi !== 'function') {
        return null;
    }
    return plugin.getApi();
}
async function exampleCallCreateTask(app) {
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
async function exampleCallSyncDiary(app) {
    const api = getLifeUpApi(app);
    if (!api) {
        return false;
    }
    await api.syncActiveDiary({ notifyResult: false });
    return true;
}
