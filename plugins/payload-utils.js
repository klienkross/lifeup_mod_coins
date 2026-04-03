"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readNumberField = readNumberField;
exports.extractFirstNumber = extractFirstNumber;
exports.normalizeTaskListPayload = normalizeTaskListPayload;
exports.parseSubTasksValue = parseSubTasksValue;
function readNumberField(source, keys, fallback = null) {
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
function extractFirstNumber(source, keys) {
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
function normalizeTaskListPayload(payload) {
    if (Array.isArray(payload)) {
        return payload;
    }
    if (payload && typeof payload === 'object') {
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
    if (typeof subTasksValue === 'string' && subTasksValue.trim()) {
        try {
            const parsed = JSON.parse(subTasksValue);
            return Array.isArray(parsed) ? parsed : [];
        }
        catch (_) {
            return [];
        }
    }
    return [];
}
