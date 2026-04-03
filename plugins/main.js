var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// sync-core.ts
var sync_core_exports = {};
__export(sync_core_exports, {
  buildDiarySyncResultNotice: () => buildDiarySyncResultNotice,
  createDiarySyncCounters: () => createDiarySyncCounters,
  toSyncResult: () => toSyncResult
});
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
    feelingSkipped: 0
  };
}
function buildDiarySyncResultNotice(counters, enableFeelingSync) {
  const commonPart = `\u65E5\u8BB0\u540C\u6B65\u5B8C\u6210\uFF1A\u4EFB\u52A1\u65B0\u589E ${counters.success}/\u8DF3\u8FC7 ${counters.skipped}/\u5931\u8D25 ${counters.failed}\uFF1B\u5B8C\u6210\u540C\u6B65 ${counters.completeSuccess}/\u8DF3\u8FC7 ${counters.completeSkipped}/\u5931\u8D25 ${counters.completeFailed}\uFF1B\u6807\u9898\u540C\u6B65 ${counters.editSuccess}/\u8DF3\u8FC7 ${counters.editSkipped}/\u5931\u8D25 ${counters.editFailed}`;
  if (enableFeelingSync) {
    return `${commonPart}\uFF1B\u611F\u60F3\u65B0\u589E ${counters.feelingSuccess}/\u8DF3\u8FC7 ${counters.feelingSkipped}/\u5931\u8D25 ${counters.feelingFailed}`;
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
    feelingSkipped: counters.feelingSkipped
  };
}
var init_sync_core = __esm({
  "sync-core.ts"() {
  }
});

// todo-sync-utils.ts
var todo_sync_utils_exports = {};
__export(todo_sync_utils_exports, {
  LIFEUP_GID_MARKER_REGEX: () => LIFEUP_GID_MARKER_REGEX,
  appendLifeUpGidMarkerToTodoLine: () => appendLifeUpGidMarkerToTodoLine,
  buildTaskGidKey: () => buildTaskGidKey,
  buildTodoNodeSignature: () => buildTodoNodeSignature,
  extractLifeUpGidFromLine: () => extractLifeUpGidFromLine,
  stripLifeUpGidMarker: () => stripLifeUpGidMarker
});
function buildTodoNodeSignature(node) {
  if (!node) {
    return "";
  }
  const title = String(node.title || "").trim();
  const state = node.checked ? "1" : "0";
  const children = Array.isArray(node.children) ? node.children.map((child) => buildTodoNodeSignature(child)).join("|") : "";
  return `${title}#${state}[${children}]`;
}
function buildTaskGidKey(gid) {
  const n = Number(gid);
  if (!Number.isFinite(n) || n <= 0) {
    return null;
  }
  return `gid:${Math.round(n)}`;
}
function extractLifeUpGidFromLine(lineText) {
  const match = String(lineText || "").match(LIFEUP_GID_MARKER_REGEX);
  if (!match) {
    return null;
  }
  const gid = Number(match[1]);
  if (!Number.isFinite(gid) || gid <= 0) {
    return null;
  }
  return Math.round(gid);
}
function stripLifeUpGidMarker(lineText) {
  return String(lineText || "").replace(LIFEUP_GID_MARKER_REGEX, "").trimEnd();
}
function appendLifeUpGidMarkerToTodoLine(lineText, gid) {
  const n = Number(gid);
  if (!Number.isFinite(n) || n <= 0) {
    return String(lineText || "");
  }
  const cleaned = stripLifeUpGidMarker(lineText);
  return `${cleaned} <!-- LIFEUP_GID:${Math.round(n)} -->`;
}
var LIFEUP_GID_MARKER_REGEX;
var init_todo_sync_utils = __esm({
  "todo-sync-utils.ts"() {
    LIFEUP_GID_MARKER_REGEX = /\s*<!--\s*LIFEUP_GID:(\d+)\s*-->\s*$/i;
  }
});

