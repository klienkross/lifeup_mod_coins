import { requestUrl, Notice } from 'obsidian';

/**
 * LifeUp API 调用层。
 * 所有与 LifeUp 代理/Cloud 的 HTTP 通信集中在此。
 */
export class LifeUpApi {
	constructor(settingsGetter) {
		this._settings = settingsGetter;
	}

	get settings() {
		return this._settings();
	}

	// ── URL 构建 ──

	resolveProxyBaseUrl() {
		let raw = (this.settings.baseUrl || '').trim();
		if (!raw) raw = 'http://localhost:8080';
		if (!/^https?:\/\//i.test(raw)) raw = `http://${raw}`;
		return raw.replace(/\/+$/, '');
	}

	validateProxyBaseUrl(rawValue) {
		const value = (rawValue || '').trim();
		if (!value) {
			return { ok: false, message: '请填写云人升代理地址，例如 http://192.168.1.10:8080' };
		}

		let normalized = value;
		if (!/^https?:\/\//i.test(normalized)) normalized = `http://${normalized}`;

		try {
			const parsed = new URL(normalized);
			if (!parsed.hostname) {
				return { ok: false, message: '地址缺少主机/IP。' };
			}
			if (!parsed.port) {
				return { ok: false, message: '建议包含端口，例如 :8080。' };
			}
			if (parsed.pathname && parsed.pathname !== '/' && parsed.pathname !== '') {
				return { ok: false, message: '只填写基础地址，不要包含路径。示例：192.168.1.10:8080' };
			}
			return { ok: true, message: '地址格式有效。' };
		} catch (_) {
			return { ok: false, message: '地址格式无效。示例：192.168.1.10:8080' };
		}
	}

	// ── 请求 ──

	async callLifeUpApi(targetUrl) {
		const encoded = encodeURIComponent(targetUrl);
		const baseUrl = this.resolveProxyBaseUrl();
		const proxyUrl = `${baseUrl}/api/contentprovider?url=${encoded}`;
		return await this._request(proxyUrl);
	}

	async callLifeUpCloud(path) {
		const baseUrl = this.resolveProxyBaseUrl();
		const normalizedPath = path.startsWith('/') ? path : `/${path}`;
		return await this._request(`${baseUrl}${normalizedPath}`);
	}

	async querySimple(key, extraParams = {}) {
		const params = new URLSearchParams({ key });
		for (const [k, v] of Object.entries(extraParams)) {
			if (v != null && String(v) !== '') {
				params.append(k, String(v));
			}
		}
		const apiUrl = `lifeup://api/query?${params.toString()}`;
		return await this.callLifeUpApi(apiUrl);
	}

	// ── 内部 ──

	async _request(url) {
		const res = await requestUrl({
			url,
			method: 'GET',
			throw: false,
			timeout: Number(this.settings.timeoutMs) || 10000,
		});

		if (res.status < 200 || res.status >= 300) {
			throw new Error(`HTTP ${res.status}`);
		}

		if (res.json != null) {
			return this._unwrapCloudResponse(res.json);
		}

		if (res.text) {
			try {
				return this._unwrapCloudResponse(JSON.parse(res.text));
			} catch (_) {
				return { raw: res.text };
			}
		}

		return {};
	}

	_unwrapCloudResponse(payload) {
		if (!payload || typeof payload !== 'object') {
			return payload;
		}

		const hasCloudEnvelope = Object.prototype.hasOwnProperty.call(payload, 'code')
			&& Object.prototype.hasOwnProperty.call(payload, 'data')
			&& Array.isArray(payload.data);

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
			if (single && typeof single === 'object' && Object.prototype.hasOwnProperty.call(single, 'result')) {
				return single.result;
			}
			return single;
		}

		return items.map((item) => {
			if (item && typeof item === 'object' && Object.prototype.hasOwnProperty.call(item, 'result')) {
				return item.result;
			}
			return item;
		});
	}
}

// ── 工具函数 ──

/** 从对象中按优先级读取第一个有效数字字段 */
export function readNumberField(source, keys, fallback = null) {
	if (!source || typeof source !== 'object') {
		return fallback;
	}
	for (const key of keys) {
		if (source[key] == null) {
			continue;
		}
		const num = Number(source[key]);
		if (Number.isFinite(num)) {
			return num;
		}
	}
	return fallback;
}

export function sanitizeNumber(value, fallback) {
	const n = Number(value);
	return Number.isFinite(n) ? n : fallback;
}

export function notifyError(prefix, err) {
	const message = err instanceof Error ? err.message : String(err);
	const text = `${prefix}${message}`;
	new Notice(text);
	console.error(`[lifeup-todo-plugin] ${text}`, err);
	return text;
}
