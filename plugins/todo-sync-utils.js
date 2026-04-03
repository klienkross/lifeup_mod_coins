"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIFEUP_GID_MARKER_REGEX = void 0;
exports.buildTodoNodeSignature = buildTodoNodeSignature;
exports.buildTaskGidKey = buildTaskGidKey;
exports.extractLifeUpGidFromLine = extractLifeUpGidFromLine;
exports.stripLifeUpGidMarker = stripLifeUpGidMarker;
exports.appendLifeUpGidMarkerToTodoLine = appendLifeUpGidMarkerToTodoLine;
exports.LIFEUP_GID_MARKER_REGEX = /\s*<!--\s*LIFEUP_GID:(\d+)\s*-->\s*$/i;
function buildTodoNodeSignature(node) {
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
function buildTaskGidKey(gid) {
    const n = Number(gid);
    if (!Number.isFinite(n) || n <= 0) {
        return null;
    }
    return `gid:${Math.round(n)}`;
}
function extractLifeUpGidFromLine(lineText) {
    const match = String(lineText || '').match(exports.LIFEUP_GID_MARKER_REGEX);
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
    return String(lineText || '').replace(exports.LIFEUP_GID_MARKER_REGEX, '').trimEnd();
}
function appendLifeUpGidMarkerToTodoLine(lineText, gid) {
    const n = Number(gid);
    if (!Number.isFinite(n) || n <= 0) {
        return String(lineText || '');
    }
    const cleaned = stripLifeUpGidMarker(lineText);
    return `${cleaned} <!-- LIFEUP_GID:${Math.round(n)} -->`;
}
