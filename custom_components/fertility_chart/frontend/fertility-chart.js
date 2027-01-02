// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function C(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function re(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var oe = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function Y(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function i(e) {
	return function(e) {
		let t = Object.getOwnPropertyDescriptor(e, "shape");
		return t?.get ? t.get.raw : t?.value;
	}(e._zod.def) ?? e._zod.def.shape;
}
function a(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return Y(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function o(e, t, n) {
	t in e ? Y(e, t, n) : e[t] = n;
}
function s(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
var c = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function l(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var u = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function d(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function f(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function p(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function m(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function h(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function g(e) {
	return typeof e == "string" ? e : e?.message;
}
function ee(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function _(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function v(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : g(e.inst?._zod.def?.error?.(e)) ?? g(a?.(e)) ?? g(t?.error?.(e)) ?? g(n.customError?.(e)) ?? g(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
function y(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function te(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : y(this, t, n.bind(this));
		},
		set(e) {
			y(this, t, e);
		}
	});
}
var b, x = !1, ne = {
	configurable: !0,
	get() {
		x = !0;
	}
};
function S(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && b !== e._zod ? b = void 0 : (b = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, ne);
			let e = x;
			x = !1;
			try {
				let r = n(this);
				return x ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), x ||= e, r;
			} catch (n) {
				throw delete this[t], x ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var e, w = {
	value: void 0,
	enumerable: !1
}, T = "captureStackTrace" in Error ? Error : null;
/*@__NO_SIDE_EFFECTS__*/
function t(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			w.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", w);
			} finally {
				w.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), o) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			o.has(i) || (o.add(i), function(e, t) {
				for (let n in t) {
					let r = Object.getOwnPropertyDescriptor(t, n);
					r.get ? Object.defineProperty(e, n, {
						...r,
						enumerable: !1
					}) : te(e, n, r.value);
				}
			}(i, a));
		}
		let s = u.prototype;
		for (let e in s) Object.prototype.hasOwnProperty.call(s, e) && (e in n || (n[e] = s[e].bind(n)));
	}
	let c = r?.Parent ?? Object;
	class l extends c {}
	function u(e) {
		let t = r?.Parent ? function(e) {
			let t = T;
			if (t) {
				let n = t.stackTraceLimit;
				if (typeof n == "number") {
					try {
						t.stackTraceLimit = 0;
					} catch {
						return T = null, new e();
					}
					try {
						return new e();
					} finally {
						t.stackTraceLimit = n;
					}
				}
			}
			return new e();
		}(l) : this;
		s(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(l, "name", { value: e }), Object.defineProperty(u, "init", { value: s }), Object.defineProperty(u, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(u, "name", { value: e }), u;
}
var E = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
};
(e = globalThis).__zod_globalConfig ?? (e.__zod_globalConfig = {});
var D = globalThis.__zod_globalConfig;
function O(e) {
	return e && Object.assign(D, e), D;
}
var ie = {
	get: 
	// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
	function() {
		let e = this._zod;
		return e.message ??= JSON.stringify(e.def, re, 2), e.message;
	},
	set: function(e) {
		this._zod.message = e;
	},
	enumerable: !0,
	configurable: !0
}, k = {
	value: void 0,
	enumerable: !1
}, ae = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), n = /* @__PURE__ */ t("$ZodError", (e, t) => {
	e.name = "$ZodError", k.value = t, Object.defineProperty(e, "issues", k), k.value = void 0, Object.defineProperty(e, "message", ie);
	let n = Object.getPrototypeOf(e);
	ae.has(n) || (ae.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
}, void 0, { Parent: Error }), se = /* @__PURE__*/ ((e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new E();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => v(e, o, O())));
			throw c(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(n), ce = /* @__PURE__*/ ((e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => v(e, o, O())));
			throw c(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(n), le = /* @__PURE__*/ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new E();
	return a.issues.length ? ue(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(n);
function ue(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => v(e, n, O()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var de = /* @__PURE__*/ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? ue(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(n), 
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/regexes.js
et = /^[\s\S]{0,}$/, tt = /^-?\d+(?:\.\d+)?$/, nt = /^(?:true|false)$/i, 
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/versions.js
rt = {
	major: 4,
	minor: 6,
	patch: 7
}, 
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/schemas.js
A = /*@__PURE__*/ t("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = rt;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = p(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (m(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new E();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (_(t.issues, n, e), i ||= p(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					_(t.issues, n, e), i ||= p(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (p(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new E();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new E();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return function(e, t, n) {
			return y(e, t, n, !1);
		}(this, "~standard", function(e) {
			return {
				validate: (t) => {
					let n = { async: !1 };
					try {
						let r = e._zod.run({
							value: t,
							issues: []
						}, n);
						if (!(r instanceof Promise)) return it(r, n);
					} catch {}
					return at(e, t);
				},
				vendor: "zod",
				version: 1
			};
		}(this));
	},
	set "~standard"(e) {
		y(this, "~standard", e);
	}
}), it = (e, t) => e.issues.length ? { issues: e.issues.map((e) => v(e, t, O())) } : { value: e.value };
async function at(e, t) {
	let n = { async: !0 };
	return it(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
var ot = /*@__PURE__*/ t("$ZodString", (e, t) => {
	A.init(e, t), e._zod.pattern = t.pattern ?? et, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), st = /*@__PURE__*/ t("$ZodNumber", (e, t) => {
	A.init(e, t), e._zod.pattern = tt, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), ct = /*@__PURE__*/ t("$ZodBoolean", (e, t) => {
	A.init(e, t), e._zod.pattern = nt, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), lt = (e) => Array.isArray(e) ? e.length : -1;
function j(e, t, n) {
	e.issues.length && t.issues.push(...h(n, e.issues)), t.value[n] = e.value;
}
var ut = /*@__PURE__*/ t("$ZodArray", (e, t) => {
	A.init(e, t);
	let n = D.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => j(t, r, e)));
			else if (j(c, r, e), s && c.issues.length !== 0 && p(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, function(e, t) {
		let n = ee(e._zod.def.checks);
		if (!n.length) return;
		let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
		e._zod.parse = (n, a) => {
			let o = t(n.value);
			if (o > r && !a?.skipChecks && a?.direction !== "backward") {
				for (let [t, r] of ee(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
					let t = n.issues.length;
					return r._zod.check(n), n.issues[t].continue = !1, _(n.issues, t, e), n;
				}
			}
			return i(n, a);
		};
	}(e, lt);
});
function M(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...h(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var dt = [], en = /*@__PURE__*/ t("$ZodObject", (e, t) => {
	A.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = function(e) {
		return new oe(e);
	}(() => function(e) {
		let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : dt, i = r.length ? [...t, ...r] : t;
		for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
		let a = function(e) {
			return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
		}(e.shape);
		return {
			...e,
			allKeys: i,
			symbolKeys: r,
			keySet: new Set(t),
			numKeys: t.length,
			optionalKeys: new Set(a)
		};
	}(t));
	S(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || Y(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = l, o = t.catchall, s, c = D.memoizer;
	c?.attach(e), e._zod.parse = (t, n) => {
		s ??= i.value;
		let r = t.value;
		if (!a(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = c ? c.alloc(e, t, {}, n) : {};
		let l = [], u = s.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of s.allKeys) {
			if (d && t.issues.length !== f) {
				if (p(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => M(n, t, e, r, a, o))) : M(s, t, e, r, a, o);
		}
		return o ? function(e, t, n, r, i, a, o) {
			let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, m = 0;
			for (let i in t) {
				if (o && n.issues.length !== m) {
					if (p(n, m)) break;
					m = n.issues.length;
				}
				if (c.has(i)) continue;
				if (i === "__proto__") {
					u === "never" && s.push(i);
					continue;
				}
				if (u === "never") {
					s.push(i);
					continue;
				}
				let a = l.run({
					value: t[i],
					issues: []
				}, r);
				a instanceof Promise ? e.push(a.then((e) => M(e, n, i, t, d, f))) : M(a, n, i, t, d, f);
			}
			return s.length && n.issues.push({
				code: "unrecognized_keys",
				keys: s,
				input: t,
				inst: a,
				continue: !0
			}), e.length ? Promise.all(e).then(() => n) : n;
		}(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), tn = /*@__PURE__*/ t("$ZodEnum", (e, t) => {
	A.init(e, t);
	let n = C(t.entries), r = new Set(n);
	e._zod.values = r, S(e, "pattern", (e) => {
		let t = C(e.def.entries).filter((e) => u.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => e.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), nn = /*@__PURE__*/ t("$ZodNullable", (e, t) => {
	A.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin), S(e, "optout", (e) => e.def.innerType._zod.optout), S(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${function(e) {
			let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
			return e.slice(t, n);
		}(t.source)}|null)$`) : void 0;
	}), S(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
});
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function N(e) {
	return e.checks &&= [...e.checks], e;
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/mini/schemas.js
var P = /*@__PURE__*/ t("ZodMiniType", (e, t) => {
	if (!e._zod) throw Error("Uninitialized schema in ZodMiniType.");
	A.init(e, t), e.def = t, e.type = t.type;
}, {
	get with() {
		return this.check;
	},
	set with(e) {
		y(this, "with", e);
	},
	parse(e, t) {
		return se(this, e, t, { callee: this.parse });
	},
	parseAsync(e, t) {
		return ce(this, e, t, { callee: this.parseAsync });
	},
	safeParse(e, t) {
		return le(this, e, t);
	},
	safeParseAsync(e, t) {
		return de(this, e, t);
	},
	check(...e) {
		let t = this.def;
		return this.clone({
			...t,
			checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
				check: e,
				def: { check: "custom" },
				onattach: []
			} } : e)]
		}, { parent: !0 });
	},
	clone(e, t) {
		return d(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	}
}), rn = /*@__PURE__*/ t("ZodMiniString", (e, t) => {
	ot.init(e, t), P.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function F(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(N({
			type: "string",
			...f(t)
		}));
	}(rn, e);
}
var an = /*@__PURE__*/ t("ZodMiniNumber", (e, t) => {
	st.init(e, t), P.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function I(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(N({
			type: "number",
			checks: [],
			...f(t)
		}));
	}(an, e);
}
var on = /*@__PURE__*/ t("ZodMiniBoolean", (e, t) => {
	ct.init(e, t), P.init(e, t);
}), sn = /*@__PURE__*/ t("ZodMiniArray", (e, t) => {
	ut.init(e, t), P.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function L(e, t) {
	return new sn({
		type: "array",
		element: e,
		...f(t)
	});
}
var cn = /*@__PURE__*/ t("ZodMiniObject", (e, t) => {
	en.init(e, t), P.init(e, t), function(e, t, n, r) {
		let i = function(e, t) {
			let n = Object.getPrototypeOf(e);
			return t in n ? void 0 : n;
		}(e, t);
		i && Object.defineProperty(i, t, {
			configurable: !0,
			get() {
				let e = {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: void 0
				};
				return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
			},
			set(e) {
				Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: e
				});
			}
		});
	}(e, "shape", (e) => e._zod.def.shape, !1);
});
// @__NO_SIDE_EFFECTS__
function R(e, t) {
	return new cn({
		type: "object",
		shape: e ?? {},
		...f(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ln(e, t) {
	return function(e, t) {
		if (!function(e) {
			if (l(e) === !1) return !1;
			let t = e.constructor;
			if (t === void 0 || typeof t != "function") return !0;
			let n = t.prototype;
			return l(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
		}(t)) throw Error("Invalid input to extend: expected a plain object");
		let n = e._zod.def.checks;
		if (n && n.length > 0) {
			let n = i(e);
			for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
		}
		return d(e, s(e._zod.def, { shape: function(e, t) {
			let n = {};
			return function(e, t, n, r) {
				let s = i(t);
				for (let r of n) {
					let n = Object.getOwnPropertyDescriptor(s, r);
					n.enumerable && (n.get ? a(e, r, () => t._zod.def.shape[r]) : o(e, r, n.value));
				}
			}(n, e, Reflect.ownKeys(i(e))), function(e, t) {
				for (let n of Reflect.ownKeys(t)) {
					let r = Object.getOwnPropertyDescriptor(t, n);
					r.enumerable && (r.get ? a(e, n, () => t[n]) : o(e, n, r.value));
				}
			}(n, t), n;
		}(e, t) }));
	}(e, t);
}
var un = /*@__PURE__*/ t("ZodMiniEnum", (e, t) => {
	tn.init(e, t), P.init(e, t), e.options = [...e._zod.values];
});
// @__NO_SIDE_EFFECTS__
function z(e, t) {
	return new un({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...f(t)
	});
}
var dn = /*@__PURE__*/ t("ZodMiniNullable", (e, t) => {
	nn.init(e, t), P.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function B(e) {
	return new dn({
		type: "nullable",
		innerType: e
	});
}
// src/chart/models.ts
var V = class e {
	static dayType = /* @__PURE__ */ z([
		"peak",
		"menses",
		"yellow_plus",
		"peak_plus",
		"yellow",
		"peak_type",
		"other_mucus",
		"normal"
	]);
	static stamp = /* @__PURE__ */ z([
		"red",
		"green",
		"green_baby",
		"white_baby",
		"yellow",
		"yellow_baby"
	]);
	static reason = /* @__PURE__ */ z([
		"flow",
		"other_bleeding",
		"dry",
		"peak_day",
		"peak_type_mucus",
		"other_mucus",
		"marked_yellow",
		"count_peak",
		"count_peak_type",
		"count_mucus",
		"count_bleeding",
		"count_marked"
	]);
	static observation = /* @__PURE__ */ R({
		type: /* @__PURE__ */ F(),
		frequency: /* @__PURE__ */ F(),
		menses: /* @__PURE__ */ F(),
		pain: /* @__PURE__ */ F(),
		intercourse: /* @__PURE__ */ F(),
		peak: /* @__PURE__ */ F(),
		notes: /* @__PURE__ */ F()
	});
	static day = /* @__PURE__ */ ln(e.observation, {
		date: /* @__PURE__ */ F(),
		cycle_day: /* @__PURE__ */ I(),
		day_type: /* @__PURE__ */ B(e.dayType),
		stamp: /* @__PURE__ */ B(e.stamp),
		stamp_reason: /* @__PURE__ */ B(e.reason)
	});
	static summary = /* @__PURE__ */ R({
		start: /* @__PURE__ */ F(),
		length: /* @__PURE__ */ I(),
		menses_days: /* @__PURE__ */ I(),
		intercourse_count: /* @__PURE__ */ I(),
		peak_days: /* @__PURE__ */ I(),
		final_peak_day: /* @__PURE__ */ B(/* @__PURE__ */ I()),
		days_post_peak: /* @__PURE__ */ B(/* @__PURE__ */ I())
	});
	static cycle = /* @__PURE__ */ ln(e.summary, { days: /* @__PURE__ */ L(e.day) });
	static revision = /* @__PURE__ */ R({
		recorded_at: /* @__PURE__ */ F(),
		observation: /* @__PURE__ */ B(e.observation)
	});
	static outlook = /* @__PURE__ */ R({
		fertility: /* @__PURE__ */ B(/* @__PURE__ */ z([
			"fertile",
			"infertile_at_end_of_day",
			"marked_yellow",
			"unclear"
		])),
		fertility_text: /* @__PURE__ */ B(/* @__PURE__ */ F()),
		missing_days: /* @__PURE__ */ L(/* @__PURE__ */ F()),
		menses: /* @__PURE__ */ B(/* @__PURE__ */ R({
			earliest: /* @__PURE__ */ F(),
			latest: /* @__PURE__ */ F(),
			from_peak: /* @__PURE__ */ function(e) {
				return /* @__PURE__ */ function(e, t) {
					return new e({
						type: "boolean",
						...f(t)
					});
				}(on, e);
			}(),
			cycles: /* @__PURE__ */ I()
		})),
		concerns: /* @__PURE__ */ L(/* @__PURE__ */ R({
			key: /* @__PURE__ */ F(),
			text: /* @__PURE__ */ F()
		}))
	});
	static overview = /* @__PURE__ */ R({
		today: /* @__PURE__ */ F(),
		outlook: e.outlook,
		colors: /* @__PURE__ */ z(["stamps", "day_types"]),
		cycles: /* @__PURE__ */ L(e.summary),
		review: /* @__PURE__ */ L(/* @__PURE__ */ R({
			date: /* @__PURE__ */ F(),
			field: /* @__PURE__ */ F(),
			value: /* @__PURE__ */ F()
		}))
	});
	static cyclePage = /* @__PURE__ */ R({
		total: /* @__PURE__ */ I(),
		cycles: /* @__PURE__ */ L(e.cycle)
	});
	static dayRecord = /* @__PURE__ */ R({
		observation: e.observation,
		history: /* @__PURE__ */ L(e.revision)
	});
}, 
// src/chart/chart-client.ts
er = 50, tr = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async overview() {
		return V.overview.parse(await this.#n("overview"));
	}
	async newestCycles(e) {
		let t = [], n = 1e400;
		for (; t.length < Math.min(e, n);) {
			let r = Math.min(er, e - t.length), i = V.cyclePage.parse(await this.#n("cycles", {
				offset: t.length,
				limit: r
			}));
			if (n = i.total, t.push(...i.cycles), i.cycles.length === 0) break;
		}
		return {
			total: n,
			cycles: t
		};
	}
	async day(e) {
		return V.dayRecord.parse(await this.#n("day", { date: e }));
	}
	async saveDay(e, t) {
		await this.#n("save_day", {
			date: e,
			changes: t
		});
	}
	async startCycle(e) {
		await this.#n("start_cycle", { date: e });
	}
	async subscribe(e) {
		return this.#e.connection.subscribeMessage(e, this.#r("subscribe"));
	}
	async #n(e, t = {}) {
		return this.#e.connection.sendMessagePromise(this.#r(e, t));
	}
	#r(e, t = {}) {
		return {
			type: `fertility_chart/${e}`,
			...this.#t === void 0 ? {} : { entry_id: this.#t },
			...t
		};
	}
}, 
// src/chart/code-text.ts
nr = class e {
	base;
	parts;
	#e;
	constructor(e, t, n) {
		this.#e = e, this.base = t, this.parts = n;
	}
	static split(t, n) {
		let r = t.codes.map(({ code: e }) => e).toSorted((e, t) => t.length - e.length), i = new Set(t.parts.map(({ code: e }) => e));
		for (let a of [...r, ""]) {
			let r = Array.from(n.slice(a.length));
			if (n.startsWith(a) && r.every((e) => i.has(e))) return new e(t, a, new Set(r));
		}
		return new e(t, "", /* @__PURE__ */ new Set());
	}
	withBase(e) {
		return this.#t(this.base === e ? "" : e, this.parts);
	}
	withPart(e) {
		let t = new Set(this.parts);
		return t.delete(e) || t.add(e), this.#t(this.base, t);
	}
	#t(e, t) {
		return e + this.#e.parts.map(({ code: e }) => e).filter((e) => t.has(e)).join("");
	}
}, 
// src/chart/fields.ts
H = [
	{
		key: "type",
		label: "Mucus",
		codes: [
			{
				code: "0",
				term: "Dry"
			},
			{
				code: "2",
				term: "Damp"
			},
			{
				code: "2W",
				term: "Wet"
			},
			{
				code: "4",
				term: "Shiny"
			},
			{
				code: "6",
				term: "Sticky"
			},
			{
				code: "8",
				term: "Tacky"
			},
			{
				code: "10",
				term: "Stretchy"
			},
			{
				code: "10DL",
				term: "Damp, Lubricative"
			},
			{
				code: "10SL",
				term: "Shiny, Lubricative"
			},
			{
				code: "10WL",
				term: "Wet, Lubricative"
			}
		],
		parts: [
			{
				code: "B",
				term: "Brown"
			},
			{
				code: "G",
				term: "Gummy"
			},
			{
				code: "P",
				term: "Pasty"
			},
			{
				code: "R",
				term: "Red"
			},
			{
				code: "Y",
				term: "Yellow"
			},
			{
				code: "C",
				term: "Cloudy"
			},
			{
				code: "K",
				term: "Clear"
			},
			{
				code: "L",
				term: "Lubricative"
			}
		],
		partsFollow: [
			"6",
			"8",
			"10"
		]
	},
	{
		key: "frequency",
		label: "Frequency",
		codes: [
			{
				code: "x1",
				term: "Once"
			},
			{
				code: "x2",
				term: "Twice"
			},
			{
				code: "x3",
				term: "Three Times"
			},
			{
				code: "AD",
				term: "All Day"
			}
		],
		parts: []
	},
	{
		key: "menses",
		label: "Bleeding",
		codes: [
			{
				code: "H",
				term: "Heavy"
			},
			{
				code: "M",
				term: "Moderate"
			},
			{
				code: "L",
				term: "Light"
			},
			{
				code: "VL",
				term: "Very Light"
			}
		],
		parts: [{
			code: "B",
			term: "Brown"
		}]
	},
	{
		key: "pain",
		label: "Pain",
		codes: [{
			code: "RAP",
			term: "Right abdominal pain"
		}, {
			code: "LAP",
			term: "Left abdominal pain"
		}],
		parts: []
	},
	{
		key: "intercourse",
		label: "Intercourse",
		codes: [
			{
				code: "I",
				term: "Intercourse"
			},
			{
				code: "(I)",
				term: "Protected"
			},
			{
				code: "[I]",
				term: "Withdrawal"
			},
			{
				code: "[(I)]",
				term: "Protected and Withdrawal"
			}
		],
		parts: []
	},
	{
		key: "peak",
		label: "Peak",
		codes: [
			{
				code: "P",
				term: "Peak Day"
			},
			{
				code: "1",
				term: "First day after Peak"
			},
			{
				code: "2",
				term: "Second day after Peak"
			},
			{
				code: "3",
				term: "Third day after Peak"
			},
			{
				code: "Y",
				term: "Yellow stamp"
			},
			{
				code: "Y1",
				term: "Yellow stamp, count 1"
			},
			{
				code: "Y2",
				term: "Yellow stamp, count 2"
			},
			{
				code: "Y3",
				term: "Yellow stamp, count 3"
			}
		],
		parts: []
	}
], rr = {
	peak: "Peak",
	menses: "Menses",
	yellow_plus: "Yellow+",
	peak_plus: "Peak+",
	yellow: "Yellow",
	peak_type: "Peak Type",
	other_mucus: "Other Mucus",
	normal: "Normal"
}, U = {
	red: {
		name: "Red",
		meaning: "Bleeding"
	},
	green: {
		name: "Green",
		meaning: "Dry"
	},
	green_baby: {
		name: "Green Baby",
		meaning: "Dry, in a Count"
	},
	white_baby: {
		name: "White Baby",
		meaning: "Mucus"
	},
	yellow: {
		name: "Yellow",
		meaning: "Marked Y"
	},
	yellow_baby: {
		name: "Yellow Baby",
		meaning: "Marked Y, in a Count"
	}
}, ir = {
	flow: "flow that begins the cycle",
	other_bleeding: "bleeding outside the flow, which starts a count",
	dry: "dry",
	peak_day: "marked Peak, which starts a count",
	peak_type_mucus: "peak-type mucus",
	other_mucus: "other mucus",
	marked_yellow: "marked yellow",
	count_peak: "in the count after Peak",
	count_peak_type: "in a count after peak-type mucus",
	count_mucus: "in a count after three or more mucus days",
	count_bleeding: "in a count after unusual bleeding",
	count_marked: "in the count that you marked"
}, 
// src/shared/elements.ts
ar = "http://www.w3.org/2000/svg", W = class e {
	static html(t, n = {}, ...r) {
		let i = document.createElement(t);
		return Object.assign(i, n.properties), e.#e(i, n, r), i;
	}
	static styled(t, n, ...r) {
		let i = e.html(t, {}, ...r);
		return i.className = n, i;
	}
	static button(t, n, r = {}) {
		return e.html("button", {
			...r,
			on: {
				...r.on,
				click: n
			}
		}, t);
	}
	static svg(t, n = {}, ...r) {
		let i = document.createElementNS(ar, t);
		for (let [e, t] of Object.entries(n)) i.setAttribute(e, String(t));
		return e.#t(i, r), i;
	}
	static #e(t, n, r) {
		for (let [e, r] of Object.entries(n.attributes ?? {})) t.setAttribute(e, r);
		for (let [e, r] of Object.entries(n.on ?? {})) t.addEventListener(e, r);
		e.#t(t, r);
	}
	static #t(e, t) {
		e.append(...t.filter((e) => e !== null));
	}
}, 
// src/chart/guide.ts
or = class {
	static render(...e) {
		return W.html("details", { properties: { className: "guide" } }, W.styled("summary", "muted small", "Guide"), ...H.map(({ label: e, codes: t, parts: n }) => W.styled("div", "small guide-field", W.html("strong", {}, e), ...[...t, ...n].map(({ code: e, term: t }) => W.html("span", {}, W.html("code", {}, e), ` ${t}`)))), ...e);
	}
}, 
// src/chart/recorded.ts
G = class {
	static filled(e) {
		let t = H.filter(({ key: t }) => e[t] !== "").map(({ key: t, label: n }) => `${n} ${e[t]}`);
		return e.notes === "" ? t : [...t, `Notes ${e.notes}`];
	}
	static label(e) {
		return H.find((t) => t.key === e)?.label ?? e;
	}
}, 
// src/shared/dates.ts
sr = 864e5, K = class {
	static add(e, t) {
		return new Date(Date.parse(e) + t * sr).toISOString().slice(0, 10);
	}
	static local(e) {
		let t = e.getTimezoneOffset() * 6e4;
		return new Date(e.getTime() - t).toISOString().slice(0, 10);
	}
	static between(e, t) {
		return (Date.parse(t) - Date.parse(e)) / sr;
	}
}, cr = class {
	#e;
	#t;
	#n = /* @__PURE__ */ new Map();
	constructor(e) {
		this.#t = e, this.#e = e.locale?.language ?? "en";
	}
	format(e, t) {
		let n = JSON.stringify(t), r = this.#n.get(n) ?? new Intl.DateTimeFormat(this.#e, {
			timeZone: "UTC",
			...t
		});
		return this.#n.set(n, r), r.format(new Date(e));
	}
	long(e) {
		return this.format(e, {
			weekday: "short",
			year: "numeric",
			month: "short",
			day: "numeric"
		});
	}
	short(e) {
		return this.format(e, {
			month: "numeric",
			day: "numeric"
		});
	}
	moment(e) {
		let t = this.#t.locale?.time_format, n = this.#t.config?.time_zone;
		return new Intl.DateTimeFormat(this.#e, {
			dateStyle: "medium",
			timeStyle: "short",
			...t === "12" || t === "24" ? { hour12: t === "12" } : {},
			...n === void 0 ? {} : { timeZone: n }
		}).format(new Date(e));
	}
}, 
// src/card/failure.ts
q = class e {
	static #e = /* @__PURE__ */ R({ message: /* @__PURE__ */ F() });
	static message(t) {
		let n = e.#e.safeParse(t);
		return n.success ? n.data.message : "The chart cannot be loaded";
	}
	static element(e) {
		let t = document.createElement("p");
		return t.className = "error", t.setAttribute("role", "alert"), t.textContent = e, t;
	}
}, 
// src/card/style.ts
lr = "\n  :host { display: block; }\n  ha-card { padding: 16px; }\n  h2 { font-size: 1.15rem; font-weight: 500; margin: 0 0 12px; }\n  button, input, textarea { font: inherit; color: var(--primary-text-color); }\n  button {\n    min-height: 40px; min-width: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer;\n    border: 1px solid var(--divider-color); background: var(--card-background-color);\n  }\n  button:focus-visible, input:focus-visible, textarea:focus-visible, .day:focus-visible {\n    outline: 2px solid var(--primary-color); outline-offset: 1px;\n  }\n  button[aria-pressed=\"true\"], button.primary {\n    background: var(--primary-color); border-color: var(--primary-color);\n    color: var(--text-primary-color, #fff);\n  }\n  [hidden] { display: none !important; }\n  button:disabled { opacity: .5; cursor: default; }\n  input, textarea {\n    box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: 10px;\n    background: var(--card-background-color); padding: 8px 10px;\n  }\n  textarea { width: 100%; min-height: 60px; resize: vertical; }\n  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n  .between { justify-content: space-between; }\n  .muted { color: var(--secondary-text-color); }\n  .small { font-size: .85rem; }\n  .error { color: var(--error-color); margin: 8px 0 0; }\n  .field { margin-top: 14px; }\n  .field-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }\n  .field-head input { width: 96px; min-height: 0; padding: 4px 10px; text-align: right; }\n  .chips { display: flex; flex-wrap: wrap; gap: 6px; }\n  .parts { margin-top: 8px; padding-left: 10px; border-left: 2px solid var(--divider-color); }\n  .actions { margin-top: 16px; }\n  .quick { width: 100%; }\n  .guide-field { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-top: 8px; }\n  .guide-field strong { flex-basis: 100%; font-weight: 500; }\n  .version { margin: 8px 0; flex-wrap: nowrap; }\n  .strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 8px; }\n  .strip-day, .tile {\n    display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 0;\n    min-width: 0; font-size: .75rem; white-space: nowrap;\n  }\n  .strip-day[aria-pressed=\"true\"], .tile[aria-pressed=\"true\"] {\n    background: none; color: inherit; box-shadow: 0 0 0 2px var(--primary-color);\n  }\n  .mark, .stamp {\n    display: grid; place-items: center; color: #000; font-weight: 600;\n    border-radius: 6px; box-shadow: inset 0 0 0 1px var(--divider-color);\n  }\n  .mark { width: 26px; height: 26px; }\n  .stamp { width: 100%; height: 34px; font-size: .9rem; }\n  .mark.none, .stamp.none { color: var(--primary-text-color); }\n  .missing, .tile.empty { border-style: dashed; }\n  .missing .mark, .tile.empty .stamp { color: var(--error-color); box-shadow: none; }\n  .stamps { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; }\n  .tile { padding: 4px; }\n  .outlook { display: grid; gap: 4px; margin: 12px 0; padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color); }\n  .save {\n    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;\n    background: var(--ha-card-background, var(--card-background-color));\n  }\n  .plot { display: flex; }\n  .plot { margin-top: 12px; }\n  .wide { min-width: 100%; padding: 0 12px; box-sizing: border-box; }\n  details { margin-top: 14px; }\n  summary { cursor: pointer; min-height: 32px; line-height: 32px; }\n  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }\n  .red { background: #e06666; }\n  .green, .green_baby { background: #34a853; }\n  .white_baby { background: #ffffff; }\n  .badge.white_baby { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .peak { background: #00ffff; }\n  .menses { background: #e06666; }\n  .yellow, .yellow_baby, .yellow_plus { background: #ffff00; }\n  .peak_plus { background: #b6d7a8; }\n  .peak_type { background: #cdffff; }\n  .other_mucus { background: #ffffff; }\n  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .normal { background: #34a853; }\n  .none { background: transparent; color: var(--primary-text-color); }\n  .cycle { margin-top: 18px; }\n  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }\n  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }\n  .labels, .day { display: grid; grid-template-rows: repeat(10, 22px); font-size: .75rem; }\n  .labels {\n    position: sticky; left: 0; z-index: 1; padding-right: 8px;\n    background: var(--ha-card-background, var(--card-background-color));\n    color: var(--secondary-text-color); align-items: center; white-space: nowrap;\n  }\n  .day {\n    min-width: 42px; min-height: 0; padding: 0; border-radius: 0; border: 0;\n    border-right: 1px solid var(--divider-color); align-items: center; justify-items: center;\n  }\n  .day > span { white-space: nowrap; }\n  .day .code { color: #000; width: 100%; height: 100%; line-height: 22px; }\n  .day .code.none { color: var(--primary-text-color); }\n  .day[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--primary-color); background: none; color: inherit; }\n  .editor { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 8px; }\n  .legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }\n  table { border-collapse: collapse; width: 100%; font-size: .85rem; }\n  th, td { text-align: right; padding: 4px 8px; border-bottom: 1px solid var(--divider-color); }\n  th:first-child, td:first-child { text-align: left; }\n  .scroll { overflow-x: auto; }\n  svg text { fill: var(--secondary-text-color); font-size: 11px; }\n  .length { --series: light-dark(#257de0, #3987e5); }\n  .menses_days { --series: light-dark(#ec4647, #e34948); }\n  .intercourse_count { --series: light-dark(#f2a600, #c98500); }\n  .peak_days { --series: light-dark(#008a17, #008300); }\n  .final_peak_day { --series: light-dark(#6a4ce2, #9085e9); }\n  .days_post_peak { --series: light-dark(#00b894, #199e70); }\n  .series { display: flex; align-items: center; gap: 6px; min-height: 40px; }\n  button.series[aria-pressed=\"true\"] {\n    background: var(--card-background-color); border-color: var(--series);\n    color: var(--primary-text-color);\n  }\n  button.series[aria-pressed=\"false\"] { opacity: .5; }\n  .swatch { width: 14px; height: 4px; border-radius: 2px; background: var(--series); }\n  .lines { flex: 1; height: 260px; overflow: visible; }\n  .lines:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }\n  .lines polyline { fill: none; stroke: var(--series); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }\n  .lines circle { fill: var(--series); }\n  .cursor { stroke: var(--secondary-text-color); stroke-dasharray: 3 3; }\n  .form { margin-top: 12px; }\n  .centered { text-align: center; }\n  .date { justify-content: center; margin-top: 8px; }\n  .more { margin-top: 16px; }\n  .editor > p:first-child { margin-top: 0; }\n  .tip { min-height: 2.8em; }\n", 
// src/card/chart-card.ts
J = class extends HTMLElement {
	body = document.createElement("ha-card");
	#e = {};
	#t;
	#n = !1;
	#r;
	constructor() {
		super();
		let e = W.html("style", {}, lr);
		this.attachShadow({ mode: "open" }).append(e, this.body);
	}
	static getConfigForm() {
		return {
			schema: [{
				name: "title",
				selector: { text: {} }
			}, {
				name: "entry_id",
				selector: { config_entry: { integration: "fertility_chart" } }
			}],
			computeLabel: (e) => e.name === "title" ? "Title" : "Chart",
			computeHelper: (e) => e.name === "entry_id" ? "Needed only when there is more than one chart." : void 0
		};
	}
	static getStubConfig() {
		return {};
	}
	setConfig(e) {
		this.#e = e, this.#n && this.#i();
	}
	getCardSize() {
		return 8;
	}
	getGridOptions() {
		return {
			columns: 12,
			min_columns: 6
		};
	}
	set hass(e) {
		let t = this.#t !== void 0 && this.#t.connection !== e.connection;
		this.#t = e, (!this.#n || t) && this.isConnected && this.#i();
	}
	get hass() {
		if (this.#t === void 0) throw Error("The card is not connected to Home Assistant");
		return this.#t;
	}
	get client() {
		return new tr(this.hass, this.#e.entry_id);
	}
	get dates() {
		return new cr(this.hass);
	}
	connectedCallback() {
		this.#t !== void 0 && !this.#n && this.#i();
	}
	disconnectedCallback() {
		this.#a();
	}
	async reload() {
		try {
			await this.load();
		} catch (e) {
			this.body.replaceChildren(this.heading(), q.element(q.message(e)), W.button("Try Again", () => {
				this.#i();
			}));
		}
	}
	heading() {
		return W.html("h2", {}, this.#e.title ?? this.defaultTitle);
	}
	#i() {
		this.#a(), this.#n = !0, this.#r = this.client.subscribe(() => void this.reload()), this.#r.catch(() => void 0), this.reload();
	}
	#a() {
		this.#n = !1, this.#r?.then((e) => e()).catch(() => void 0), this.#r = void 0;
	}
}, 
// src/editor/code-control.ts
ur = class e {
	root;
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	constructor(t, n, r) {
		this.#e = t, this.#a = r, this.#t = W.html("input", {
			properties: {
				value: n,
				maxLength: 100,
				autocomplete: "off",
				autocapitalize: "off"
			},
			attributes: { "aria-label": `${t.label} Code` },
			on: { input: () => {
				this.#f();
			} }
		}), this.#n = t.codes.map((e) => this.#s(e)), this.#r = t.parts.map((e) => this.#c(e)), this.#i = e.#u("chips parts", this.#o ? this.#r : []), this.root = this.#m(), this.#p();
	}
	get #o() {
		return this.#e.partsFollow !== void 0;
	}
	#s({ code: e, term: t }) {
		return {
			element: this.#l(t, e, (t) => t.withBase(e)),
			isChosen: (t) => t.base === e
		};
	}
	#c({ code: e, term: t }) {
		return {
			element: this.#l(t, e, (t) => t.withPart(e)),
			isChosen: (t) => t.parts.has(e)
		};
	}
	#l(e, t, n) {
		return W.html("button", {
			properties: {
				type: "button",
				title: e
			},
			on: { click: () => {
				this.#t.value = n(this.#d), this.#f();
			} }
		}, t);
	}
	static #u(e, t) {
		return W.styled("div", e, ...t.map((e) => e.element));
	}
	get #d() {
		return nr.split(this.#e, this.#t.value);
	}
	#f() {
		this.#p(), this.#a(this.#t.value);
	}
	#p() {
		let e = this.#d;
		for (let { element: t, isChosen: n } of [...this.#n, ...this.#r]) t.setAttribute("aria-pressed", String(n(e)));
		let { partsFollow: t } = this.#e;
		this.#i.hidden = t === void 0 || e.parts.size === 0 && !t.includes(e.base);
	}
	#m() {
		let { label: t } = this.#e, n = W.styled("div", "field", W.styled("div", "field-head", W.html("span", {}, t), this.#t), e.#u("chips", this.#o ? this.#n : [...this.#n, ...this.#r]), this.#i);
		return n.role = "group", n.ariaLabel = t, n;
	}
}, 
// src/editor/draft.ts
dr = class {
	#e;
	#t;
	constructor(e) {
		this.#e = e, this.#t = e;
	}
	get current() {
		return this.#t;
	}
	get changes() {
		let e = new Map(Object.entries(this.#e));
		return Object.fromEntries(Object.entries(this.#t).filter(([t, n]) => n !== e.get(t)));
	}
	get isDirty() {
		return Object.keys(this.changes).length > 0;
	}
	get isNew() {
		return Object.values(this.#e).every((e) => e === "");
	}
	set(e, t) {
		this.#t = {
			...this.#t,
			[e]: t
		};
	}
	replace(e) {
		this.#t = e;
	}
	undo() {
		this.#t = this.#e;
	}
}, 
// src/editor/day-editor.ts
ei = class e {
	root = document.createElement("div");
	#e;
	#t = "";
	#n;
	#r = [];
	#i = "";
	#a = !1;
	#o = !1;
	constructor(e) {
		this.#e = e;
	}
	get date() {
		return this.#t;
	}
	get isDirty() {
		return this.#n?.isDirty ?? !1;
	}
	async open(e) {
		this.#t = e, this.#i = "", this.#o = !1;
		try {
			let t = await this.#e.client.day(e);
			if (this.#t !== e) return;
			this.#n = new dr(t.observation), this.#r = t.history;
		} catch (t) {
			if (this.#t !== e) return;
			this.#n = void 0, this.#i = q.message(t);
		}
		this.#c();
	}
	async refresh() {
		!this.isDirty && !this.#a && await this.open(this.#t);
	}
	async #s(e) {
		this.#a = !0, this.#i = "", this.#c();
		try {
			await this.#e.client.saveDay(this.#t, e), this.#a = !1, await this.open(this.#t);
		} catch (e) {
			this.#a = !1, this.#i = q.message(e), this.#c();
		}
	}
	#c() {
		let t = this.#n, n = this.#i === "" ? [] : [q.element(this.#i)];
		if (t === void 0) {
			this.root.replaceChildren(...n);
			return;
		}
		let r = this.#l(), i = W.button(this.#a ? "Saving…" : "Save", () => void this.#s(t.changes), { properties: { className: "primary" } }), a = W.button("Undo Changes", () => {
			t.undo(), this.#c();
		}), o = W.button("Clear Day…", () => {
			this.#o = !0, this.#c();
		}, { properties: { disabled: this.#a } }), s = () => {
			i.disabled = a.disabled = !t.isDirty || this.#a, r.hidden = !t.isNew || t.isDirty, o.hidden = t.isNew || t.isDirty || this.#o;
		};
		s(), this.root.replaceChildren(r, ...e.#f(t, s), W.styled("div", "save", W.styled("div", "row", i, a, o)), ...this.#o ? [this.#u()] : [], ...n, ...this.#p(), or.render());
	}
	#l() {
		let e = {
			type: "0",
			frequency: "AD"
		};
		return W.button("0 AD", () => void this.#s(e), { properties: {
			className: "primary quick",
			disabled: this.#a
		} });
	}
	#u() {
		let e = {
			type: "",
			frequency: "",
			menses: "",
			pain: "",
			intercourse: "",
			peak: "",
			notes: ""
		};
		return W.styled("div", "actions editor", W.html("p", {}, `Clear everything recorded for ${this.#e.dates.long(this.#t)}? You can bring it back from Saved Versions.`), W.styled("div", "row", W.button("Cancel", () => {
			this.#o = !1, this.#c();
		}), W.button("Clear Day", () => void this.#s(e), { properties: {
			className: "primary",
			disabled: this.#a
		} })));
	}
	#d(e) {
		this.#n?.replace(e), this.#o = !1, this.#c();
	}
	static #f(e, t) {
		let n = W.html("textarea", {
			properties: {
				value: e.current.notes,
				maxLength: 4e3
			},
			attributes: { "aria-label": "Notes" },
			on: { input: () => {
				e.set("notes", n.value), t();
			} }
		});
		return [...H.map((n) => new ur(n, e.current[n.key], (r) => {
			e.set(n.key, r), t();
		}).root), W.styled("div", "field", W.styled("div", "field-head", "Notes"), n)];
	}
	#p() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [W.html("details", {}, W.styled("summary", "muted small", `Saved Versions (${e})`), ...this.#r.map((e, t) => this.#m(e, t === 0)))];
	}
	#m({ recorded_at: e, observation: t }, n) {
		let r = this.#e.dates.moment(e), i = W.html("span", {}, W.styled("span", "muted", `${r}: `), t === null ? "Cleared" : G.filled(t).join(" · ")), a = t === null || n ? null : W.button("Use This Version", () => {
			this.#d(t);
		}, { attributes: { "aria-label": `Use the Version of ${r}` } });
		return W.styled("div", "row between small version", i, a);
	}
}, 
// src/entry/day-strip.ts
ti = 14, ni = class e {
	static render(t) {
		let n = new Map(t.cycles.flatMap((e) => e.days).map((e) => [e.date, e])), r = t.cycles.at(-1)?.start ?? t.today, i = Array.from({ length: ti }, (e, n) => K.add(t.today, n + 1 - ti)).filter((e) => e >= r), a = W.styled("div", "strip", ...i.map((r) => e.#e(t, r, n.get(r))));
		return a.role = "group", a.ariaLabel = "Recent Days", a;
	}
	static #e(e, t, n) {
		let { dates: r, selected: i, today: a } = e, o = n === void 0 ? t === a ? "open" : "missing" : "done", s = n?.stamp ?? "none", c = s === "none" ? [] : [U[s].meaning.toLowerCase()], l = o === "done" ? "recorded" : "not recorded";
		return W.html("button", {
			properties: { className: `strip-day ${o}` },
			attributes: {
				"aria-label": [
					r.long(t),
					l,
					...c
				].join(", "),
				"aria-pressed": String(t === i)
			},
			on: { click: () => {
				e.select(t);
			} }
		}, W.styled("span", "muted", r.format(t, { weekday: "narrow" })), W.styled("span", `mark ${s}`, {
			done: "✓",
			missing: "!",
			open: ""
		}[o]), W.html("span", {}, r.format(t, { day: "numeric" })));
	}
}, 
// src/entry/outlook-panel.ts
ri = class e {
	static render(t, n) {
		return t.fertility_text === null ? [] : [W.styled("div", "outlook", e.#e("Today", t.fertility_text), e.#e("Next Menses", e.#t(t, n)), ...t.concerns.map(({ text: t }) => e.#e("Ask About", t)))];
	}
	static #e(e, t) {
		return W.html("div", {}, W.styled("span", "muted", `${e}: `), t);
	}
	static #t({ menses: e }, t) {
		if (e === null) return "no estimate before three finished cycles";
		let n = (e) => t.format(e, {
			weekday: "short",
			month: "short",
			day: "numeric"
		});
		return `${e.earliest === e.latest ? n(e.earliest) : `${n(e.earliest)} to ${n(e.latest)}`} (estimate from the ${e.from_peak ? "time after Peak" : "length"} of ${String(e.cycles)} recent cycles)`;
	}
}, 
// src/entry/entry-card.ts
ii = 2, r = class e extends J {
	defaultTitle = "Daily Entry";
	#e = new ei(this);
	#t;
	#n = !1;
	#r = "";
	async load() {
		let [t, n] = await Promise.all([this.client.overview(), this.client.newestCycles(ii)]), r = this.#t, i = r?.date === r?.overview.today && !this.#e.isDirty, a = r === void 0 ? e.#i(t.today) : i ? t.today : r.date;
		this.#o(t, n.cycles, a), this.#e.date === a ? await this.#e.refresh() : await this.#e.open(a), this.#l();
	}
	static #i(e) {
		let t = new URLSearchParams(window.location.search).get("day") ?? "";
		if (/^\d{4}-\d{2}-\d{2}$/.test(t) && t <= e) return t;
		let n = K.add(e, -1);
		return K.local(/* @__PURE__ */ new Date()) === n ? n : e;
	}
	get #a() {
		if (this.#t === void 0) throw Error("The chart is not loaded");
		return this.#t;
	}
	#o(e, t, n) {
		let r = e.cycles.find((e) => e.start <= n);
		this.#t = {
			overview: e,
			recent: t,
			date: n,
			cycle: r
		};
	}
	async #s(e) {
		if (this.#e.isDirty) this.#r = "Save or undo your changes first.";
		else {
			this.#n = !1;
			let { overview: t, recent: n } = this.#a;
			this.#o(t, n, e), await this.#e.open(e);
		}
		this.#l();
	}
	async #c() {
		this.#n = !1;
		try {
			await this.client.startCycle(this.#a.date), await this.load();
		} catch (e) {
			this.#r = q.message(e), this.#l();
		}
	}
	#l() {
		let { cycle: e, overview: t } = this.#a;
		this.body.replaceChildren(this.heading(), ...this.#u(), ...ri.render(t.outlook, this.dates), this.#d(), this.#f(), ...this.#r === "" ? [] : [q.element(this.#r)], e === void 0 ? W.html("p", {}, "Start a cycle to record this day.") : W.styled("div", "form", this.#e.root), ...this.#p()), this.#r = "";
	}
	#u() {
		let { overview: e, recent: t, date: n } = this.#a;
		if (t.length === 0) return [];
		let r = e.outlook.missing_days, i = r.findLast((e) => e !== n), a = String(r.length);
		return [ni.render({
			cycles: t,
			today: e.today,
			selected: n,
			dates: this.dates,
			select: (e) => void this.#s(e)
		}), W.styled("div", "row between small", r.length === 0 ? "Every earlier day of this cycle is recorded." : `Days missing in this cycle: ${a}`, i === void 0 ? null : W.button("Open Missing Day", () => void this.#s(i)))];
	}
	#d() {
		let { date: e, cycle: t, overview: n } = this.#a, r = this.dates.long(e), i = t === void 0 ? "Before the first cycle" : `Cycle day ${String(K.between(t.start, e) + 1)}`, a = (t, r, i) => W.button(t, () => void this.#s(K.add(e, i)), {
			attributes: { "aria-label": r },
			properties: { disabled: i > 0 && e >= n.today }
		});
		return W.styled("div", "row between", a("‹", "Previous Day", -1), W.styled("div", "centered", W.html("div", {}, e === n.today ? `Today, ${r}` : r), W.styled("div", "muted small", i)), a("›", "Next Day", 1));
	}
	#f() {
		let { date: e, overview: t } = this.#a, n = W.html("input", {
			properties: {
				type: "date",
				value: e,
				max: t.today
			},
			attributes: { "aria-label": "Date" },
			on: { change: () => {
				n.value !== "" && this.#s(n.value);
			} }
		});
		return W.styled("div", "row date", n, e === t.today ? null : W.button("Go to Today", () => void this.#s(t.today)));
	}
	#p() {
		let { date: e, cycle: t } = this.#a;
		if (t?.start === e) return [];
		let n = (e) => {
			this.#n = e, this.#l();
		};
		if (!this.#n) {
			let e = W.button("Start New Cycle…", () => {
				n(!0);
			});
			return [W.styled("div", "actions", e)];
		}
		return [W.styled("div", "actions editor", W.html("p", {}, `Make ${this.dates.long(e)} day 1 of a new cycle?`), W.styled("div", "row", W.button("Cancel", () => {
			n(!1);
		}), W.button("Start Cycle", () => void this.#c(), { properties: { className: "primary" } })))];
	}
}, 
// src/grid/cycle-text.ts
X = class e {
	static stats(e) {
		let t = [
			["Days", e.length],
			["Menses Days", e.menses_days],
			["Intercourse", e.intercourse_count],
			["Peak Days", e.peak_days],
			["Final Peak Day", e.final_peak_day],
			["Days Post Peak", e.days_post_peak]
		];
		return W.styled("div", "stats small muted", ...t.map(([e, t]) => W.html("span", {}, `${e}: ${String(t ?? "–")}`)));
	}
	static day(t, n, r = []) {
		return [
			n.long(t.date),
			e.stamp(t),
			...r,
			...G.filled(t)
		];
	}
	static stamp({ stamp: e, stamp_reason: t }) {
		return e === null || t === null ? "No stamp" : `${U[e].name} stamp (${ir[t]})`;
	}
}, 
// src/grid/cycle-view.ts
ai = [
	"Day",
	"Date",
	"Stamp",
	"Mucus",
	"Frequency",
	"Bleeding",
	"Pain",
	"Intercourse",
	"Peak",
	"Notes"
], oi = class {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(e, t) {
		let n = W.styled("div", "grid", W.styled("div", "labels", ...ai.map((e) => W.html("span", {}, e))), ...e.days.map((e) => this.#r(e, e.date === t)));
		return n.dataset.start = e.start, n;
	}
	#r(e, t) {
		let n = e.stamp ?? "none", r = this.#t === "stamps" ? n : e.day_type ?? "none", i = X.day(e, this.#e, this.#t === "stamps" || e.day_type === null ? [] : [rr[e.day_type]]), a = [
			e.type,
			e.frequency,
			e.menses,
			e.pain,
			e.intercourse,
			e.peak
		];
		return W.html("button", {
			properties: {
				className: "day",
				title: i.join("\n")
			},
			attributes: {
				"aria-label": i.join(", "),
				"aria-pressed": String(t)
			},
			on: { click: () => {
				this.#n(e.date);
			} }
		}, W.styled("span", "muted", String(e.cycle_day)), W.html("span", {}, this.#e.short(e.date)), W.styled("span", `code ${n}`, n.endsWith("_baby") ? "👶" : ""), ...a.map((e) => W.styled("span", `code ${r}`, e)), W.html("span", {}, e.notes === "" ? "" : "✎"));
	}
}, 
// src/grid/stamp-view.ts
si = class e {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(e, t, n) {
		let r = new Map(e.days.map((e) => [e.date, e])), i = Math.max(0, K.between(e.start, t) + 1);
		return W.styled("div", "stamps", ...Array.from({ length: i }, (t, i) => {
			let a = K.add(e.start, i);
			return this.#r(a, i + 1, r.get(a), a === n);
		}));
	}
	#r(t, n, r, i) {
		let a = r === void 0 ? [this.#e.long(t), "not recorded"] : X.day(r, this.#e);
		return W.html("button", {
			properties: {
				className: r === void 0 ? "tile empty" : "tile",
				title: a.join("\n")
			},
			attributes: {
				"aria-label": a.join(", "),
				"aria-pressed": String(i)
			},
			on: { click: () => {
				this.#n(t);
			} }
		}, W.html("span", {}, String(n)), W.styled("span", `stamp ${r?.stamp ?? "none"}`, r === void 0 ? t === this.#t ? "" : "!" : e.#i(r)), W.styled("span", "muted", this.#e.short(t)));
	}
	static #i(e) {
		return `${e.stamp?.endsWith("_baby") === !0 ? "👶" : ""}${e.peak}${e.notes === "" ? "" : "✎"}`;
	}
}, 
// src/grid/grid-card.ts
ci = {
	stamps: "Stamps",
	codes: "All Codes"
}, li = 8, ui = {
	missing: "nothing recorded from this day until the next entry",
	no_mucus_record: "light bleeding without a mucus record; the rules ask for both",
	peak_without_mucus: "marked Peak without peak-type mucus"
}, di = class extends J {
	defaultTitle = "Chart";
	#e = "stamps";
	#t = "";
	#n = 4;
	#r = [];
	#i = "stamps";
	#a = {
		total: 0,
		cycles: []
	};
	#o;
	getGridOptions() {
		return {
			columns: "full",
			min_columns: 6
		};
	}
	async load() {
		let [e, t] = await Promise.all([this.client.overview(), this.client.newestCycles(this.#n)]);
		this.#t = e.today, this.#r = e.review, this.#i = e.colors, this.#a = t, await this.#o?.refresh(), this.#l();
	}
	async #s(e) {
		this.#o?.isDirty !== !0 && (this.#o?.date === e ? this.#c() : (this.#o = new ei(this), await this.#o.open(e), this.#l()));
	}
	#c() {
		this.#o = void 0, this.#l();
	}
	#l() {
		let e = new Map(this.#f.map((e) => [e.dataset.start, e.scrollLeft])), { cycles: t } = this.#a;
		this.body.replaceChildren(W.styled("div", "row between", this.heading(), this.#u()), ...t.map((e, n) => this.#d(e, t[n - 1])), ...this.#p(), ...this.#h(), or.render(...this.#g()));
		for (let [t, n] of this.#f.entries()) n.scrollLeft = e.get(n.dataset.start) ?? (t === 0 ? n.scrollWidth : 0);
	}
	#u() {
		return W.styled("div", "row", ...["stamps", "codes"].map((e) => W.button(ci[e], () => {
			this.#e = e, this.#l();
		}, { attributes: { "aria-pressed": String(e === this.#e) } })));
	}
	#d(e, t) {
		let n = this.#o?.date, r = t === void 0 ? this.#t : K.add(t.start, -1), i = (e) => void this.#s(e), a = this.#e === "stamps" ? new si(this.dates, this.#t, i).render(e, r, n) : new oi(this.dates, this.#i, i).render(e, n), o = n !== void 0 && n >= e.start && n <= r;
		return W.styled("section", "cycle", W.html("strong", {}, this.dates.long(e.start)), X.stats(e), a, o ? this.#m() : null);
	}
	get #f() {
		return [...this.body.querySelectorAll(".grid")];
	}
	#p() {
		let { total: e, cycles: t } = this.#a;
		if (e === 0) return [W.html("p", {}, "No cycles yet. Start one on the Daily Entry card.")];
		let n = e - t.length;
		return n <= 0 ? [] : [W.button(`Show Older Cycles (${String(n)})`, () => {
			this.#n += li, this.reload();
		}, { properties: { className: "more" } })];
	}
	#m() {
		return this.#o === void 0 ? null : W.styled("div", "editor", W.styled("div", "row between", W.html("strong", {}, this.dates.long(this.#o.date)), W.button("Close", () => {
			this.#c();
		})), this.#o.root);
	}
	#h() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [W.html("details", {}, W.html("summary", {}, `Check These Entries (${e})`), W.styled("p", "muted small", "Unknown codes, missing days, and records that the rules do not expect. Nothing is changed for you."), ...this.#r.map((e) => W.styled("p", "small", `${this.dates.long(e.date)}: `, ui[e.field] ?? `${G.label(e.field)} “${e.value}”`)))];
	}
	#g() {
		let e = (e) => W.styled("div", "legend", ...e.map(([e, t]) => W.styled("span", `badge ${e}`, e.endsWith("_baby") ? `👶 ${t}` : t)));
		return [
			e(Object.entries(U).map(([e, { name: t, meaning: n }]) => [e, `${t}: ${n}`])),
			...this.#i === "stamps" ? [] : [e(Object.entries(rr))],
			W.styled("p", "muted small", "Stamps follow the published charting rules and your options. They do not replace your practitioner.")
		];
	}
}, 
// src/trends/line-chart.ts
Z = 1e3, ea = 90, ta = 6, na = 9, ra = /* @__PURE__ */ new Map([["ArrowLeft", -1], ["ArrowRight", 1]]), ia = class e {
	#e;
	#t;
	#n;
	#r = W.svg("line", {
		y1: "4%",
		y2: `${String(ea)}%`,
		class: "cursor",
		visibility: "hidden"
	});
	#i;
	constructor(e, t, n) {
		this.#e = e;
		let r = t.map((e) => Date.parse(e.start)), i = Math.min(...r), a = Math.max(...r) - i;
		this.#t = t.map((e, t) => ({
			cycle: e,
			x: a === 0 ? 50 : 4 + 92 * ((r[t] ?? i) - i) / a
		})), this.#n = n, this.#i = t.length;
	}
	render(t) {
		let n = this.#t.flatMap(({ cycle: e }) => t.map(({ key: t }) => e[t] ?? 0)), r = Math.max(10, Math.ceil(Math.max(0, ...n) / 10) * 10), i = W.svg("svg", {
			class: "lines",
			tabindex: 0,
			role: "application",
			"aria-label": "Cycle numbers over time. Use the arrow keys to move between cycles.",
			style: `min-width: ${String(this.#t.length * na)}px`
		}, ...e.#a(r), ...this.#o(), this.#r, ...this.#s(t, r), ...this.#c(t, r));
		return i.addEventListener("pointermove", (e) => {
			this.#u(e, i);
		}), i.addEventListener("pointerdown", (e) => {
			this.#u(e, i);
		}), i.addEventListener("keydown", (e) => {
			let t = ra.get(e.key);
			t !== void 0 && (e.preventDefault(), this.#d(this.#i + t));
		}), W.styled("div", "scroll", W.styled("div", "plot wide", i));
	}
	static #a(t) {
		let n = t > 50 ? 20 : 10;
		return Array.from({ length: Math.floor(t / n) + 1 }, (e, t) => t * n).flatMap((n) => {
			let r = `${String(e.#l(n, t))}%`;
			return [W.svg("line", {
				x1: 0,
				x2: "100%",
				y1: r,
				y2: r,
				stroke: "var(--divider-color)"
			}), W.svg("text", {
				x: 0,
				y: r,
				dy: -3
			}, String(n))];
		});
	}
	#o() {
		let e = Math.ceil(this.#t.length / ta);
		return this.#t.flatMap(({ cycle: t, x: n }, r) => r % e === 0 ? [W.svg("text", {
			x: `${String(n)}%`,
			y: "98%",
			"text-anchor": "middle"
		}, this.#e.format(t.start, {
			month: "numeric",
			year: "2-digit"
		}))] : []);
	}
	#s(t, n) {
		let r = t.flatMap(({ key: t }) => {
			let r = [[]];
			for (let { cycle: i, x: a } of this.#t) {
				let o = i[t];
				o === null ? r.push([]) : r.at(-1)?.push(`${String(Z / 100 * a)},${String(e.#l(o, n) * (Z / 100))}`);
			}
			return r.filter((e) => e.length > 1).map((e) => W.svg("polyline", {
				points: e.join(" "),
				class: t
			}));
		});
		return [W.svg("svg", {
			viewBox: `0 0 ${String(Z)} ${String(Z)}`,
			preserveAspectRatio: "none",
			width: "100%",
			height: "100%"
		}, ...r)];
	}
	#c(t, n) {
		return t.flatMap(({ key: t }) => this.#t.flatMap(({ cycle: r, x: i }) => {
			let a = r[t];
			return a === null ? [] : [W.svg("circle", {
				cx: `${String(i)}%`,
				cy: `${String(e.#l(a, n))}%`,
				r: 2.5,
				class: t
			})];
		}));
	}
	static #l(e, t) {
		return ea - 86 * e / t;
	}
	#u(e, t) {
		let n = t.getBoundingClientRect(), r = (e.clientX - n.left) / n.width * 100, i = this.#t.map(({ x: e }) => Math.abs(e - r));
		this.#d(i.indexOf(Math.min(...i)));
	}
	#d(e) {
		this.#i = Math.min(Math.max(e, 0), this.#t.length - 1);
		let t = this.#t[this.#i];
		if (t === void 0) return;
		let n = `${String(t.x)}%`;
		this.#r.setAttribute("x1", n), this.#r.setAttribute("x2", n), this.#r.setAttribute("visibility", "visible"), this.#n(t.cycle);
	}
}, 
// src/trends/trends-card.ts
Q = [
	[12, "Last 12"],
	[24, "Last 24"],
	[1e400, "All"]
], $ = [
	{
		key: "length",
		label: "Cycle Length"
	},
	{
		key: "menses_days",
		label: "Menses Days"
	},
	{
		key: "intercourse_count",
		label: "Intercourse"
	},
	{
		key: "peak_days",
		label: "Peak Days"
	},
	{
		key: "final_peak_day",
		label: "Final Peak Day"
	},
	{
		key: "days_post_peak",
		label: "Days Post Peak"
	}
], 
// src/card-registry.ts
aa = [
	{
		type: "fertility-chart-entry",
		element: r,
		name: "Fertility Chart: Daily Entry",
		description: "Record a day and start cycles."
	},
	{
		type: "fertility-chart-grid",
		element: di,
		name: "Fertility Chart: Chart",
		description: "Every cycle, day by day, with editing."
	},
	{
		type: "fertility-chart-trends",
		element: class extends J {
			defaultTitle = "Cycle Trends";
			#e = [];
			#t = Q[0][0];
			#n = /* @__PURE__ */ new Set();
			async load() {
				let { cycles: e } = await this.client.overview();
				this.#e = e, this.#r();
			}
			#r() {
				let e = this.#e.filter((e) => e.length > 0).slice(0, this.#t);
				this.body.replaceChildren(this.heading(), this.#i(), ...e.length === 0 ? [W.html("p", {}, "No cycles yet")] : this.#a(e), ...e.length === 0 ? [] : [this.#s(), this.#c(e)]);
				let t = this.body.querySelector(".scroll");
				t !== null && (t.scrollLeft = t.scrollWidth);
			}
			#i() {
				return W.styled("div", "row", ...Q.map(([e, t]) => W.button(t, () => {
					this.#t = e, this.#r();
				}, { attributes: { "aria-pressed": String(this.#t === e) } })));
			}
			#a(e) {
				let t = $.filter(({ key: e }) => !this.#n.has(e)), n = W.styled("p", "tip small", "Point at a cycle for its numbers");
				return n.ariaLive = "polite", [new ia(this.dates, e.toReversed(), (e) => {
					n.textContent = this.#o(e, t);
				}).render(t), n];
			}
			#o(e, t) {
				let n = t.map(({ key: t, label: n }) => `${n} ${String(e[t] ?? "–")}`), r = e === this.#e[0] ? ["still in progress"] : [];
				return `${this.dates.long(e.start)}: ${[...n, ...r].join(", ")}`;
			}
			#s() {
				return W.styled("div", "row small", ...$.map(({ key: e, label: t }) => {
					let n = W.button(t, () => {
						this.#n.delete(e) || this.#n.add(e), this.#r();
					}, {
						properties: { className: `series ${e}` },
						attributes: { "aria-pressed": String(!this.#n.has(e)) }
					});
					return n.prepend(W.styled("span", "swatch")), n;
				}));
			}
			#c(e) {
				let t = (e, t) => W.html("tr", {}, ...t.map((t) => W.html(e, {}, String(t ?? "–"))));
				return W.html("details", {}, W.html("summary", {}, "Show Table"), W.styled("div", "scroll", W.html("table", {}, t("th", ["Start", ...$.map(({ label: e }) => e)]), ...e.map((e) => t("td", [this.dates.format(e.start, {
					year: "numeric",
					month: "short",
					day: "numeric"
				}), ...$.map(({ key: t }) => e[t])])))));
			}
		},
		name: "Fertility Chart: Trends",
		description: "Cycle length and days post peak over time."
	}
];
// src/main.ts
(class {
	static register() {
		let e = window.customCards ??= [];
		for (let { type: t, element: n, name: r, description: i } of aa) customElements.get(t) === void 0 && (customElements.define(t, n), e.push({
			type: t,
			name: r,
			description: i,
			preview: !1
		}));
	}
}).register();