// payload-utils.ts
var payload_utils_exports = {};
__export(payload_utils_exports, {
  extractFirstNumber: () => extractFirstNumber,
  normalizeTaskListPayload: () => normalizeTaskListPayload,
  parseSubTasksValue: () => parseSubTasksValue,
  readNumberField: () => readNumberField
});
function readNumberField(source, keys, fallback = null) {
  if (!source || typeof source !== "object") {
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
function extractFirstNumber(source, keys) {
  if (!source || typeof source !== "object") {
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
function normalizeTaskListPayload(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === "object") {
    const boxed = payload;
    if (Array.isArray(boxed.tasks)) {
      return boxed.tasks;
    }
    if (Array.isArray(boxed.data)) {
      return boxed.data;
    }
  }
  return [];
}
function parseSubTasksValue(subTasksValue) {
  if (Array.isArray(subTasksValue)) {
    return subTasksValue;
  }
  if (typeof subTasksValue === "string" && subTasksValue.trim()) {
    try {
      const parsed = JSON.parse(subTasksValue);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }
  return [];
}
var init_payload_utils = __esm({
  "payload-utils.ts"() {
  }
});

// view-constants.ts
var view_constants_exports = {};
__export(view_constants_exports, {
  VIEW_TYPE_LIFEUP_PANEL: () => VIEW_TYPE_LIFEUP_PANEL
});
var VIEW_TYPE_LIFEUP_PANEL;
var init_view_constants = __esm({
  "view-constants.ts"() {
    VIEW_TYPE_LIFEUP_PANEL = "lifeup-data-panel-view";
  }
});

// panel-view.ts
var require_panel_view = __commonJS({
  "panel-view.ts"(exports2, module2) {
    var { ItemView } = require("obsidian");
    var { VIEW_TYPE_LIFEUP_PANEL: VIEW_TYPE_LIFEUP_PANEL3 } = (init_view_constants(), __toCommonJS(view_constants_exports));
    var LifeUpPanelView2 = class extends ItemView {
      constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
      }
      getViewType() {
        return VIEW_TYPE_LIFEUP_PANEL3;
      }
      getDisplayText() {
        return "LifeUp \u6570\u636E\u9762\u677F";
      }
      getIcon() {
        return "gauge";
      }
      async onOpen() {
        await this.refresh();
      }
      async refresh() {
        try {
          await this.plugin.fetchDashboardData();
        } catch (_) {
        }
        const container = this.contentEl;
        container.empty();
        container.addClass("lifeup-panel");
        container.createEl("h3", { text: "LifeUp \u6570\u636E\u9762\u677F" });
        const statusText = this.plugin.dashboardState.connected ? "\u5DF2\u8FDE\u63A5" : "\u672A\u8FDE\u63A5";
        const statusLine = container.createEl("div", { text: `\u8FDE\u63A5\u72B6\u6001\uFF1A${statusText}` });
        statusLine.addClass("lifeup-panel-status");
        if (this.plugin.dashboardState.lastError) {
          const errorLine = container.createEl("div", { text: `\u9519\u8BEF\uFF1A${this.plugin.dashboardState.lastError}` });
          errorLine.addClass("lifeup-panel-error");
        }
        const buttonRow = container.createDiv({ cls: "lifeup-panel-actions" });
        const connectBtn = buttonRow.createEl("button", { text: "\u8FDE\u63A5\u6D4B\u8BD5" });
        const refreshBtn = buttonRow.createEl("button", { text: "\u5237\u65B0\u6570\u636E" });
        connectBtn.addEventListener("click", async () => {
          await this.plugin.testConnection();
          await this.refresh();
        });
        refreshBtn.addEventListener("click", async () => {
          try {
            await this.plugin.fetchDashboardData({ notifySuccess: true, notifyError: true });
          } catch (_) {
          }
          await this.refresh();
        });
        const data = this.plugin.dashboardState.data;
        if (!data) {
          container.createEl("div", { text: "\u6682\u65E0\u6570\u636E\uFF0C\u8BF7\u5148\u8FDE\u63A5\u5E76\u5237\u65B0\u3002" });
          return;
        }
        const list = container.createEl("ul", { cls: "lifeup-panel-list" });
        this.renderRow(list, "\u91D1\u5E01", data.coin);
        this.renderRow(list, "\u53EF\u7528\u756A\u8304", data.tomatoAvailable);
        this.renderRow(list, "\u603B\u756A\u8304", data.tomatoTotal);
        this.renderRow(list, "\u5DF2\u5151\u6362\u756A\u8304", data.tomatoExchanged);
        if (data.goldItemId) {
          this.renderRow(list, `\u7269\u54C1(${data.goldItemId})\u62E5\u6709\u6570`, data.goldOwn);
        }
        if (this.plugin.settings.enableSkillQuery) {
          container.createEl("h4", { text: "\u5C5E\u6027\u67E5\u8BE2\uFF08query_skill: \u6309 AI Skills \u5B9A\u4E49\uFF09" });
          const skillList = container.createEl("ul", { cls: "lifeup-panel-list" });
          for (const skill of data.skills || []) {
            const levelText = skill.level == null ? "-" : String(skill.level);
            const totalExpText = skill.totalExp == null ? "-" : String(skill.totalExp);
            const lineText = `${skill.name}(ID:${skill.id})\uFF1ALv.${levelText} / EXP ${totalExpText}`;
            skillList.createEl("li", { text: lineText });
          }
        }
        container.createEl("small", { text: `\u66F4\u65B0\u65F6\u95F4\uFF1A${data.updatedAt}` });
      }
      renderRow(listEl, label, value) {
        const li = listEl.createEl("li");
        li.createSpan({ text: `${label}\uFF1A` });
        li.createSpan({ text: value == null ? "-" : String(value) });
      }
    };
    module2.exports = {
      LifeUpPanelView: LifeUpPanelView2
    };
  }
});

// main.ts
var {
  createDiarySyncCounters: createDiarySyncCounters2,
  buildDiarySyncResultNotice: buildDiarySyncResultNotice2,
  toSyncResult: toSyncResult2
} = (init_sync_core(), __toCommonJS(sync_core_exports));
var {
  buildTodoNodeSignature: buildTodoNodeSignatureCore,
  buildTaskGidKey: buildTaskGidKeyCore,
  extractLifeUpGidFromLine: extractLifeUpGidFromLineCore,
  stripLifeUpGidMarker: stripLifeUpGidMarkerCore,
  appendLifeUpGidMarkerToTodoLine: appendLifeUpGidMarkerToTodoLineCore
} = (init_todo_sync_utils(), __toCommonJS(todo_sync_utils_exports));
var {
  readNumberField: readNumberFieldCore,
  extractFirstNumber: extractFirstNumberCore,
  normalizeTaskListPayload: normalizeTaskListPayloadCore,
  parseSubTasksValue: parseSubTasksValueCore
} = (init_payload_utils(), __toCommonJS(payload_utils_exports));
var { VIEW_TYPE_LIFEUP_PANEL: VIEW_TYPE_LIFEUP_PANEL2 } = (init_view_constants(), __toCommonJS(view_constants_exports));
var { LifeUpPanelView } = require_panel_view();
var {
  Plugin: ObsidianPlugin,
  Notice,
  PluginSettingTab,
  Setting,
  MarkdownView,
  requestUrl,
  TFile,
  Platform,
  Modal
} = require("obsidian");
var LIFEUP_TASKS_BLOCK_START = "<!-- LIFEUP_TASKS_START -->";
var LIFEUP_TASKS_BLOCK_END = "<!-- LIFEUP_TASKS_END -->";
var SETTINGS_VERSION = 3;
var AI_KEYCHAIN_SERVICE = "lifeup-todo-sync-plugin";
var AI_KEYCHAIN_ACCOUNT = "ai-api-key";
var DEFAULT_AI_SYSTEM_PROMPT = [
  "\u4F60\u662F\u4EFB\u52A1\u5206\u6790\u52A9\u624B\u3002\u8BF7\u6839\u636E\u7528\u6237\u7ED9\u51FA\u7684\u5F85\u529E\u6807\u9898\uFF0C\u8F93\u51FA JSON\u3002",
  "\u5FC5\u987B\u53EA\u8FD4\u56DE JSON\uFF0C\u4E0D\u8981\u8FD4\u56DE\u591A\u4F59\u6587\u672C\u3002",
  "\u5B57\u6BB5\uFF1Aimportance(1-4), difficulty(1-4), urgency(1-4), skill_id(1-6), deadline_text(\u5B57\u7B26\u4E32), reason(\u7B80\u77ED\u8BF4\u660E)\u3002",
  "\u82E5\u65E0\u6CD5\u5224\u65AD deadline_text\uFF0C\u53EF\u7ED9\u7A7A\u5B57\u7B26\u4E32\u3002"
].join("\n");
var DEFAULT_AI_USER_PROMPT = "\u5F85\u529E\u6807\u9898\uFF1A{{todoTitle}}\n\u8BF7\u7ED9\u51FA\u7ED3\u6784\u5316\u8BC4\u4F30\u3002";
var DEFAULT_AI_SKILLS = [
  { id: 1, description: "\u4F53\u80FD/\u5065\u5EB7" },
  { id: 2, description: "\u5B66\u4E60/\u8BA4\u77E5" },
  { id: 3, description: "\u5DE5\u4F5C/\u4EA7\u51FA" },
  { id: 4, description: "\u5173\u7CFB/\u793E\u4EA4" },
  { id: 5, description: "\u751F\u6D3B/\u5BB6\u52A1" },
  { id: 6, description: "\u957F\u671F\u76EE\u6807/\u6210\u957F" }
];
var DEFAULT_AI_SKILLS_JSON = JSON.stringify(DEFAULT_AI_SKILLS, null, 2);
var DEFAULT_SETTINGS = {
  baseUrl: "",
  host: "localhost",
  port: 8080,
  taskCategoryId: 0,
  defaultCoin: 0,
  goldItemId: 5,
  enableSkillQuery: false,
  diarySyncMode: "manual",
  enableDiaryAutoSync: false,
  diaryFolder: "",
  diaryTitlePattern: "^\\d{4}-\\d{2}-\\d{2}$",
  onlySyncTodayDiary: false,
  enableFeelingSync: false,
  feelingPrefix: "> ",
  feelingCaptureMode: "prefix-only",
  strictFeelingBinding: true,
  enableAiFeature: false,
  useSystemKeychain: true,
  aiApiBaseUrl: "https://api.openai.com/v1/chat/completions",
  aiModel: "gpt-4o-mini",
  aiApiKey: "",
  aiSystemPromptTemplate: DEFAULT_AI_SYSTEM_PROMPT,
  aiUserPromptTemplate: DEFAULT_AI_USER_PROMPT,
  aiSkillDefinitionsJson: DEFAULT_AI_SKILLS_JSON,
  enableTaskPullToDiary: false,
  taskPullMode: "auto",
  pullTaskCategoryId: 0,
  pullSectionTitle: "## LifeUp \u5F85\u529E\uFF08\u81EA\u52A8\u5199\u5165\uFF09",
  diarySyncedMap: {},
  timeoutMs: 1e4,
  settingsVersion: SETTINGS_VERSION
};
var LifeUpTodoPlugin = class extends ObsidianPlugin {
  constructor() {
    super(...arguments);
    this.publicApi = null;
  }
  async onload() {
    try {
      await this.loadSettings();
    } catch (err) {
      console.error("[lifeup-todo-plugin] \u8BBE\u7F6E\u52A0\u8F7D\u5931\u8D25\uFF0C\u56DE\u9000\u9ED8\u8BA4\u914D\u7F6E:", err);
      this.settings = Object.assign({}, DEFAULT_SETTINGS, { settingsVersion: SETTINGS_VERSION });
      await this.saveSettings();
      new Notice("LifeUp \u63D2\u4EF6\u914D\u7F6E\u5F02\u5E38\uFF0C\u5DF2\u81EA\u52A8\u56DE\u9000\u4E3A\u9ED8\u8BA4\u8BBE\u7F6E");
    }
    this.dashboardState = {
      connected: false,
      lastError: "",
      data: null
    };
    this.keytar = null;
    this.keytarReady = false;
    await this.initKeytar();
    this.autoSyncTimers = /* @__PURE__ */ new Map();
    this.taskPullTimers = /* @__PURE__ */ new Map();
    this.registerView(
      VIEW_TYPE_LIFEUP_PANEL2,
      (leaf) => new LifeUpPanelView(leaf, this)
    );
    this.addSettingTab(new LifeUpSettingTab(this.app, this));
    this.addRibbonIcon("gauge", "\u6253\u5F00 LifeUp \u6570\u636E\u9762\u677F", async () => {
      await this.activatePanelView();
    });
    this.addRibbonIcon("list-todo", "\u540C\u6B65\u5F53\u524D\u65E5\u8BB0\u5F85\u529E\u5230 LifeUp", async () => {
      await this.syncActiveDiaryFile({ notifyResult: true });
    });
    this.addRibbonIcon("download", "\u4ECE LifeUp \u5199\u5165\u5F53\u524D\u65E5\u8BB0", async () => {
      await this.pullTasksToActiveDiary({ notifyResult: true });
    });
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, view) => {
        if (!(view instanceof MarkdownView)) {
          return;
        }
        const cursor = editor.getCursor();
        const lineText = editor.getLine(cursor.line) || "";
        const singleTodo = this.extractTodoFromLine(lineText);
        const selectedTodoNodes = this.extractTodoTreeFromText(editor.getSelection());
        if (singleTodo) {
          menu.addItem((item) => {
            item.setTitle("\u5199\u5165 LifeUp\uFF1A\u5F53\u524D\u5F85\u529E").setIcon("check-circle").onClick(async () => {
              await this.pushTodosToLifeUp([singleTodo]);
            });
          });
          if (this.settings.enableAiFeature) {
            menu.addItem((item) => {
              item.setTitle("AI \u5206\u6790\u5F53\u524D\u5F85\u529E\uFF08\u9884\u89C8\uFF09").setIcon("sparkles").onClick(async () => {
                await this.previewAiAnalysis(singleTodo);
              });
            });
          }
        }
        if (selectedTodoNodes.length > 0) {
          menu.addItem((item) => {
            item.setTitle(`\u5199\u5165 LifeUp\uFF1A\u9009\u4E2D\u5F85\u529E\uFF08${selectedTodoNodes.length}\uFF09`).setIcon("list-checks").onClick(async () => {
              await this.pushTodoNodesToLifeUp(selectedTodoNodes);
            });
          });
        }
      })
    );
    this.addCommand({
      id: "send-current-todo-to-lifeup",
      name: "\u628A\u5149\u6807\u6240\u5728\u5F85\u529E\u5199\u5165 LifeUp",
      editorCallback: async (editor) => {
        const cursor = editor.getCursor();
        const lineText = editor.getLine(cursor.line) || "";
        const todo = this.extractTodoFromLine(lineText);
        if (!todo) {
          new Notice("\u5F53\u524D\u884C\u4E0D\u662F\u672A\u5B8C\u6210\u5F85\u529E\uFF08\u683C\u5F0F\u793A\u4F8B\uFF1A- [ ] \u4EFB\u52A1\uFF09");
          return;
        }
        await this.pushTodosToLifeUp([todo]);
      }
    });
    this.addCommand({
      id: "ai-analyze-current-todo-preview",
      name: "AI \u5206\u6790\u5F53\u524D\u5F85\u529E\uFF08\u9884\u89C8\uFF09",
      editorCallback: async (editor) => {
        const cursor = editor.getCursor();
        const lineText = editor.getLine(cursor.line) || "";
        const todo = this.extractTodoFromLine(lineText);
        if (!todo) {
          new Notice("\u5F53\u524D\u884C\u4E0D\u662F\u672A\u5B8C\u6210\u5F85\u529E\uFF08\u683C\u5F0F\u793A\u4F8B\uFF1A- [ ] \u4EFB\u52A1\uFF09");
          return;
        }
        await this.previewAiAnalysis(todo);
      }
    });
    this.addCommand({
      id: "open-lifeup-data-panel",
      name: "\u6253\u5F00 LifeUp \u6570\u636E\u9762\u677F",
      callback: async () => {
        await this.activatePanelView();
      }
    });
    this.addCommand({
      id: "test-lifeup-connection",
      name: "\u6D4B\u8BD5 LifeUp \u8FDE\u63A5",
      callback: async () => {
        await this.testConnection();
      }
    });
    this.addCommand({
      id: "refresh-lifeup-dashboard-data",
      name: "\u5237\u65B0 LifeUp \u6570\u636E\u9762\u677F",
      callback: async () => {
        await this.fetchDashboardData({ notifySuccess: true, notifyError: true });
        await this.refreshPanelView();
      }
    });
    this.addCommand({
      id: "sync-diary-todos-to-lifeup",
      name: "\u540C\u6B65\u5F53\u524D\u65E5\u8BB0\u5F85\u529E\u5230 LifeUp",
      checkCallback: (checking) => {
        const active = this.app.workspace.getActiveFile();
        const canRun = active instanceof TFile;
        if (!checking && canRun) {
          this.syncActiveDiaryFile({ notifyResult: true });
        }
        return canRun;
      }
    });
    this.addCommand({
      id: "pull-lifeup-tasks-into-diary",
      name: "\u4ECE LifeUp \u5199\u5165\u5F53\u524D\u65E5\u8BB0\u4EFB\u52A1",
      checkCallback: (checking) => {
        const active = this.app.workspace.getActiveFile();
        const canRun = active instanceof TFile;
        if (!checking && canRun) {
          this.pullTasksToActiveDiary({ notifyResult: true });
        }
        return canRun;
      }
    });
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        this.scheduleDiaryAutoSync(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        this.scheduleDiaryAutoSync(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (!(file instanceof TFile)) {
          return;
        }
        if (this.settings.diarySyncedMap && this.settings.diarySyncedMap[oldPath]) {
          this.settings.diarySyncedMap[file.path] = this.settings.diarySyncedMap[oldPath];
          delete this.settings.diarySyncedMap[oldPath];
          this.saveSettings();
        }
        this.scheduleDiaryAutoSync(file);
      })
    );
    this.registerEvent(
      this.app.workspace.on("file-open", (file) => {
        this.scheduleTaskPullToDiary(file);
      })
    );
    this.publicApi = this.buildPublicApi();
  }
  onunload() {
    this.publicApi = null;
    for (const timerId of this.autoSyncTimers.values()) {
      window.clearTimeout(timerId);
    }
    this.autoSyncTimers.clear();
    for (const timerId of this.taskPullTimers.values()) {
      window.clearTimeout(timerId);
    }
    this.taskPullTimers.clear();
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_LIFEUP_PANEL2);
  }
  buildPublicApi() {
    return {
      apiVersion: 1,
      createTask: async (title, options = {}) => {
        return await this.createLifeUpTaskAdvanced(title, options);
      },
      syncActiveDiary: async (options = {}) => {
        return await this.syncActiveDiaryFile(options);
      },
      pullTasksToActiveDiary: async (options = {}) => {
        return await this.pullTasksToActiveDiary(options);
      },
      analyzeTodo: async (todoTitle) => {
        return await this.analyzeTodoWithAi(todoTitle);
      },
      fetchDashboardData: async (options = {}) => {
        return await this.fetchDashboardData(options);
      }
    };
  }
  getApi() {
    if (!this.publicApi) {
      this.publicApi = this.buildPublicApi();
    }
    return this.publicApi;
  }
  async loadSettings() {
    const loadedRaw = await this.loadData();
    const loaded = loadedRaw && typeof loadedRaw === "object" ? loadedRaw : {};
    const migrated = this.migrateSettings(loaded);
    this.settings = this.sanitizeSettings(migrated);
    if (this.settings.settingsVersion !== SETTINGS_VERSION) {
      this.settings.settingsVersion = SETTINGS_VERSION;
    }
    const changed = JSON.stringify(loaded) !== JSON.stringify(this.settings);
    if (changed) {
      await this.saveSettings();
    }
  }
  migrateSettings(rawSettings) {
    const migrated = Object.assign({}, rawSettings || {});
    const currentVersion = Number(migrated.settingsVersion || 0);
    if (currentVersion < 1) {
      if (migrated.defaultGold != null && migrated.defaultCoin == null) {
        migrated.defaultCoin = migrated.defaultGold;
      }
      if (migrated.category != null && migrated.taskCategoryId == null) {
        migrated.taskCategoryId = migrated.category;
      }
      if (migrated.diarySyncMode == null) {
        migrated.diarySyncMode = migrated.enableDiaryAutoSync ? "auto" : "manual";
      }
      if (migrated.taskPullMode == null) {
        migrated.taskPullMode = "auto";
      }
      if (migrated.feelingCaptureMode == null) {
        migrated.feelingCaptureMode = "prefix-only";
      }
    }
    if (currentVersion < 2) {
      if (migrated.aiSystemPromptTemplate == null) {
        migrated.aiSystemPromptTemplate = migrated.aiSystemPrompt || migrated.systemPrompt || DEFAULT_AI_SYSTEM_PROMPT;
      }
      if (migrated.aiUserPromptTemplate == null) {
        migrated.aiUserPromptTemplate = migrated.aiUserPrompt || migrated.userPrompt || DEFAULT_AI_USER_PROMPT;
      }
      if (typeof migrated.aiSystemPromptTemplate !== "string" || !migrated.aiSystemPromptTemplate.trim()) {
        migrated.aiSystemPromptTemplate = DEFAULT_AI_SYSTEM_PROMPT;
      }
      if (typeof migrated.aiUserPromptTemplate !== "string" || !migrated.aiUserPromptTemplate.trim()) {
        migrated.aiUserPromptTemplate = DEFAULT_AI_USER_PROMPT;
      }
    }
    if (currentVersion < 3) {
      if (migrated.aiSkillDefinitionsJson == null) {
        migrated.aiSkillDefinitionsJson = migrated.aiSkillsJson || migrated.skillDefinitionsJson || DEFAULT_AI_SKILLS_JSON;
      }
      if (typeof migrated.aiSkillDefinitionsJson !== "string" || !migrated.aiSkillDefinitionsJson.trim()) {
        migrated.aiSkillDefinitionsJson = DEFAULT_AI_SKILLS_JSON;
      }
    }
    migrated.settingsVersion = SETTINGS_VERSION;
    return migrated;
  }
  /**
   * @param {unknown} rawSettings
   * @returns {LifeUpSettings}
   */
  sanitizeSettings(rawSettings) {
    const safe = Object.assign({}, DEFAULT_SETTINGS);
    const raw = rawSettings || {};
    safe.baseUrl = typeof raw.baseUrl === "string" ? raw.baseUrl : DEFAULT_SETTINGS.baseUrl;
    safe.host = typeof raw.host === "string" && raw.host.trim() ? raw.host : DEFAULT_SETTINGS.host;
    safe.port = this.sanitizeNumber(raw.port, DEFAULT_SETTINGS.port);
    safe.taskCategoryId = this.sanitizeNumber(raw.taskCategoryId, DEFAULT_SETTINGS.taskCategoryId);
    safe.defaultCoin = this.sanitizeNumber(raw.defaultCoin, DEFAULT_SETTINGS.defaultCoin);
    safe.goldItemId = this.sanitizeNumber(raw.goldItemId, DEFAULT_SETTINGS.goldItemId);
    safe.enableSkillQuery = Boolean(raw.enableSkillQuery);
    safe.diarySyncMode = ["manual", "auto"].includes(raw.diarySyncMode) ? raw.diarySyncMode : DEFAULT_SETTINGS.diarySyncMode;
    safe.enableDiaryAutoSync = safe.diarySyncMode === "auto";
    safe.diaryFolder = typeof raw.diaryFolder === "string" ? raw.diaryFolder : DEFAULT_SETTINGS.diaryFolder;
    safe.diaryTitlePattern = typeof raw.diaryTitlePattern === "string" ? raw.diaryTitlePattern : DEFAULT_SETTINGS.diaryTitlePattern;
    safe.onlySyncTodayDiary = Boolean(raw.onlySyncTodayDiary);
    safe.enableFeelingSync = Boolean(raw.enableFeelingSync);
    safe.feelingPrefix = typeof raw.feelingPrefix === "string" && raw.feelingPrefix.length > 0 ? raw.feelingPrefix : DEFAULT_SETTINGS.feelingPrefix;
    safe.feelingCaptureMode = ["prefix-only", "prefix-until-blank"].includes(raw.feelingCaptureMode) ? raw.feelingCaptureMode : DEFAULT_SETTINGS.feelingCaptureMode;
    safe.strictFeelingBinding = raw.strictFeelingBinding == null ? DEFAULT_SETTINGS.strictFeelingBinding : Boolean(raw.strictFeelingBinding);
    safe.enableAiFeature = Boolean(raw.enableAiFeature);
    safe.useSystemKeychain = raw.useSystemKeychain == null ? DEFAULT_SETTINGS.useSystemKeychain : Boolean(raw.useSystemKeychain);
    safe.aiApiBaseUrl = typeof raw.aiApiBaseUrl === "string" && raw.aiApiBaseUrl.trim() ? raw.aiApiBaseUrl : DEFAULT_SETTINGS.aiApiBaseUrl;
    safe.aiModel = typeof raw.aiModel === "string" && raw.aiModel.trim() ? raw.aiModel : DEFAULT_SETTINGS.aiModel;
    safe.aiApiKey = typeof raw.aiApiKey === "string" ? raw.aiApiKey : DEFAULT_SETTINGS.aiApiKey;
    safe.aiSystemPromptTemplate = typeof raw.aiSystemPromptTemplate === "string" && raw.aiSystemPromptTemplate.trim() ? raw.aiSystemPromptTemplate : DEFAULT_SETTINGS.aiSystemPromptTemplate;
    safe.aiUserPromptTemplate = typeof raw.aiUserPromptTemplate === "string" && raw.aiUserPromptTemplate.trim() ? raw.aiUserPromptTemplate : DEFAULT_SETTINGS.aiUserPromptTemplate;
    safe.aiSkillDefinitionsJson = typeof raw.aiSkillDefinitionsJson === "string" && raw.aiSkillDefinitionsJson.trim() ? raw.aiSkillDefinitionsJson : DEFAULT_SETTINGS.aiSkillDefinitionsJson;
    safe.enableTaskPullToDiary = Boolean(raw.enableTaskPullToDiary);
    safe.taskPullMode = ["manual", "auto"].includes(raw.taskPullMode) ? raw.taskPullMode : DEFAULT_SETTINGS.taskPullMode;
    safe.pullTaskCategoryId = this.sanitizeNumber(raw.pullTaskCategoryId, DEFAULT_SETTINGS.pullTaskCategoryId);
    safe.pullSectionTitle = typeof raw.pullSectionTitle === "string" && raw.pullSectionTitle.trim() ? raw.pullSectionTitle : DEFAULT_SETTINGS.pullSectionTitle;
    if (raw.diarySyncedMap && typeof raw.diarySyncedMap === "object" && !Array.isArray(raw.diarySyncedMap)) {
      safe.diarySyncedMap = raw.diarySyncedMap;
    } else {
      safe.diarySyncedMap = {};
    }
    safe.timeoutMs = this.sanitizeNumber(raw.timeoutMs, DEFAULT_SETTINGS.timeoutMs);
    safe.settingsVersion = SETTINGS_VERSION;
    return safe;
  }
  sanitizeNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  async initKeytar() {
    this.keytar = null;
    this.keytarReady = false;
    if (!Platform.isDesktopApp || !this.settings.useSystemKeychain) {
      return;
    }
    try {
      this.keytar = require("keytar");
      this.keytarReady = Boolean(this.keytar);
    } catch (err) {
      console.warn("[lifeup-todo-plugin] keytar \u4E0D\u53EF\u7528\uFF0C\u5C06\u56DE\u9000\u5230 data.json:", err);
      this.keytar = null;
      this.keytarReady = false;
    }
  }
  async getAiApiKey() {
    if (this.settings.useSystemKeychain && this.keytarReady) {
      try {
        const key = await this.keytar.getPassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT);
        if (key) {
          return key;
        }
      } catch (err) {
        console.warn("[lifeup-todo-plugin] \u8BFB\u53D6\u94A5\u5319\u4E32\u5931\u8D25\uFF0C\u56DE\u9000 data.json:", err);
      }
    }
    return String(this.settings.aiApiKey || "");
  }
  async setAiApiKey(rawValue) {
    const key = String(rawValue || "").trim();
    if (this.settings.useSystemKeychain && this.keytarReady) {
      try {
        if (key) {
          await this.keytar.setPassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT, key);
        } else {
          await this.keytar.deletePassword(AI_KEYCHAIN_SERVICE, AI_KEYCHAIN_ACCOUNT);
        }
        this.settings.aiApiKey = "";
        await this.saveSettings();
        return "keychain";
      } catch (err) {
        console.warn("[lifeup-todo-plugin] \u5199\u5165\u94A5\u5319\u4E32\u5931\u8D25\uFF0C\u56DE\u9000 data.json:", err);
      }
    }
    this.settings.aiApiKey = key;
    await this.saveSettings();
    return "data";
  }
  getDefaultAiSystemPrompt() {
    const value = String(this.settings.aiSystemPromptTemplate || "").trim() || DEFAULT_AI_SYSTEM_PROMPT;
    const skillGuide = this.buildAiSkillGuideText();
    if (value.includes("{{skillGuide}}")) {
      return value.replace(/\{\{\s*skillGuide\s*\}\}/g, skillGuide);
    }
    return `${value}
${skillGuide}`;
  }
  buildAiUserPrompt(todoTitle) {
    const template = String(this.settings.aiUserPromptTemplate || "").trim() || DEFAULT_AI_USER_PROMPT;
    const skillGuide = this.buildAiSkillGuideText();
    let prompt = template.replace(/\{\{\s*todoTitle\s*\}\}/g, String(todoTitle || "").trim()).replace(/\{\{\s*skillGuide\s*\}\}/g, skillGuide);
    if (!template.includes("{{skillGuide}}")) {
      prompt = `${prompt}
${skillGuide}`;
    }
    return prompt;
  }
  /**
   * @returns {AiSkillDef[]}
   */
  getAiSkillDefinitions() {
    const raw = String(this.settings.aiSkillDefinitionsJson || "").trim();
    if (!raw) {
      return DEFAULT_AI_SKILLS;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return DEFAULT_AI_SKILLS;
      }
      const rows = [];
      const idSet = /* @__PURE__ */ new Set();
      for (const item of parsed) {
        const id = Number(item?.id);
        if (!Number.isFinite(id)) {
          continue;
        }
        const safeId = Math.round(id);
        if (safeId <= 0 || idSet.has(safeId)) {
          continue;
        }
        idSet.add(safeId);
        rows.push({
          id: safeId,
          description: String(item?.description || item?.name || "").trim()
        });
      }
      if (rows.length === 0) {
        return DEFAULT_AI_SKILLS;
      }
      return rows;
    } catch (_) {
      return DEFAULT_AI_SKILLS;
    }
  }
  buildAiSkillGuideText() {
    const skills = this.getAiSkillDefinitions();
    const ids = skills.map((s) => s.id);
    const detailLines = skills.map((s) => `- ${s.id}: ${s.description || "\u672A\u547D\u540D\u6280\u80FD"}`);
    return [
      `skill_id \u53EF\u9009\u6570\u91CF\uFF1A${skills.length}`,
      `skill_id \u53EF\u9009 ID\uFF1A${ids.join(", ")}`,
      "\u6280\u80FD\u8BF4\u660E\uFF1A",
      ...detailLines,
      "\u8BF7\u53EA\u5728\u4E0A\u8FF0 ID \u4E2D\u9009\u62E9 skill_id\u3002"
    ].join("\n");
  }
  async promptTaskWriteOptions(todoTitle, initialOptions = {}) {
    return await new Promise((resolve) => {
      new TaskWriteOptionsModal(this.app, this, todoTitle, initialOptions, (payload) => resolve(payload)).open();
    });
  }
  parseJsonFromAiText(text) {
    const raw = String(text || "").trim();
    if (!raw) {
      throw new Error("AI \u8FD4\u56DE\u4E3A\u7A7A");
    }
    try {
      return JSON.parse(raw);
    } catch (_) {
      const fenced = raw.match(/```json\s*([\s\S]*?)```/i) || raw.match(/```\s*([\s\S]*?)```/i);
      if (fenced && fenced[1]) {
        return JSON.parse(fenced[1].trim());
      }
    }
    throw new Error("AI \u8FD4\u56DE\u4E0D\u662F\u6709\u6548 JSON");
  }
  /**
   * @param {any} result
   * @returns {AiAnalysis}
   */
  normalizeAiAnalysis(result) {
    const safeNum = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) {
        return fallback;
      }
      if (n < min || n > max) {
        return fallback;
      }
      return Math.round(n);
    };
    const skills = this.getAiSkillDefinitions();
    const allowedSkillIds = new Set(skills.map((s) => s.id));
    const fallbackSkillId = skills[0]?.id || 1;
    const rawSkillId = Number(result?.skill_id);
    const normalizedSkillId = Number.isFinite(rawSkillId) && allowedSkillIds.has(Math.round(rawSkillId)) ? Math.round(rawSkillId) : fallbackSkillId;
    return {
      importance: safeNum(result?.importance, 1, 4, 2),
      difficulty: safeNum(result?.difficulty, 1, 4, 2),
      urgency: safeNum(result?.urgency, 1, 4, 2),
      skill_id: normalizedSkillId,
      deadline_text: String(result?.deadline_text || ""),
      reason: String(result?.reason || "")
    };
  }
  async callAiChat(messages) {
    const apiKey = await this.getAiApiKey();
    if (!apiKey) {
      throw new Error("\u672A\u914D\u7F6E AI API Key");
    }
    const apiUrl = String(this.settings.aiApiBaseUrl || "").trim();
    if (!apiUrl) {
      throw new Error("\u672A\u914D\u7F6E AI API \u5730\u5740");
    }
    const model = String(this.settings.aiModel || "").trim() || "gpt-4o-mini";
    const res = await requestUrl({
      url: apiUrl,
      method: "POST",
      throw: false,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3
      }),
      timeout: Number(this.settings.timeoutMs) || 1e4
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`AI HTTP ${res.status}`);
    }
    const data = res.json || (res.text ? JSON.parse(res.text) : {});
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI \u54CD\u5E94\u65E0\u5185\u5BB9");
    }
    return String(content);
  }
  async analyzeTodoWithAi(todoTitle) {
    const systemPrompt = this.getDefaultAiSystemPrompt();
    const userPrompt = this.buildAiUserPrompt(todoTitle);
    const content = await this.callAiChat([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    const parsed = this.parseJsonFromAiText(content);
    return this.normalizeAiAnalysis(parsed);
  }
  async previewAiAnalysis(todoTitle) {
    if (!this.settings.enableAiFeature) {
      new Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u542F\u7528\u5B9E\u9A8C\u6027 AI \u529F\u80FD");
      return;
    }
    try {
      new Notice("AI \u5206\u6790\u4E2D...");
      const analysis = await this.analyzeTodoWithAi(todoTitle);
      new AiAnalysisPreviewModal(this.app, this, todoTitle, analysis).open();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      new Notice(`AI \u5206\u6790\u5931\u8D25\uFF1A${message}`);
    }
  }
  extractTodoFromLine(lineText) {
    const parsed = this.parseTodoLine(lineText);
    if (!parsed || parsed.checked) {
      return null;
    }
    return parsed.title;
  }
  parseTodoLine(lineText) {
    const rawLine = String(lineText || "");
    const gid = this.extractLifeUpGidFromLine(rawLine);
    const normalizedLine = this.stripLifeUpGidMarker(rawLine);
    const match = normalizedLine.match(/^(\s*)[-*+]\s*\[( |x|X)\]\s+(.+?)\s*$/);
    if (!match) {
      return null;
    }
    const indentRaw = (match[1] || "").replace(/\t/g, "    ");
    return {
      indent: indentRaw.length,
      checked: String(match[2]).toLowerCase() === "x",
      title: String(match[3] || "").trim(),
      gid
    };
  }
  /**
   * @param {string} text
   * @param {{ includeCheckedRoots?: boolean }} [options]
   * @returns {TodoNodeWithLineInfo[]}
   */
  extractTodoTreeWithLineInfoFromText(text, options = {}) {
    const { includeCheckedRoots = false } = options;
    if (!text || !String(text).trim()) {
      return [];
    }
    const lines = String(text).split(/\r?\n/);
    const roots = [];
    const stack = [];
    let inManagedBlock = false;
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const line = lines[lineIndex];
      const trimmed = String(line || "").trim();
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
      const parsed = this.parseTodoLine(line);
      if (!parsed) {
        continue;
      }
      while (stack.length > 0 && stack[stack.length - 1].indent >= parsed.indent) {
        stack.pop();
      }
      const node = {
        title: parsed.title,
        checked: parsed.checked,
        gid: parsed.gid || null,
        lineIndex,
        children: []
      };
      if (stack.length === 0) {
        if (parsed.checked && !includeCheckedRoots) {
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
  /**
   * @param {string} text
   * @returns {TodoNode[]}
   */
  extractTodoTreeFromText(text) {
    if (!text || !String(text).trim()) {
      return [];
    }
    const lines = String(text).split(/\r?\n/);
    const roots = [];
    const stack = [];
    for (const line of lines) {
      const parsed = this.parseTodoLine(line);
      if (!parsed) {
        continue;
      }
      while (stack.length > 0 && stack[stack.length - 1].indent >= parsed.indent) {
        stack.pop();
      }
      const node = {
        title: parsed.title,
        checked: parsed.checked,
        children: []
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
  extractTodosFromSelection(selection) {
    if (!selection || !selection.trim()) {
      return [];
    }
    const lines = selection.split(/\r?\n/);
    const todos = [];
    for (const line of lines) {
      const todo = this.extractTodoFromLine(line);
      if (todo) {
        todos.push(todo);
      }
    }
    return todos;
  }
  buildLifeUpProxyUrl(targetUrl) {
    const encoded = encodeURIComponent(targetUrl);
    const baseUrl = this.resolveProxyBaseUrl();
    return `${baseUrl}/api/contentprovider?url=${encoded}`;
  }
  resolveProxyBaseUrl() {
    const rawBase = (this.settings.baseUrl || "").trim();
    if (rawBase) {
      return rawBase.replace(/\/+$/, "");
    }
    const host = (this.settings.host || "localhost").trim() || "localhost";
    const port = Number(this.settings.port) || 8080;
    const hasProtocol = /^https?:\/\//i.test(host);
    const normalizedHost = hasProtocol ? host : `http://${host}`;
    try {
      const parsed = new URL(normalizedHost);
      if (parsed.port) {
        return normalizedHost.replace(/\/+$/, "");
      }
    } catch (_) {
    }
    return `${normalizedHost.replace(/\/+$/, "")}:${port}`;
  }
  validateProxyBaseUrl(rawValue) {
    const value = (rawValue || "").trim();
    if (!value) {
      return { ok: true, message: "\u672A\u586B\u5199\u65F6\u5C06\u4F7F\u7528\u201C\u4E3B\u673A + \u7AEF\u53E3\u201D\u517C\u5BB9\u914D\u7F6E\u3002" };
    }
    if (!/^https?:\/\//i.test(value)) {
      return { ok: false, message: "\u5FC5\u987B\u4EE5 http:// \u6216 https:// \u5F00\u5934\u3002" };
    }
    try {
      const parsed = new URL(value);
      if (!parsed.hostname) {
        return { ok: false, message: "\u5730\u5740\u7F3A\u5C11\u4E3B\u673A/IP\u3002" };
      }
      if (!parsed.port) {
        return { ok: false, message: "\u5EFA\u8BAE\u5305\u542B\u7AEF\u53E3\uFF0C\u4F8B\u5982 :8080\u3002" };
      }
      if (parsed.pathname && parsed.pathname !== "/" && parsed.pathname !== "") {
        return { ok: false, message: "\u53EA\u586B\u5199\u57FA\u7840\u5730\u5740\uFF0C\u4E0D\u8981\u5305\u542B\u8DEF\u5F84\u3002\u793A\u4F8B\uFF1Ahttps://192.168.1.10:8080" };
      }
      return { ok: true, message: "\u5730\u5740\u683C\u5F0F\u6709\u6548\u3002" };
    } catch (_) {
      return { ok: false, message: "\u5730\u5740\u683C\u5F0F\u65E0\u6548\u3002\u793A\u4F8B\uFF1Ahttps://192.168.1.10:8080" };
    }
  }
  async callLifeUpApi(targetUrl) {
    const proxyUrl = this.buildLifeUpProxyUrl(targetUrl);
    const res = await requestUrl({
      url: proxyUrl,
      method: "GET",
      throw: false,
      timeout: Number(this.settings.timeoutMs) || 1e4
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`HTTP ${res.status}`);
    }
    if (res.json != null) {
      return this.unwrapCloudResponse(res.json);
    }
    if (res.text) {
      try {
        return this.unwrapCloudResponse(JSON.parse(res.text));
      } catch (_) {
        return { raw: res.text };
      }
    }
    return {};
  }
  async callLifeUpCloud(path) {
    const baseUrl = this.resolveProxyBaseUrl();
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = `${baseUrl}${normalizedPath}`;
    const res = await requestUrl({
      url,
      method: "GET",
      throw: false,
      timeout: Number(this.settings.timeoutMs) || 1e4
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`HTTP ${res.status}`);
    }
    if (res.json != null) {
      return this.unwrapCloudResponse(res.json);
    }
    if (res.text) {
      try {
        return this.unwrapCloudResponse(JSON.parse(res.text));
      } catch (_) {
        return { raw: res.text };
      }
    }
    return {};
  }
  unwrapCloudResponse(payload) {
    if (!payload || typeof payload !== "object") {
      return payload;
    }
    const hasCloudEnvelope = Object.prototype.hasOwnProperty.call(payload, "code") && Object.prototype.hasOwnProperty.call(payload, "data") && Array.isArray(payload.data);
    if (!hasCloudEnvelope) {
      return payload;
    }
    const code = Number(payload.code);
    if (Number.isFinite(code) && code >= 400) {
      const message = payload.message || `Cloud API error ${code}`;
      throw new Error(String(message));
    }
    const items = payload.data;
    if (items.length === 0) {
      return {};
    }
    if (items.length === 1) {
      const single = items[0];
      if (single && typeof single === "object" && Object.prototype.hasOwnProperty.call(single, "result")) {
        return single.result;
      }
      return single;
    }
    return items.map((item) => {
      if (item && typeof item === "object" && Object.prototype.hasOwnProperty.call(item, "result")) {
        return item.result;
      }
      return item;
    });
  }
  buildTodoNodeSignature(node) {
    return buildTodoNodeSignatureCore(node);
  }
  buildTaskGidKey(gid) {
    return buildTaskGidKeyCore(gid);
  }
  extractLifeUpGidFromLine(lineText) {
    return extractLifeUpGidFromLineCore(lineText);
  }
  stripLifeUpGidMarker(lineText) {
    return stripLifeUpGidMarkerCore(lineText);
  }
  appendLifeUpGidMarkerToTodoLine(lineText, gid) {
    return appendLifeUpGidMarkerToTodoLineCore(lineText, gid);
  }
  async querySimple(key, extraParams = {}) {
    const params = new URLSearchParams({ key });
    for (const [k, v] of Object.entries(extraParams)) {
      if (v != null && String(v) !== "") {
        params.append(k, String(v));
      }
    }
    const apiUrl = `lifeup://api/query?${params.toString()}`;
    return await this.callLifeUpApi(apiUrl);
  }
  readNumberField(source, keys, fallback = null) {
    return readNumberFieldCore(source, keys, fallback);
  }
  async fetchDashboardData(options = {}) {
    const { notifySuccess = false, notifyError = false } = options;
    try {
      const coinRaw = await this.querySimple("coin");
      const tomatoRaw = await this.querySimple("tomato");
      const goldItemId = Number(this.settings.goldItemId) || 0;
      let itemRaw = null;
      if (goldItemId > 0) {
        itemRaw = await this.querySimple("item", { item_id: goldItemId });
      }
      let skills = [];
      if (this.settings.enableSkillQuery) {
        const skillDefs = this.getAiSkillDefinitions();
        for (const skillDef of skillDefs) {
          const skillId = Number(skillDef.id);
          const fallbackName = String(skillDef.description || `\u5C5E\u6027${skillId}`);
          try {
            const raw = await this.callLifeUpApi(`lifeup://api/query_skill?id=${skillId}`);
            skills.push({
              id: skillId,
              name: raw?.name ?? fallbackName,
              level: this.readNumberField(raw, ["level"]),
              totalExp: this.readNumberField(raw, ["total_exp"]),
              currentLevelExp: this.readNumberField(raw, ["current_level_exp"]),
              untilNextLevelExp: this.readNumberField(raw, ["until_next_level_exp"])
            });
          } catch (_) {
            skills.push({
              id: skillId,
              name: fallbackName,
              level: null,
              totalExp: null,
              currentLevelExp: null,
              untilNextLevelExp: null
            });
          }
        }
      }
      const data = {
        coin: this.readNumberField(coinRaw, ["value", "coin"]),
        tomatoAvailable: this.readNumberField(tomatoRaw, ["available"]),
        tomatoTotal: this.readNumberField(tomatoRaw, ["total"]),
        tomatoExchanged: this.readNumberField(tomatoRaw, ["exchanged"]),
        goldOwn: itemRaw ? this.readNumberField(itemRaw, ["own_number", "value"]) : null,
        goldItemId: goldItemId > 0 ? goldItemId : null,
        skills,
        updatedAt: (/* @__PURE__ */ new Date()).toLocaleString()
      };
      this.dashboardState.connected = true;
      this.dashboardState.lastError = "";
      this.dashboardState.data = data;
      if (notifySuccess) {
        new Notice("LifeUp \u6570\u636E\u8BFB\u53D6\u6210\u529F");
      }
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.dashboardState.connected = false;
      this.dashboardState.lastError = message;
      if (notifyError) {
        new Notice(`LifeUp \u8FDE\u63A5\u5931\u8D25\uFF1A${message}`);
      }
      throw err;
    }
  }
  async testConnection() {
    try {
      await this.querySimple("coin");
      this.dashboardState.connected = true;
      this.dashboardState.lastError = "";
      new Notice("LifeUp \u8FDE\u63A5\u6210\u529F");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.dashboardState.connected = false;
      this.dashboardState.lastError = message;
      new Notice(`LifeUp \u8FDE\u63A5\u5931\u8D25\uFF1A${message}`);
    }
    await this.refreshPanelView();
  }
  async activatePanelView() {
    const workspace = this.app.workspace;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_LIFEUP_PANEL2)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      await leaf.setViewState({
        type: VIEW_TYPE_LIFEUP_PANEL2,
        active: true
      });
    }
    await workspace.revealLeaf(leaf);
    await this.refreshPanelView();
  }
  async refreshPanelView() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_LIFEUP_PANEL2);
    for (const leaf of leaves) {
      const view = leaf.view;
      if (view && typeof view.refresh === "function") {
        await view.refresh();
      }
    }
  }
  async createLifeUpTask(title) {
    return await this.createLifeUpTaskAdvanced(title, {});
  }
  parseDeadlineTextToTimestamp(deadlineText) {
    const raw = String(deadlineText || "").trim();
    if (!raw) {
      return null;
    }
    if (/^\d{12,14}$/.test(raw)) {
      const ts = Number(raw);
      return Number.isFinite(ts) ? ts : null;
    }
    const zhMatch = raw.match(/^(今天|明天)\s*(\d{1,2}):(\d{2})$/);
    if (zhMatch) {
      const base = /* @__PURE__ */ new Date();
      if (zhMatch[1] === "\u660E\u5929") {
        base.setDate(base.getDate() + 1);
      }
      const h = Number(zhMatch[2]);
      const m = Number(zhMatch[3]);
      if (Number.isFinite(h) && Number.isFinite(m) && h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        base.setHours(h, m, 0, 0);
        return base.getTime();
      }
    }
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime();
    }
    return null;
  }
  /**
   * @param {string} title
   * @param {TaskWriteOptions} [options]
   */
  async createLifeUpTaskAdvanced(title, options = {}) {
    const coin = Number(this.settings.defaultCoin) || 0;
    const category = Number(this.settings.taskCategoryId) || 0;
    const params = new URLSearchParams();
    params.append("todo", String(title || "").trim());
    params.append("category", String(category));
    params.append("coin", String(coin));
    const importance = Number(options.importance);
    if (Number.isFinite(importance) && importance >= 1 && importance <= 4) {
      params.append("importance", String(Math.round(importance)));
    }
    const difficulty = Number(options.difficulty);
    if (Number.isFinite(difficulty) && difficulty >= 1 && difficulty <= 4) {
      params.append("difficulty", String(Math.round(difficulty)));
    }
    const skillId = Number(options.skill_id);
    if (Number.isFinite(skillId) && skillId > 0) {
      params.append("skills", String(Math.round(skillId)));
    }
    const deadlineTs = this.parseDeadlineTextToTimestamp(options.deadline_text);
    if (deadlineTs) {
      params.append("deadline", String(deadlineTs));
    }
    const noteParts = [];
    if (options.reason) {
      noteParts.push(`AI\u8BF4\u660E: ${String(options.reason).trim()}`);
    }
    const urgency = Number(options.urgency);
    if (Number.isFinite(urgency) && urgency >= 1 && urgency <= 4) {
      noteParts.push(`AI\u7D27\u6025\u5EA6: ${Math.round(urgency)}`);
    }
    if (noteParts.length > 0) {
      params.append("notes", noteParts.join("\n"));
    }
    const queryString = params.toString().replace(/\+/g, "%20");
    const apiUrl = `lifeup://api/add_task?${queryString}`;
    return await this.callLifeUpApi(apiUrl);
  }
  async createLifeUpSubtask(mainTaskId, title) {
    const safeTitle = encodeURIComponent(title);
    const apiUrl = `lifeup://api/subtask?main_id=${mainTaskId}&todo=${safeTitle}`;
    return await this.callLifeUpApi(apiUrl);
  }
  async completeLifeUpSubtask(mainTaskId, subtaskId) {
    const apiUrl = `lifeup://api/subtask_operation?main_id=${mainTaskId}&edit_id=${subtaskId}&operation=complete`;
    return await this.callLifeUpApi(apiUrl);
  }
  extractFirstNumber(source, keys) {
    return extractFirstNumberCore(source, keys);
  }
  async createLifeUpTaskWithSubtasks(node, mainTaskOptions = {}) {
    const createdTask = await this.createLifeUpTaskAdvanced(node.title, mainTaskOptions);
    const taskId = this.extractFirstNumber(createdTask, ["task_id", "_ID", "id"]);
    const taskGid = this.extractFirstNumber(createdTask, ["task_gid", "_GID", "gid"]);
    if (!Array.isArray(node.children) || node.children.length === 0) {
      return { taskId, taskGid };
    }
    if (!taskId) {
      throw new Error("\u4E3B\u4EFB\u52A1\u521B\u5EFA\u6210\u529F\uFF0C\u4F46\u8FD4\u56DE\u4E2D\u7F3A\u5C11 task_id\uFF0C\u65E0\u6CD5\u521B\u5EFA\u5B50\u4EFB\u52A1");
    }
    const flattenedChildren = this.flattenSubtaskNodes(node.children);
    for (const child of flattenedChildren) {
      const subtaskRes = await this.createLifeUpSubtask(taskId, child.title);
      if (child.checked) {
        const subtaskId = this.extractFirstNumber(subtaskRes, ["subtask_id", "edit_id", "id"]);
        if (subtaskId) {
          await this.completeLifeUpSubtask(taskId, subtaskId);
        }
      }
    }
    return { taskId, taskGid };
  }
  getFeelingPrefix() {
    const raw = String(this.settings.feelingPrefix || "").trim();
    return raw || ">";
  }
  lineHasFeelingPrefix(lineText) {
    const prefix = this.getFeelingPrefix();
    const line = String(lineText || "").trimStart();
    if (!line.startsWith(prefix)) {
      return false;
    }
    return true;
  }
  extractFeelingContentFromLine(lineText) {
    const prefix = this.getFeelingPrefix();
    const line = String(lineText || "").trimStart();
    if (!line.startsWith(prefix)) {
      return null;
    }
    return line.slice(prefix.length).trim();
  }
  extractFeelingBlocksFromText(text) {
    const lines = String(text || "").split(/\r?\n/);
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
      const todo = this.parseTodoLine(line);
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
      if (this.lineHasFeelingPrefix(line)) {
        const parts = [];
        let j = i;
        let bindByAdjacency = false;
        if (this.settings.feelingCaptureMode === "prefix-until-blank") {
          while (j < lines.length) {
            const currentLine = lines[j];
            const currentTrimmed = currentLine.trim();
            if (!currentTrimmed) {
              break;
            }
            if (currentTrimmed === LIFEUP_TASKS_BLOCK_START || currentTrimmed === LIFEUP_TASKS_BLOCK_END) {
              break;
            }
            if (j !== i && this.parseTodoLine(currentLine)) {
              break;
            }
            if (this.lineHasFeelingPrefix(currentLine)) {
              const content = this.extractFeelingContentFromLine(currentLine);
              if (content) {
                parts.push(content);
              }
            } else {
              parts.push(currentLine.trim());
            }
            j += 1;
          }
        } else {
          while (j < lines.length && this.lineHasFeelingPrefix(lines[j])) {
            const content = this.extractFeelingContentFromLine(lines[j]);
            if (content) {
              parts.push(content);
            }
            j += 1;
          }
        }
        if (parts.length > 0) {
          const content = parts.join("\n");
          bindByAdjacency = canBindToRecentRoot && Boolean(recentRootTitle);
          const relatedRootTitle = bindByAdjacency ? recentRootTitle : null;
          blocks.push({
            content,
            relatedRootTitle,
            strictOnly: Boolean(this.settings.strictFeelingBinding)
          });
        }
        i = j - 1;
        if (!this.settings.strictFeelingBinding) {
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
  async createLifeUpFeeling(content, relatedTaskId = null) {
    const safeContent = encodeURIComponent(String(content || "").trim());
    if (!safeContent) {
      return null;
    }
    let apiUrl = `lifeup://api/feeling?content=${safeContent}`;
    if (relatedTaskId != null) {
      apiUrl += `&relate_type=0&relate_id=${Number(relatedTaskId)}`;
    }
    return await this.callLifeUpApi(apiUrl);
  }
  async resolveTaskIdByTitle(taskTitle) {
    if (!taskTitle) {
      return null;
    }
    try {
      const taskRaw = await this.querySimple("task", { task_name: taskTitle, withSubTasks: true });
      return this.extractFirstNumber(taskRaw, ["_ID", "task_id", "id"]);
    } catch (_) {
      return null;
    }
  }
  async resolveTaskIdByGid(taskGid) {
    const gid = Number(taskGid);
    if (!Number.isFinite(gid) || gid <= 0) {
      return null;
    }
    try {
      const taskRaw = await this.querySimple("task", { task_gid: Math.round(gid), withSubTasks: true });
      return this.extractFirstNumber(taskRaw, ["_ID", "task_id", "id"]);
    } catch (_) {
      return null;
    }
  }
  async queryTaskByGid(taskGid) {
    const gid = Number(taskGid);
    if (!Number.isFinite(gid) || gid <= 0) {
      return null;
    }
    try {
      return await this.querySimple("task", { task_gid: Math.round(gid), withSubTasks: true });
    } catch (_) {
      return null;
    }
  }
  async completeLifeUpTaskByGid(taskGid) {
    const gid = Number(taskGid);
    if (!Number.isFinite(gid) || gid <= 0) {
      throw new Error("\u65E0\u6548\u7684\u4EFB\u52A1 gid");
    }
    const apiUrl = `lifeup://api/complete?gid=${Math.round(gid)}`;
    return await this.callLifeUpApi(apiUrl);
  }
  async editLifeUpTaskTitleByGid(taskGid, title) {
    const gid = Number(taskGid);
    const safeTitle = String(title || "").trim();
    if (!Number.isFinite(gid) || gid <= 0) {
      throw new Error("\u65E0\u6548\u7684\u4EFB\u52A1 gid");
    }
    if (!safeTitle) {
      throw new Error("\u4EFB\u52A1\u6807\u9898\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u66F4\u65B0");
    }
    const params = new URLSearchParams();
    params.append("gid", String(Math.round(gid)));
    params.append("todo", safeTitle);
    const queryString = params.toString().replace(/\+/g, "%20");
    const apiUrl = `lifeup://api/edit_task?${queryString}`;
    return await this.callLifeUpApi(apiUrl);
  }
  replaceSyncedTitleKeyForGid(syncedSet, gidKey, title) {
    if (!gidKey || !(syncedSet instanceof Set)) {
      return null;
    }
    const prefix = `title:${gidKey}:`;
    for (const key of syncedSet) {
      if (String(key).startsWith(prefix)) {
        syncedSet.delete(key);
      }
    }
    const nextKey = `${prefix}${String(title || "").trim()}`;
    syncedSet.add(nextKey);
    return nextKey;
  }
  flattenSubtaskNodes(children, ancestors = []) {
    if (!Array.isArray(children) || children.length === 0) {
      return [];
    }
    const rows = [];
    for (const child of children) {
      const currentPath = [...ancestors, child.title];
      const displayTitle = currentPath.join(" > ");
      rows.push({
        title: displayTitle,
        checked: Boolean(child.checked)
      });
      if (Array.isArray(child.children) && child.children.length > 0) {
        rows.push(...this.flattenSubtaskNodes(child.children, currentPath));
      }
    }
    return rows;
  }
  normalizeTaskListPayload(payload) {
    return normalizeTaskListPayloadCore(payload);
  }
  parseSubTasksValue(subTasksValue) {
    return parseSubTasksValueCore(subTasksValue);
  }
  renderLifeUpTasksMarkdown(tasks, categoryId) {
    const sectionTitle = (this.settings.pullSectionTitle || "").trim() || "## LifeUp \u5F85\u529E\uFF08\u81EA\u52A8\u5199\u5165\uFF09";
    const lines = [];
    lines.push(LIFEUP_TASKS_BLOCK_START);
    lines.push(sectionTitle);
    lines.push(`> categoryId: ${categoryId} | updated: ${(/* @__PURE__ */ new Date()).toLocaleString()}`);
    lines.push("");
    if (!tasks || tasks.length === 0) {
      lines.push("- [ ] \uFF08\u8BE5\u6E05\u5355\u6682\u65E0\u4EFB\u52A1\uFF09");
    } else {
      for (const task of tasks) {
        const taskName = String(task?.name || task?.todo || "\u672A\u547D\u540D\u4EFB\u52A1").trim();
        const taskGid = this.extractFirstNumber(task, ["_GID", "gid", "task_gid", "taskGid"]);
        const statusNum = Number(task?.status);
        const done = Number.isFinite(statusNum) ? statusNum === 1 : false;
        let taskLine = `- [${done ? "x" : " "}] ${taskName}`;
        if (Number.isFinite(taskGid) && taskGid > 0) {
          taskLine = this.appendLifeUpGidMarkerToTodoLine(taskLine, taskGid);
        }
        lines.push(taskLine);
        const subTasks = this.parseSubTasksValue(task?.subTasks);
        for (const subTask of subTasks) {
          const subName = String(subTask?.todo || subTask?.name || "\u672A\u547D\u540D\u5B50\u4EFB\u52A1").trim();
          const subStatusNum = Number(subTask?.status);
          const subDone = Number.isFinite(subStatusNum) ? subStatusNum === 1 : false;
          lines.push(`  - [${subDone ? "x" : " "}] ${subName}`);
        }
      }
    }
    lines.push("");
    lines.push(LIFEUP_TASKS_BLOCK_END);
    return lines.join("\n");
  }
  replaceManagedLifeUpTasksBlock(sourceText, newBlock) {
    const text = String(sourceText || "");
    const blockRegex = new RegExp(`${LIFEUP_TASKS_BLOCK_START}[\\s\\S]*?${LIFEUP_TASKS_BLOCK_END}`);
    if (blockRegex.test(text)) {
      return text.replace(blockRegex, newBlock);
    }
    const trimmed = text.replace(/\s+$/, "");
    if (!trimmed) {
      return `${newBlock}
`;
    }
    return `${trimmed}

${newBlock}
`;
  }
  stripManagedLifeUpTasksBlock(sourceText) {
    const text = String(sourceText || "");
    const blockRegex = new RegExp(`${LIFEUP_TASKS_BLOCK_START}[\\s\\S]*?${LIFEUP_TASKS_BLOCK_END}`, "g");
    return text.replace(blockRegex, "").trim();
  }
  async pullTasksToDiaryFile(file, options = {}) {
    const { notifyResult = false } = options;
    const mismatchReason = this.getDiaryFileMismatchReason(file);
    if (mismatchReason) {
      if (notifyResult) {
        new Notice(`\u672A\u5199\u5165\u65E5\u8BB0\uFF1A${mismatchReason}`);
      }
      return false;
    }
    const categoryId = Number(this.settings.pullTaskCategoryId);
    if (!Number.isFinite(categoryId) || categoryId < 0) {
      if (notifyResult) {
        new Notice("\u672A\u5199\u5165\u65E5\u8BB0\uFF1A\u8BF7\u5148\u8BBE\u7F6E\u201C\u62C9\u53D6\u4EFB\u52A1\u6E05\u5355 ID\u201D");
      }
      return false;
    }
    const payload = await this.callLifeUpCloud(`/tasks/${categoryId}`);
    const tasks = this.normalizeTaskListPayload(payload);
    const block = this.renderLifeUpTasksMarkdown(tasks, categoryId);
    const currentText = await this.app.vault.cachedRead(file);
    const nextText = this.replaceManagedLifeUpTasksBlock(currentText, block);
    if (nextText !== currentText) {
      await this.app.vault.modify(file, nextText);
    }
    if (notifyResult) {
      new Notice(`\u5DF2\u5199\u5165\u65E5\u8BB0\uFF1A${tasks.length} \u6761 LifeUp \u4EFB\u52A1`);
    }
    return true;
  }
  async pullTasksToActiveDiary(options = {}) {
    const active = this.app.workspace.getActiveFile();
    if (!(active instanceof TFile)) {
      if (options.notifyResult) {
        new Notice("\u5F53\u524D\u6CA1\u6709\u53EF\u5199\u5165\u7684\u65E5\u8BB0\u6587\u4EF6");
      }
      return false;
    }
    return await this.pullTasksToDiaryFile(active, options);
  }
  scheduleTaskPullToDiary(file) {
    if (!this.settings.enableTaskPullToDiary) {
      return;
    }
    if (this.settings.taskPullMode !== "auto") {
      return;
    }
    if (!(file instanceof TFile)) {
      return;
    }
    if (!this.isDiaryFileMatch(file)) {
      return;
    }
    const prev = this.taskPullTimers.get(file.path);
    if (prev) {
      window.clearTimeout(prev);
    }
    const timerId = window.setTimeout(async () => {
      this.taskPullTimers.delete(file.path);
      try {
        await this.pullTasksToDiaryFile(file, { notifyResult: false });
      } catch (err) {
        console.error("[lifeup-todo-plugin] \u81EA\u52A8\u5199\u5165\u65E5\u8BB0\u5931\u8D25:", err);
      }
    }, 500);
    this.taskPullTimers.set(file.path, timerId);
  }
  getDiaryTitleRegex() {
    const rawPattern = (this.settings.diaryTitlePattern || "").trim();
    if (!rawPattern) {
      return null;
    }
    try {
      return new RegExp(rawPattern);
    } catch (_) {
      return null;
    }
  }
  normalizeFolderPath(folderPath) {
    return (folderPath || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  }
  isDiaryFileMatch(file) {
    return this.getDiaryFileMismatchReason(file) === null;
  }
  getDiaryFileMismatchReason(file) {
    if (!(file instanceof TFile)) {
      return "\u5F53\u524D\u4E0D\u662F\u6587\u4EF6";
    }
    if (file.extension !== "md") {
      return "\u5F53\u524D\u6587\u4EF6\u4E0D\u662F Markdown";
    }
    const folder = this.normalizeFolderPath(this.settings.diaryFolder);
    if (!folder) {
      return "\u672A\u914D\u7F6E\u201C\u65E5\u8BB0\u6587\u4EF6\u5939\u201D";
    }
    const filePath = (file.path || "").replace(/\\/g, "/");
    const inFolder = filePath === folder || filePath.startsWith(`${folder}/`);
    if (!inFolder) {
      return `\u6587\u4EF6\u4E0D\u5728\u65E5\u8BB0\u6587\u4EF6\u5939\u4E0B\uFF08\u5F53\u524D\uFF1A${filePath}\uFF0C\u914D\u7F6E\uFF1A${folder}\uFF09`;
    }
    const titleRegex = this.getDiaryTitleRegex();
    if (!titleRegex) {
      return "\u65E5\u8BB0\u6807\u9898\u6B63\u5219\u65E0\u6548";
    }
    if (!titleRegex.test(file.basename)) {
      return `\u6587\u4EF6\u540D\u4E0D\u5339\u914D\u6807\u9898\u6B63\u5219\uFF08\u5F53\u524D\uFF1A${file.basename}\uFF09`;
    }
    if (this.settings.onlySyncTodayDiary) {
      const todayTitle = this.getLocalDateTitle();
      if (file.basename !== todayTitle) {
        return `\u5DF2\u542F\u7528\u201C\u4EC5\u540C\u6B65\u672C\u5730\u4ECA\u5929\u201D\uFF0C\u5F53\u524D\u6587\u4EF6\u540D\u5E94\u4E3A ${todayTitle}`;
      }
    }
    return null;
  }
  getLocalDateTitle() {
    const now = /* @__PURE__ */ new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  scheduleDiaryAutoSync(file) {
    if (this.settings.diarySyncMode !== "auto") {
      return;
    }
    if (!(file instanceof TFile)) {
      return;
    }
    if (!this.isDiaryFileMatch(file)) {
      return;
    }
    const prev = this.autoSyncTimers.get(file.path);
    if (prev) {
      window.clearTimeout(prev);
    }
    const timerId = window.setTimeout(async () => {
      this.autoSyncTimers.delete(file.path);
      await this.syncDiaryFileTodos(file, { notifyResult: false });
    }, 1200);
    this.autoSyncTimers.set(file.path, timerId);
  }
  /**
   * @param {{ notifyResult?: boolean }} [options]
   * @returns {Promise<SyncResult>}
   */
  async syncActiveDiaryFile(options = {}) {
    const active = this.app.workspace.getActiveFile();
    if (!(active instanceof TFile)) {
      if (options.notifyResult) {
        new Notice("\u5F53\u524D\u6CA1\u6709\u53EF\u540C\u6B65\u7684\u6587\u4EF6");
      }
      return { success: 0, failed: 0, skipped: 0 };
    }
    return await this.syncDiaryFileTodos(active, options);
  }
  extractTodoTitlesFromText(text) {
    const roots = this.extractTodoTreeFromText(text);
    return roots.map((node) => node.title);
  }
  /**
   * @param {TodoNodeWithLineInfo[]} currentTodoNodes
   * @param {string[]} lines
   * @param {Set<string>} syncedSet
   * @param {Map<string, number>} taskIdMap
   * @param {Map<string, number>} taskIdByGidMap
   * @param {import('./sync-core').DiarySyncCounters} counters
   * @returns {Promise<boolean>}
   */
  async syncOpenTodoNodes(currentTodoNodes, lines, syncedSet, taskIdMap, taskIdByGidMap, counters) {
    let hasLineMarkerUpdate = false;
    for (const node of currentTodoNodes) {
      const signature = this.buildTodoNodeSignature(node);
      const gidKey = this.buildTaskGidKey(node.gid);
      if (gidKey && syncedSet.has(gidKey) || syncedSet.has(signature) || syncedSet.has(node.title)) {
        counters.skipped += 1;
        if (gidKey && !taskIdByGidMap.has(gidKey)) {
          const existingTaskId = await this.resolveTaskIdByGid(node.gid);
          if (existingTaskId) {
            taskIdByGidMap.set(gidKey, existingTaskId);
            taskIdMap.set(node.title, existingTaskId);
          }
        }
        continue;
      }
      try {
        const created = await this.createLifeUpTaskWithSubtasks(node);
        const createdTaskId = this.extractFirstNumber(created, ["taskId"]);
        const createdTaskGid = this.extractFirstNumber(created, ["taskGid"]);
        if (createdTaskId) {
          taskIdMap.set(node.title, createdTaskId);
        }
        const createdGidKey = this.buildTaskGidKey(createdTaskGid);
        if (createdTaskId && createdGidKey) {
          taskIdByGidMap.set(createdGidKey, createdTaskId);
        }
        if (createdGidKey) {
          syncedSet.add(createdGidKey);
        }
        if (Number.isFinite(createdTaskGid) && createdTaskGid > 0) {
          if (Number.isInteger(node.lineIndex) && node.lineIndex >= 0 && node.lineIndex < lines.length) {
            const nextLine = this.appendLifeUpGidMarkerToTodoLine(lines[node.lineIndex], createdTaskGid);
            if (nextLine !== lines[node.lineIndex]) {
              lines[node.lineIndex] = nextLine;
              hasLineMarkerUpdate = true;
            }
          }
        }
        syncedSet.add(signature);
        syncedSet.add(node.title);
        counters.success += 1;
      } catch (err) {
        counters.failed += 1;
        console.error("[lifeup-todo-plugin] \u81EA\u52A8\u540C\u6B65\u5931\u8D25:", node.title, err);
      }
    }
    return hasLineMarkerUpdate;
  }
  /**
   * @param {TodoNodeWithLineInfo[]} allTodoNodes
   * @param {Set<string>} syncedSet
   * @param {import('./sync-core').DiarySyncCounters} counters
   */
  async syncTaskStatusAndTitle(allTodoNodes, syncedSet, counters) {
    for (const node of allTodoNodes) {
      const gidKey = this.buildTaskGidKey(node.gid);
      if (!gidKey) {
        continue;
      }
      const completeKey = `complete:${gidKey}`;
      if (node.checked) {
        if (syncedSet.has(completeKey)) {
          counters.completeSkipped += 1;
        } else {
          try {
            await this.completeLifeUpTaskByGid(node.gid);
            syncedSet.add(completeKey);
            counters.completeSuccess += 1;
          } catch (err) {
            counters.completeFailed += 1;
            console.error("[lifeup-todo-plugin] \u4EFB\u52A1\u5B8C\u6210\u540C\u6B65\u5931\u8D25(gid):", node.gid, err);
          }
        }
        continue;
      } else if (syncedSet.has(completeKey)) {
        syncedSet.delete(completeKey);
      }
      const titleSyncKey = `title:${gidKey}:${node.title}`;
      if (syncedSet.has(titleSyncKey)) {
        counters.editSkipped += 1;
        continue;
      }
      try {
        const remoteTask = await this.queryTaskByGid(node.gid);
        const remoteName = String(remoteTask?.name || remoteTask?.todo || "").trim();
        if (remoteName && remoteName !== node.title) {
          await this.editLifeUpTaskTitleByGid(node.gid, node.title);
          counters.editSuccess += 1;
        } else {
          counters.editSkipped += 1;
        }
        this.replaceSyncedTitleKeyForGid(syncedSet, gidKey, node.title);
      } catch (err) {
        counters.editFailed += 1;
        console.error("[lifeup-todo-plugin] \u4EFB\u52A1\u6807\u9898\u540C\u6B65\u5931\u8D25(gid):", node.gid, err);
      }
    }
  }
  /**
   * @param {string} content
   * @param {TodoNodeWithLineInfo[]} allTodoNodes
   * @param {Set<string>} syncedSet
   * @param {Map<string, number>} taskIdMap
   * @param {Map<string, number>} taskIdByGidMap
   * @param {import('./sync-core').DiarySyncCounters} counters
   */
  async syncFeelingEntries(content, allTodoNodes, syncedSet, taskIdMap, taskIdByGidMap, counters) {
    if (!this.settings.enableFeelingSync) {
      return;
    }
    const feelingBlocks = this.extractFeelingBlocksFromText(content);
    for (const block of feelingBlocks) {
      const relatedTitle = block.relatedRootTitle || "";
      const feelingSignature = `feeling:${relatedTitle}:${block.content}`;
      if (syncedSet.has(feelingSignature)) {
        counters.feelingSkipped += 1;
        continue;
      }
      let relatedTaskId = null;
      if (relatedTitle) {
        const relatedTodo = allTodoNodes.find((node) => node.title === relatedTitle) || null;
        const relatedGidKey = this.buildTaskGidKey(relatedTodo?.gid);
        if (relatedGidKey) {
          relatedTaskId = taskIdByGidMap.get(relatedGidKey) || null;
          if (!relatedTaskId) {
            relatedTaskId = await this.resolveTaskIdByGid(relatedTodo?.gid);
            if (relatedTaskId) {
              taskIdByGidMap.set(relatedGidKey, relatedTaskId);
              taskIdMap.set(relatedTitle, relatedTaskId);
            }
          }
        }
        relatedTaskId = relatedTaskId || taskIdMap.get(relatedTitle) || null;
        if (!relatedTaskId) {
          relatedTaskId = await this.resolveTaskIdByTitle(relatedTitle);
          if (relatedTaskId) {
            taskIdMap.set(relatedTitle, relatedTaskId);
          }
        }
      }
      try {
        await this.createLifeUpFeeling(block.content, relatedTaskId);
        syncedSet.add(feelingSignature);
        counters.feelingSuccess += 1;
      } catch (err) {
        counters.feelingFailed += 1;
        console.error("[lifeup-todo-plugin] \u611F\u60F3\u540C\u6B65\u5931\u8D25:", block.content, err);
      }
    }
  }
  /**
   * @param {TFile} file
   * @param {{ notifyResult?: boolean }} [options]
   * @returns {Promise<SyncResult>}
   */
  async syncDiaryFileTodos(file, options = {}) {
    const { notifyResult = false } = options;
    const mismatchReason = this.getDiaryFileMismatchReason(file);
    if (mismatchReason) {
      if (notifyResult) {
        new Notice(`\u672A\u6267\u884C\u65E5\u8BB0\u540C\u6B65\uFF1A${mismatchReason}`);
      }
      return { success: 0, failed: 0, skipped: 0 };
    }
    const content = await this.app.vault.cachedRead(file);
    const allTodoNodes = this.extractTodoTreeWithLineInfoFromText(content, { includeCheckedRoots: true });
    if (allTodoNodes.length === 0) {
      return { success: 0, failed: 0, skipped: 0 };
    }
    const currentTodoNodes = allTodoNodes.filter((node) => !node.checked);
    const lines = String(content).split(/\r?\n/);
    const syncedMap = this.settings.diarySyncedMap || {};
    const syncedList = Array.isArray(syncedMap[file.path]) ? syncedMap[file.path] : [];
    const syncedSet = new Set(syncedList);
    const taskIdMap = /* @__PURE__ */ new Map();
    const taskIdByGidMap = /* @__PURE__ */ new Map();
    const counters = createDiarySyncCounters2();
    const hasLineMarkerUpdate = await this.syncOpenTodoNodes(
      currentTodoNodes,
      lines,
      syncedSet,
      taskIdMap,
      taskIdByGidMap,
      counters
    );
    await this.syncTaskStatusAndTitle(allTodoNodes, syncedSet, counters);
    await this.syncFeelingEntries(content, allTodoNodes, syncedSet, taskIdMap, taskIdByGidMap, counters);
    if (hasLineMarkerUpdate) {
      await this.app.vault.modify(file, lines.join("\n"));
    }
    syncedMap[file.path] = Array.from(syncedSet);
    this.settings.diarySyncedMap = syncedMap;
    await this.saveSettings();
    if (notifyResult) {
      new Notice(buildDiarySyncResultNotice2(counters, this.settings.enableFeelingSync));
    }
    return toSyncResult2(counters);
  }
  async pushItemsToLifeUp(items, getTitle, createItem, errorPrefix) {
    if (!items || items.length === 0) {
      new Notice("\u6CA1\u6709\u53EF\u5199\u5165\u7684\u5F85\u529E");
      return;
    }
    let success = 0;
    let failed = 0;
    let cancelled = 0;
    for (const item of items) {
      const title = String(getTitle(item) || "").trim();
      try {
        const modalResult = await this.promptTaskWriteOptions(title, {});
        if (!modalResult || !modalResult.confirmed) {
          cancelled += 1;
          continue;
        }
        await createItem(item, modalResult.options || {});
        success += 1;
      } catch (err) {
        failed += 1;
        console.error(`[lifeup-todo-plugin] ${errorPrefix}:`, title, err);
      }
    }
    if (failed === 0 && cancelled === 0) {
      new Notice(`\u5DF2\u5199\u5165 LifeUp\uFF1A${success} \u6761\u5F85\u529E`);
      return;
    }
    new Notice(`\u5199\u5165\u5B8C\u6210\uFF1A\u6210\u529F ${success}\uFF0C\u53D6\u6D88 ${cancelled}\uFF0C\u5931\u8D25 ${failed}`);
  }
  async pushTodosToLifeUp(todoTitles) {
    await this.pushItemsToLifeUp(
      todoTitles,
      (title) => title,
      async (title, options) => await this.createLifeUpTaskAdvanced(title, options),
      "\u521B\u5EFA\u4EFB\u52A1\u5931\u8D25"
    );
  }
  async pushTodoNodesToLifeUp(todoNodes) {
    await this.pushItemsToLifeUp(
      todoNodes,
      (node) => node.title,
      async (node, options) => await this.createLifeUpTaskWithSubtasks(node, options),
      "\u521B\u5EFA\u6811\u5F62\u4EFB\u52A1\u5931\u8D25"
    );
  }
};
var AiAnalysisPreviewModal = class extends Modal {
  constructor(app, plugin, todoTitle, analysis) {
    super(app);
    this.plugin = plugin;
    this.todoTitle = todoTitle;
    this.analysis = analysis;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h3", { text: "AI \u5206\u6790\u9884\u89C8" });
    contentEl.createEl("p", { text: `\u5F85\u529E\uFF1A${this.todoTitle}` });
    const list = contentEl.createEl("ul");
    list.createEl("li", { text: `\u91CD\u8981\u7A0B\u5EA6\uFF08importance\uFF09\uFF1A${this.analysis.importance}` });
    list.createEl("li", { text: `\u56F0\u96BE\u7A0B\u5EA6\uFF08difficulty\uFF09\uFF1A${this.analysis.difficulty}` });
    list.createEl("li", { text: `\u7D27\u6025\u7A0B\u5EA6\uFF08urgency\uFF09\uFF1A${this.analysis.urgency}` });
    list.createEl("li", { text: `\u5EFA\u8BAE\u5C5E\u6027 ID\uFF08skill_id\uFF09\uFF1A${this.analysis.skill_id}` });
    list.createEl("li", { text: `\u65F6\u95F4\u5EFA\u8BAE\uFF08deadline_text\uFF09\uFF1A${this.analysis.deadline_text || "-"}` });
    if (this.analysis.reason) {
      contentEl.createEl("p", { text: `\u8BF4\u660E\uFF1A${this.analysis.reason}` });
    }
    const actionRow = contentEl.createDiv({ cls: "lifeup-panel-actions" });
    const applyBtn = actionRow.createEl("button", { text: "\u6309 AI \u7ED3\u679C\u5199\u5165 LifeUp" });
    const closeBtn = actionRow.createEl("button", { text: "\u5173\u95ED" });
    applyBtn.addEventListener("click", async () => {
      applyBtn.disabled = true;
      try {
        await this.plugin.createLifeUpTaskAdvanced(this.todoTitle, this.analysis);
        new Notice("\u5DF2\u6309 AI \u7ED3\u679C\u5199\u5165 LifeUp");
        this.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        new Notice(`\u5199\u5165\u5931\u8D25\uFF1A${message}`);
        applyBtn.disabled = false;
      }
    });
    closeBtn.addEventListener("click", () => this.close());
  }
};
var TaskWriteOptionsModal = class extends Modal {
  constructor(app, plugin, todoTitle, initialOptions, onSubmit) {
    super(app);
    this.plugin = plugin;
    this.todoTitle = String(todoTitle || "").trim();
    this.initialOptions = initialOptions || {};
    this.onSubmit = onSubmit;
    this.closedBySubmit = false;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h3", { text: "\u5199\u5165\u524D\u7F16\u8F91\u53C2\u6570" });
    contentEl.createEl("p", { text: `\u5F85\u529E\uFF1A${this.todoTitle}` });
    const form = contentEl.createDiv({ cls: "lifeup-prewrite-form" });
    const parseRangeValue = (raw, min, max) => {
      if (raw == null || raw === "") {
        return null;
      }
      const n = Number(raw);
      if (!Number.isFinite(n)) {
        return null;
      }
      if (n < min || n > max) {
        return null;
      }
      return Math.round(n);
    };
    const createRow = (label, placeholder, value = "") => {
      const row = form.createDiv({ cls: "lifeup-prewrite-row" });
      row.createEl("label", { text: label });
      const input = row.createEl("input", { type: "text" });
      input.placeholder = placeholder;
      input.value = value;
      return input;
    };
    const importanceInput = createRow("importance (1-4)", "\u7559\u7A7A\u5219\u4E0D\u4F20", String(this.initialOptions.importance || ""));
    const difficultyInput = createRow("difficulty (1-4)", "\u7559\u7A7A\u5219\u4E0D\u4F20", String(this.initialOptions.difficulty || ""));
    const skillIds = this.plugin.getAiSkillDefinitions().map((item) => item.id);
    const skillLabel = `skill_id (${skillIds.join("/")})`;
    const skillHint = `\u53EF\u9009: ${skillIds.join(", ")}\uFF1B\u7559\u7A7A\u5219\u4E0D\u4F20`;
    const skillInput = createRow(skillLabel, skillHint, String(this.initialOptions.skill_id || ""));
    const deadlineInput = createRow("deadline_text", "\u4F8B\u5982 2026-03-09 18:00 / \u4ECA\u5929 22:00", String(this.initialOptions.deadline_text || ""));
    const tips = contentEl.createEl("small", {
      text: `\u63D0\u793A\uFF1Aimportance/difficulty \u8303\u56F4 1~4\uFF0Cskill_id \u53EF\u9009 ${skillIds.join(", ")}\uFF1B\u7559\u7A7A\u5C06\u4F7F\u7528\u9ED8\u8BA4\u5199\u5165\u884C\u4E3A\u3002`
    });
    tips.addClass("lifeup-prewrite-tip");
    const actions = contentEl.createDiv({ cls: "lifeup-panel-actions" });
    const submitBtn = actions.createEl("button", { text: "\u786E\u8BA4\u5199\u5165" });
    const cancelBtn = actions.createEl("button", { text: "\u53D6\u6D88" });
    submitBtn.addEventListener("click", () => {
      const importance = parseRangeValue(importanceInput.value.trim(), 1, 4);
      const difficulty = parseRangeValue(difficultyInput.value.trim(), 1, 4);
      const rawSkillId = skillInput.value.trim();
      const parsedSkillId = Number(rawSkillId);
      const skillId = Number.isFinite(parsedSkillId) && skillIds.includes(Math.round(parsedSkillId)) ? Math.round(parsedSkillId) : null;
      const deadlineText = String(deadlineInput.value || "").trim();
      this.closedBySubmit = true;
      this.onSubmit({
        confirmed: true,
        options: {
          importance,
          difficulty,
          skill_id: skillId,
          deadline_text: deadlineText
        }
      });
      this.close();
    });
    cancelBtn.addEventListener("click", () => {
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
};
var LifeUpSettingTab = class extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "LifeUp \u540C\u6B65\u4E0E\u9762\u677F\u8BBE\u7F6E" });
    containerEl.createEl("p", { text: "\u5EFA\u8BAE\u6309\u987A\u5E8F\u914D\u7F6E\uFF1A\u8FDE\u63A5 \u2192 \u65E5\u8BB0\u5199\u5165 \u2192 \u65E5\u8BB0\u540C\u6B65 \u2192 \u9762\u677F\u663E\u793A\u3002" });
    containerEl.createEl("h3", { text: "1) \u8FDE\u63A5\u914D\u7F6E" });
    new Setting(containerEl).setName("\u4E91\u4EBA\u5347\u4EE3\u7406\u5730\u5740\uFF08\u63A8\u8350\uFF09").setDesc("\u652F\u6301\u5B8C\u6574\u5730\u5740\uFF0C\u5982 https://192.168.1.10:8080\uFF1B\u586B\u5165\u540E\u5C06\u4F18\u5148\u4F7F\u7528").addText(
      (text) => text.setPlaceholder("https://127.0.0.1:8080").setValue(this.plugin.settings.baseUrl || "").onChange(async (value) => {
        this.plugin.settings.baseUrl = value.trim();
        renderBaseUrlValidation();
        await this.plugin.saveSettings();
      })
    );
    const baseUrlValidationEl = containerEl.createEl("div", { cls: "lifeup-setting-validation" });
    const renderBaseUrlValidation = () => {
      const result = this.plugin.validateProxyBaseUrl(this.plugin.settings.baseUrl || "");
      baseUrlValidationEl.setText(result.message);
      baseUrlValidationEl.toggleClass("is-valid", result.ok);
      baseUrlValidationEl.toggleClass("is-invalid", !result.ok);
    };
    renderBaseUrlValidation();
    new Setting(containerEl).setName("LifeUp \u4EE3\u7406\u4E3B\u673A").setDesc("\u517C\u5BB9\u65E7\u914D\u7F6E\uFF1A\u4EC5\u5F53\u201C\u4E91\u4EBA\u5347\u4EE3\u7406\u5730\u5740\u201D\u4E3A\u7A7A\u65F6\u751F\u6548").addText(
      (text) => text.setPlaceholder("localhost").setValue(this.plugin.settings.host).onChange(async (value) => {
        this.plugin.settings.host = value.trim() || "localhost";
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("LifeUp \u4EE3\u7406\u7AEF\u53E3").setDesc("\u517C\u5BB9\u65E7\u914D\u7F6E\uFF1A\u4EC5\u5F53\u201C\u4E91\u4EBA\u5347\u4EE3\u7406\u5730\u5740\u201D\u4E3A\u7A7A\u65F6\u751F\u6548").addText(
      (text) => text.setPlaceholder("8080").setValue(String(this.plugin.settings.port)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.port = Number.isFinite(parsed) ? parsed : 8080;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u8BF7\u6C42\u8D85\u65F6\uFF08\u6BEB\u79D2\uFF09").setDesc("\u9ED8\u8BA4 10000").addText(
      (text) => text.setPlaceholder("10000").setValue(String(this.plugin.settings.timeoutMs)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.timeoutMs = Number.isFinite(parsed) ? parsed : 1e4;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "2) Obsidian \u2192 LifeUp\uFF08\u65E5\u8BB0\u540C\u6B65\uFF09" });
    new Setting(containerEl).setName("\u9ED8\u8BA4\u4EFB\u52A1\u91D1\u5E01\u5956\u52B1").setDesc("\u521B\u5EFA\u4EFB\u52A1\u65F6\u4F20\u5165 LifeUp \u7684 coin \u53C2\u6570").addText(
      (text) => text.setPlaceholder("0").setValue(String(this.plugin.settings.defaultCoin)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.defaultCoin = Number.isFinite(parsed) ? parsed : 0;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u4EFB\u52A1\u6E05\u5355 ID\uFF08category, type=task\uFF09").setDesc("\u521B\u5EFA\u4EFB\u52A1\u65F6\u4F20\u5165 LifeUp \u7684 category \u53C2\u6570").addText(
      (text) => text.setPlaceholder("0").setValue(String(this.plugin.settings.taskCategoryId)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.taskCategoryId = Number.isFinite(parsed) ? parsed : 0;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u65E5\u8BB0\u540C\u6B65\u6A21\u5F0F").setDesc("\u63A8\u8350\u624B\u52A8\u6309\u94AE\uFF1B\u81EA\u52A8\u6A21\u5F0F\u53EF\u80FD\u628A\u6253\u5B57\u8FC7\u7A0B\u4E2D\u7684\u5F85\u529E\u540C\u6B65\u51FA\u53BB").addDropdown(
      (dropdown) => dropdown.addOption("manual", "\u624B\u52A8\uFF08\u6309\u94AE/\u547D\u4EE4\uFF09").addOption("auto", "\u81EA\u52A8\uFF08\u6587\u4EF6\u53D8\u66F4\u89E6\u53D1\uFF09").setValue(this.plugin.settings.diarySyncMode || "manual").onChange(async (value) => {
        this.plugin.settings.diarySyncMode = value === "auto" ? "auto" : "manual";
        this.plugin.settings.enableDiaryAutoSync = this.plugin.settings.diarySyncMode === "auto";
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u65E5\u8BB0\u6587\u4EF6\u5939").setDesc("\u4F8B\u5982 Daily \u6216 journal/daily\uFF08\u76F8\u5BF9\u5E93\u8DEF\u5F84\uFF09").addText(
      (text) => text.setPlaceholder("Daily").setValue(this.plugin.settings.diaryFolder || "").onChange(async (value) => {
        this.plugin.settings.diaryFolder = this.plugin.normalizeFolderPath(value);
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u65E5\u8BB0\u6807\u9898\u683C\u5F0F\uFF08\u6B63\u5219\uFF09").setDesc("\u7528\u4E8E\u5339\u914D\u6587\u4EF6\u540D\uFF0C\u5982 ^\\d{4}-\\d{2}-\\d{2}$").addText(
      (text) => text.setPlaceholder("^\\d{4}-\\d{2}-\\d{2}$").setValue(this.plugin.settings.diaryTitlePattern || "").onChange(async (value) => {
        this.plugin.settings.diaryTitlePattern = value;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u4EC5\u540C\u6B65\u672C\u5730\u4ECA\u5929\u65E5\u8BB0").setDesc("\u5F00\u542F\u540E\u8981\u6C42\u6587\u4EF6\u540D\u7B49\u4E8E\u672C\u5730\u65E5\u671F\uFF08YYYY-MM-DD\uFF09\uFF0C\u5982 2026-03-02").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.onlySyncTodayDiary)).onChange(async (value) => {
        this.plugin.settings.onlySyncTodayDiary = Boolean(value);
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u542F\u7528\u611F\u60F3\u540C\u6B65").setDesc("\u540C\u6B65\u65E5\u8BB0\u4E2D\u7684\u611F\u60F3\u884C\u5230 LifeUp feeling \u63A5\u53E3").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.enableFeelingSync)).onChange(async (value) => {
        this.plugin.settings.enableFeelingSync = Boolean(value);
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u611F\u60F3\u884C\u524D\u7F00").setDesc("\u4F8B\u5982 > \u6216 >!\uFF1B\u8FDE\u7EED\u524D\u7F00\u884C\u4F1A\u5408\u5E76\u4E3A\u4E00\u6761\u611F\u60F3").addText(
      (text) => text.setPlaceholder(">").setValue(String(this.plugin.settings.feelingPrefix || "> ")).onChange(async (value) => {
        this.plugin.settings.feelingPrefix = value || "> ";
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u611F\u60F3\u91C7\u96C6\u6A21\u5F0F").setDesc("\u4EC5\u9650\u6709\u524D\u7F00\uFF0C\u6216\u4ECE\u524D\u7F00\u884C\u5F00\u59CB\u91C7\u96C6\u5230\u4E0B\u4E00\u4E2A\u7A7A\u884C").addDropdown(
      (dropdown) => dropdown.addOption("prefix-only", "\u4EC5\u9650\u6709\u524D\u7F00").addOption("prefix-until-blank", "\u524D\u7F00\u8D77\u59CB\uFF0C\u6301\u7EED\u5230\u4E0B\u4E00\u4E2A\u7A7A\u884C").setValue(this.plugin.settings.feelingCaptureMode || "prefix-only").onChange(async (value) => {
        this.plugin.settings.feelingCaptureMode = value === "prefix-until-blank" ? "prefix-until-blank" : "prefix-only";
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u611F\u60F3\u4E25\u683C\u7ED1\u5B9A\u6A21\u5F0F").setDesc("\u5F00\u542F\u540E\uFF1A\u611F\u60F3\u5FC5\u987B\u7D27\u8DDF\u4E8B\u9879\u5757\uFF08\u4E2D\u95F4\u65E0\u7A7A\u884C/\u666E\u901A\u6587\u672C\uFF09\u624D\u4F1A\u7ED1\u5B9A\u4E3A\u4E8B\u9879\u611F\u60F3").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.strictFeelingBinding)).onChange(async (value) => {
        this.plugin.settings.strictFeelingBinding = Boolean(value);
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "3) LifeUp \u2192 Obsidian\uFF08\u5199\u56DE\u65E5\u8BB0\uFF09" });
    new Setting(containerEl).setName("\u542F\u7528\u4ECE LifeUp \u5199\u5165\u65E5\u8BB0").setDesc("\u4ECE\u6307\u5B9A categoryId \u62C9\u53D6\u4EFB\u52A1\u5E76\u5199\u5165\u65E5\u8BB0\u56FA\u5B9A\u533A\u5757").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.enableTaskPullToDiary)).onChange(async (value) => {
        this.plugin.settings.enableTaskPullToDiary = Boolean(value);
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u5199\u5165\u89E6\u53D1\u6A21\u5F0F").setDesc("\u81EA\u52A8\uFF1A\u6253\u5F00\u5339\u914D\u65E5\u8BB0\u65F6\u5199\u5165\uFF1B\u624B\u52A8\uFF1A\u6309\u94AE/\u547D\u4EE4\u89E6\u53D1").addDropdown(
      (dropdown) => dropdown.addOption("auto", "\u81EA\u52A8\uFF08\u6253\u5F00\u65E5\u8BB0\u65F6\uFF09").addOption("manual", "\u624B\u52A8\uFF08\u6309\u94AE/\u547D\u4EE4\uFF09").setValue(this.plugin.settings.taskPullMode || "auto").onChange(async (value) => {
        this.plugin.settings.taskPullMode = value === "manual" ? "manual" : "auto";
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u62C9\u53D6\u4EFB\u52A1\u6E05\u5355 ID\uFF08categoryId\uFF09").setDesc("\u8C03\u7528 /tasks/{categoryId} \u5199\u5165\u65E5\u8BB0").addText(
      (text) => text.setPlaceholder("0").setValue(String(this.plugin.settings.pullTaskCategoryId)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.pullTaskCategoryId = Number.isFinite(parsed) ? parsed : 0;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u5199\u5165\u533A\u5757\u6807\u9898").setDesc("\u5199\u5165\u65E5\u8BB0\u7684\u6807\u9898\u6587\u672C\uFF0C\u5982 ## LifeUp \u5F85\u529E\uFF08\u81EA\u52A8\u5199\u5165\uFF09").addText(
      (text) => text.setPlaceholder("## LifeUp \u5F85\u529E\uFF08\u81EA\u52A8\u5199\u5165\uFF09").setValue(this.plugin.settings.pullSectionTitle || "").onChange(async (value) => {
        this.plugin.settings.pullSectionTitle = value;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "4) \u6570\u636E\u9762\u677F" });
    new Setting(containerEl).setName("\u542F\u7528\u5C5E\u6027\u67E5\u8BE2\uFF08query_skill\uFF09").setDesc("\u5F00\u542F\u540E\u8BFB\u53D6\u5C5E\u6027 ID 1~6 \u5E76\u663E\u793A\u5728\u6570\u636E\u9762\u677F").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.enableSkillQuery)).onChange(async (value) => {
        this.plugin.settings.enableSkillQuery = Boolean(value);
        await this.plugin.saveSettings();
        await this.plugin.refreshPanelView();
      })
    );
    new Setting(containerEl).setName("\u8BF7\u6C42\u8D85\u65F6\uFF08\u6BEB\u79D2\uFF09").setDesc("\u9ED8\u8BA4 10000").addText(
      (text) => text.setPlaceholder("10000").setValue(String(this.plugin.settings.timeoutMs)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.timeoutMs = Number.isFinite(parsed) ? parsed : 1e4;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u9762\u677F\u67E5\u8BE2\u7269\u54C1 ID").setDesc("\u7528\u4E8E\u5728\u9762\u677F\u4E2D\u67E5\u8BE2\u6307\u5B9A\u7269\u54C1\u62E5\u6709\u6570\uFF0C\u586B 0 \u5219\u4E0D\u67E5\u8BE2").addText(
      (text) => text.setPlaceholder("5").setValue(String(this.plugin.settings.goldItemId)).onChange(async (value) => {
        const parsed = Number(value);
        this.plugin.settings.goldItemId = Number.isFinite(parsed) ? parsed : 0;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "5) \u5B9E\u9A8C\u6027 AI \u914D\u7F6E" });
    new Setting(containerEl).setName("\u542F\u7528\u5B9E\u9A8C\u6027 AI \u529F\u80FD").setDesc("\u7528\u4E8E\u540E\u7EED AI \u81EA\u52A8\u8BC4\u4F30\u548C\u5EFA\u8BAE\u529F\u80FD").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.enableAiFeature)).onChange(async (value) => {
        this.plugin.settings.enableAiFeature = Boolean(value);
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("\u4F18\u5148\u4F7F\u7528\u7CFB\u7EDF\u94A5\u5319\u4E32\uFF08\u684C\u9762\uFF09").setDesc("\u684C\u9762\u7AEF\u4F18\u5148\u5199\u5165\u7CFB\u7EDF\u94A5\u5319\u4E32\uFF1B\u79FB\u52A8\u7AEF\u6216\u5931\u8D25\u65F6\u81EA\u52A8\u56DE\u9000 data.json").addToggle(
      (toggle) => toggle.setValue(Boolean(this.plugin.settings.useSystemKeychain)).onChange(async (value) => {
        this.plugin.settings.useSystemKeychain = Boolean(value);
        await this.plugin.saveSettings();
        await this.plugin.initKeytar();
      })
    );
    new Setting(containerEl).setName("AI API \u5730\u5740").setDesc("\u4F8B\u5982 OpenAI \u517C\u5BB9\u63A5\u53E3\u5730\u5740").addText(
      (text) => text.setPlaceholder("https://api.openai.com/v1/chat/completions").setValue(String(this.plugin.settings.aiApiBaseUrl || "")).onChange(async (value) => {
        this.plugin.settings.aiApiBaseUrl = value.trim() || DEFAULT_SETTINGS.aiApiBaseUrl;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("AI \u6A21\u578B").setDesc("\u4F8B\u5982 gpt-4o-mini").addText(
      (text) => text.setPlaceholder("gpt-4o-mini").setValue(String(this.plugin.settings.aiModel || "")).onChange(async (value) => {
        this.plugin.settings.aiModel = value.trim() || DEFAULT_SETTINGS.aiModel;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("AI System \u63D0\u793A\u8BCD\u6A21\u677F").setDesc("\u53D1\u9001\u7ED9\u6A21\u578B\u7684 system \u63D0\u793A\u8BCD\uFF0C\u53EF\u6309\u4F60\u7684\u504F\u597D\u8C03\u6574").addTextArea(
      (text) => text.setPlaceholder("\u4F60\u662F\u4EFB\u52A1\u5206\u6790\u52A9\u624B...").setValue(String(this.plugin.settings.aiSystemPromptTemplate || DEFAULT_AI_SYSTEM_PROMPT)).onChange(async (value) => {
        this.plugin.settings.aiSystemPromptTemplate = value || DEFAULT_AI_SYSTEM_PROMPT;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("AI User \u63D0\u793A\u8BCD\u6A21\u677F").setDesc("\u652F\u6301\u53D8\u91CF {{todoTitle}}\uFF0C\u4F8B\u5982\uFF1A\u5F85\u529E\u6807\u9898\uFF1A{{todoTitle}}").addTextArea(
      (text) => text.setPlaceholder("\u5F85\u529E\u6807\u9898\uFF1A{{todoTitle}}").setValue(String(this.plugin.settings.aiUserPromptTemplate || DEFAULT_AI_USER_PROMPT)).onChange(async (value) => {
        this.plugin.settings.aiUserPromptTemplate = value || DEFAULT_AI_USER_PROMPT;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("AI Skills \u5B9A\u4E49\uFF08JSON\uFF09").setDesc('\u7528\u4E8E\u7EA6\u675F skill_id \u7684\u53EF\u9009 ID/\u4E2A\u6570/\u8BF4\u660E\u3002\u683C\u5F0F: [{"id":1,"description":"\u4F53\u80FD"}]').addTextArea(
      (text) => text.setPlaceholder('[{"id":1,"description":"\u4F53\u80FD/\u5065\u5EB7"}]').setValue(String(this.plugin.settings.aiSkillDefinitionsJson || DEFAULT_AI_SKILLS_JSON)).onChange(async (value) => {
        this.plugin.settings.aiSkillDefinitionsJson = value || DEFAULT_AI_SKILLS_JSON;
        await this.plugin.saveSettings();
      })
    );
    new Setting(containerEl).setName("AI API Key").setDesc("\u8F93\u5165\u540E\u81EA\u52A8\u4FDD\u5B58\uFF1B\u684C\u9762\u4F18\u5148\u94A5\u5319\u4E32\uFF0C\u5931\u8D25\u81EA\u52A8\u56DE\u9000\u672C\u5730\u914D\u7F6E").addText((text) => {
      text.inputEl.type = "password";
      text.setPlaceholder("sk-...").setValue("").onChange(async (value) => {
        await this.plugin.setAiApiKey(value);
      });
    });
  }
};
module.exports = LifeUpTodoPlugin;
