# LifeUp Public API Usage

## 1) 获取 API

插件 ID: `lifeup-todo-sync`

```ts
import type { App } from 'obsidian';
import type { LifeUpPluginWithApi, LifeUpPublicApi } from './public-api';

export function getLifeUpApi(app: App): LifeUpPublicApi | null {
  const internalApp = app as unknown as { plugins?: { getPlugin?: (id: string) => unknown } };
  const plugin = internalApp.plugins?.getPlugin?.('lifeup-todo-sync') as LifeUpPluginWithApi | undefined;
  if (!plugin || typeof plugin.getApi !== 'function') {
    return null;
  }

  const api = plugin.getApi();
  if (api.apiVersion !== 1) {
    return null;
  }
  return api;
}
```

## 2) 常见调用示例

```ts
import type { App } from 'obsidian';
import { getLifeUpApi } from './lifeup-api-client-template';

export async function runLifeUpWorkflow(app: App) {
  const api = getLifeUpApi(app);
  if (!api) {
    return { ok: false, reason: 'LifeUp API not available' };
  }

  // A) 创建任务
  await api.createTask('复盘今日计划', {
    importance: 3,
    difficulty: 2,
    urgency: 3,
    skill_id: 2,
    deadline_text: '今天 22:00',
    reason: '由调用方插件生成',
  });

  // B) 同步当前日记到 LifeUp
  const syncResult = await api.syncActiveDiary({ notifyResult: false });

  // C) 从 LifeUp 拉回当前日记
  await api.pullTasksToActiveDiary({ notifyResult: false });

  // D) AI 分析
  const analysis = await api.analyzeTodo('整理本周工作总结');

  // E) 刷新面板数据
  const dashboard = await api.fetchDashboardData({ notifySuccess: false, notifyError: false });

  return {
    ok: true,
    syncResult,
    analysis,
    dashboard,
  };
}
```

## 3) 推荐调用约定

- 先判空：`getLifeUpApi(app)` 可能返回 `null`
- 先判版本：`api.apiVersion === 1`
- 对 `createTask`、`analyzeTodo`、`fetchDashboardData` 做 `try/catch`
- 不依赖插件内部类/字段，只依赖 `public-api.ts`

## 4) 能否直接作为 AI 文档

可以。

推荐顺序：
1. 先给 AI 提供 `plugins/public-api.ts`（接口契约）
2. 再给 AI 提供 `plugins/PUBLIC_API_USAGE.md`（调用流程与约定）
3. 需要上下文时再补 `plugins/lifeup-api-client-template.ts`
