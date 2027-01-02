// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function e(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function t(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var n = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function r(e, t, n) {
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
			return r(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function o(e, t, n) {
	t in e ? r(e, t, n) : e[t] = n;
}
function s(e, t, n, r) {
	let s = i(t);
	for (let i of n) {
		let n = Object.getOwnPropertyDescriptor(s, i);
		n.enumerable && (n.get ? a(e, i, () => {
			let e = t._zod.def.shape[i];
			return r ? r(e, i) : e;
		}) : o(e, i, r ? r(n.value, i) : n.value));
	}
}
function c(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? a(e, n, () => t[n]) : o(e, n, r.value));
	}
}
function l(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
var u = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function d(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function f(e) {
	if (d(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return d(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
var p = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function m(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function h(e) {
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
function ee(e, t) {
	if (!f(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = i(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return m(e, l(e._zod.def, { shape: function(e, t) {
		let n = {};
		return s(n, e, Reflect.ownKeys(i(e))), c(n, t), n;
	}(e, t) }));
}
function g(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function te(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function ne(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function _(e) {
	return typeof e == "string" ? e : e?.message;
}
function v(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function y(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function b(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : _(e.inst?._zod.def?.error?.(e)) ?? _(a?.(e)) ?? _(t?.error?.(e)) ?? _(n.customError?.(e)) ?? _(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
function re(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : ie(e, n, r.value);
	}
}
function x(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function ie(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : x(this, t, n.bind(this));
		},
		set(e) {
			x(this, t, e);
		}
	});
}
var S, C = !1, ae = {
	configurable: !0,
	get() {
		C = !0;
	}
};
function w(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && S !== e._zod ? S = void 0 : (S = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, ae);
			let e = C;
			C = !1;
			try {
				let r = n(this);
				return C ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), C ||= e, r;
			} catch (n) {
				throw delete this[t], C ||= e, n;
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
function oe(e, t, n, r) {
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
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var se, T = {
	value: void 0,
	enumerable: !1
}, ce = "captureStackTrace" in Error ? Error : null;
function le(e) {
	let t = ce;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return ce = null, new e();
			}
			try {
				return new e();
			} finally {
				t.stackTraceLimit = n;
			}
		}
	}
	return new e();
}
/* @__NO_SIDE_EFFECTS__ */
function E(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			T.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", T);
			} finally {
				T.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), o) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			o.has(i) || (o.add(i), re(i, a));
		}
		let s = u.prototype;
		for (let e in s) Object.prototype.hasOwnProperty.call(s, e) && (e in n || (n[e] = s[e].bind(n)));
	}
	let c = r?.Parent ?? Object;
	class l extends c {}
	Object.defineProperty(l, "name", { value: e });
	function u(e) {
		let t = r?.Parent ? le(l) : this;
		s(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(u, "init", { value: s }), Object.defineProperty(u, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(u, "name", { value: e }), u;
}
var D = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
};
(se = globalThis).__zod_globalConfig ?? (se.__zod_globalConfig = {});
var O = globalThis.__zod_globalConfig;
function k(e) {
	return e && Object.assign(O, e), O;
}
var ue = {
	get: 
	// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
	function() {
		let e = this._zod;
		return e.message ??= JSON.stringify(e.def, t, 2), e.message;
	},
	set: function(e) {
		this._zod.message = e;
	},
	enumerable: !0,
	configurable: !0
}, A = {
	value: void 0,
	enumerable: !1
}, de = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), j = /* @__PURE__ */ E("$ZodError", (e, t) => {
	e.name = "$ZodError", A.value = t, Object.defineProperty(e, "issues", A), A.value = void 0, Object.defineProperty(e, "message", ue);
	let n = Object.getPrototypeOf(e);
	de.has(n) || (de.add(n), Object.defineProperty(n, "toString", {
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
}, void 0, { Parent: Error }), et = /* @__PURE__*/ ((e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new D();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, k())));
			throw u(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(j), tt = /* @__PURE__*/ ((e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, k())));
			throw u(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(j), nt = /* @__PURE__*/ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new D();
	return a.issues.length ? rt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(j);
function rt(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => b(e, n, k()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var it = /* @__PURE__*/ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? rt(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(j), at = /^[\s\S]{0,}$/, ot = /^-?\d+(?:\.\d+)?$/, st = /^(?:true|false)$/i, ct = {
	major: 4,
	minor: 6,
	patch: 7
}, M = /*@__PURE__*/ E("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = ct;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = g(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (te(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new D();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (y(t.issues, n, e), i ||= g(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					y(t.issues, n, e), i ||= g(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (g(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new D();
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
				if (a.async === !1) throw new D();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return function(e, t, n) {
			return x(e, t, n, !1);
		}(this, "~standard", ut(this));
	},
	set "~standard"(e) {
		x(this, "~standard", e);
	}
}), N = (e, t) => e.issues.length ? { issues: e.issues.map((e) => b(e, t, k())) } : { value: e.value };
async function lt(e, t) {
	let n = { async: !0 };
	return N(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function ut(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return N(r, n);
			} catch {}
			return lt(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var dt = /*@__PURE__*/ E("$ZodString", (e, t) => {
	M.init(e, t), e._zod.pattern = t.pattern ?? at, e._zod.parse = (n, r) => {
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
}), en = /*@__PURE__*/ E("$ZodNumber", (e, t) => {
	M.init(e, t), e._zod.pattern = ot, e._zod.parse = (n, r) => {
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
}), tn = /*@__PURE__*/ E("$ZodBoolean", (e, t) => {
	M.init(e, t), e._zod.pattern = st, e._zod.parse = (n, r) => {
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
});
function nn(e, t) {
	let n = v(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of v(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, y(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var rn = (e) => Array.isArray(e) ? e.length : -1;
function an(e, t, n) {
	e.issues.length && t.issues.push(...ne(n, e.issues)), t.value[n] = e.value;
}
var on = /*@__PURE__*/ E("$ZodArray", (e, t) => {
	M.init(e, t);
	let n = O.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => an(t, r, e)));
			else if (an(c, r, e), s && c.issues.length !== 0 && g(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, nn(e, rn);
});
function P(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...ne(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var sn = [];
function cn(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : sn, i = r.length ? [...t, ...r] : t;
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
}
function ln(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (g(n, p)) break;
			p = n.issues.length;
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
		a instanceof Promise ? e.push(a.then((e) => P(e, n, i, t, d, f))) : P(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var un = /*@__PURE__*/ E("$ZodObject", (e, t) => {
	M.init(e, t);
	let i = Object.getOwnPropertyDescriptor(t, "shape"), a = i?.get ? i.get.raw : t.shape ?? {};
	if (a) {
		let e = () => {
			let n = { ...a };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = a, Object.defineProperty(t, "shape", { get: e });
	}
	let o = function(e) {
		return new n(e);
	}(() => cn(t));
	w(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let i = t[e]._zod;
			if (i.values) {
				Object.prototype.hasOwnProperty.call(n, e) || r(n, e, /* @__PURE__ */ new Set());
				for (let t of i.values) n[e].add(t);
				i.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let s = d, c = t.catchall, l, u = O.memoizer;
	u?.attach(e), e._zod.parse = (t, n) => {
		l ??= o.value;
		let r = t.value;
		if (!s(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = u ? u.alloc(e, t, {}, n) : {};
		let i = [], a = l.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of l.allKeys) {
			if (d && t.issues.length !== f) {
				if (g(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let o = a[e], s = o._zod.optin, c = o._zod.optout, l = o._zod.run({
				value: r[e],
				issues: []
			}, n);
			l instanceof Promise ? i.push(l.then((n) => P(n, t, e, r, s, c))) : P(l, t, e, r, s, c);
		}
		return c ? ln(i, r, t, n, o.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), dn = /*@__PURE__*/ E("$ZodEnum", (t, n) => {
	M.init(t, n);
	let r = e(n.entries), i = new Set(r);
	t._zod.values = i, w(t, "pattern", (t) => {
		let n = e(t.def.entries).filter((e) => p.has(typeof e));
		return RegExp(n.length ? `^(${n.map((e) => e.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$` : "^[^\\s\\S]$");
	}), t._zod.parse = (e, n) => {
		let a = e.value;
		return i.has(a) || e.issues.push({
			code: "invalid_value",
			values: r,
			input: a,
			inst: t
		}), e;
	};
}), er = /*@__PURE__*/ E("$ZodNullable", (e, t) => {
	M.init(e, t), w(e, "optin", (e) => e.def.innerType._zod.optin), w(e, "optout", (e) => e.def.innerType._zod.optout), w(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${function(e) {
			let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
			return e.slice(t, n);
		}(t.source)}|null)$`) : void 0;
	}), w(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
});
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function tr(e) {
	return e.checks &&= [...e.checks], e;
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/mini/schemas.js
var F = /*@__PURE__*/ E("ZodMiniType", (e, t) => {
	if (!e._zod) throw Error("Uninitialized schema in ZodMiniType.");
	M.init(e, t), e.def = t, e.type = t.type;
}, {
	get with() {
		return this.check;
	},
	set with(e) {
		x(this, "with", e);
	},
	parse(e, t) {
		return et(this, e, t, { callee: this.parse });
	},
	parseAsync(e, t) {
		return tt(this, e, t, { callee: this.parseAsync });
	},
	safeParse(e, t) {
		return nt(this, e, t);
	},
	safeParseAsync(e, t) {
		return it(this, e, t);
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
		return m(this, e, t);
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
}), nr = /*@__PURE__*/ E("ZodMiniString", (e, t) => {
	dt.init(e, t), F.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function I(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(tr({
			type: "string",
			...h(t)
		}));
	}(nr, e);
}
var rr = /*@__PURE__*/ E("ZodMiniNumber", (e, t) => {
	en.init(e, t), F.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function L(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(tr({
			type: "number",
			checks: [],
			...h(t)
		}));
	}(rr, e);
}
var ir = /*@__PURE__*/ E("ZodMiniBoolean", (e, t) => {
	tn.init(e, t), F.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function ar(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "boolean",
			...h(t)
		});
	}(ir, e);
}
var or = /*@__PURE__*/ E("ZodMiniArray", (e, t) => {
	on.init(e, t), F.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function R(e, t) {
	return new or({
		type: "array",
		element: e,
		...h(t)
	});
}
var sr = /*@__PURE__*/ E("ZodMiniObject", (e, t) => {
	un.init(e, t), F.init(e, t), oe(e, "shape", (e) => e._zod.def.shape, !1);
});
// @__NO_SIDE_EFFECTS__
function z(e, t) {
	return new sr({
		type: "object",
		shape: e ?? {},
		...h(t)
	});
}
// @__NO_SIDE_EFFECTS__
function cr(e, t) {
	return ee(e, t);
}
var lr = /*@__PURE__*/ E("ZodMiniEnum", (e, t) => {
	dn.init(e, t), F.init(e, t), e.options = [...e._zod.values];
});
// @__NO_SIDE_EFFECTS__
function B(e, t) {
	return new lr({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...h(t)
	});
}
var ur = /*@__PURE__*/ E("ZodMiniNullable", (e, t) => {
	er.init(e, t), F.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function V(e) {
	return new ur({
		type: "nullable",
		innerType: e
	});
}
// src/chart/models.ts
var H = class e {
	static dayType = /* @__PURE__ */ B([
		"peak",
		"menses",
		"yellow_plus",
		"peak_plus",
		"yellow",
		"peak_type",
		"other_mucus",
		"normal"
	]);
	static stamp = /* @__PURE__ */ B([
		"red",
		"green",
		"green_baby",
		"white_baby",
		"yellow",
		"yellow_baby"
	]);
	static reason = /* @__PURE__ */ B([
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
	static observation = /* @__PURE__ */ z({
		type: /* @__PURE__ */ I(),
		frequency: /* @__PURE__ */ I(),
		menses: /* @__PURE__ */ I(),
		pain: /* @__PURE__ */ I(),
		intercourse: /* @__PURE__ */ I(),
		peak: /* @__PURE__ */ I(),
		notes: /* @__PURE__ */ I()
	});
	static day = /* @__PURE__ */ cr(e.observation, {
		date: /* @__PURE__ */ I(),
		cycle_day: /* @__PURE__ */ L(),
		day_type: /* @__PURE__ */ V(e.dayType),
		stamp: /* @__PURE__ */ V(e.stamp),
		stamp_reason: /* @__PURE__ */ V(e.reason)
	});
	static summary = /* @__PURE__ */ z({
		start: /* @__PURE__ */ I(),
		length: /* @__PURE__ */ L(),
		menses_days: /* @__PURE__ */ L(),
		intercourse_count: /* @__PURE__ */ L(),
		peak_days: /* @__PURE__ */ L(),
		final_peak_day: /* @__PURE__ */ V(/* @__PURE__ */ L()),
		days_post_peak: /* @__PURE__ */ V(/* @__PURE__ */ L())
	});
	static cycle = /* @__PURE__ */ cr(e.summary, { days: /* @__PURE__ */ R(e.day) });
	static revision = /* @__PURE__ */ z({
		recorded_at: /* @__PURE__ */ I(),
		observation: /* @__PURE__ */ V(e.observation)
	});
	static outlook = /* @__PURE__ */ z({
		fertility: /* @__PURE__ */ V(/* @__PURE__ */ B([
			"fertile",
			"infertile_at_end_of_day",
			"marked_yellow",
			"unclear"
		])),
		fertility_text: /* @__PURE__ */ V(/* @__PURE__ */ I()),
		missing_days: /* @__PURE__ */ R(/* @__PURE__ */ I()),
		menses: /* @__PURE__ */ V(/* @__PURE__ */ z({
			earliest: /* @__PURE__ */ I(),
			latest: /* @__PURE__ */ I(),
			from_peak: /* @__PURE__ */ ar(),
			cycles: /* @__PURE__ */ L()
		})),
		concerns: /* @__PURE__ */ R(/* @__PURE__ */ z({
			key: /* @__PURE__ */ I(),
			text: /* @__PURE__ */ I()
		}))
	});
	static overview = /* @__PURE__ */ z({
		today: /* @__PURE__ */ I(),
		outlook: e.outlook,
		colors: /* @__PURE__ */ B(["stamps", "day_types"]),
		cycles: /* @__PURE__ */ R(e.summary),
		review: /* @__PURE__ */ R(/* @__PURE__ */ z({
			date: /* @__PURE__ */ I(),
			field: /* @__PURE__ */ I(),
			value: /* @__PURE__ */ I()
		}))
	});
	static cyclePage = /* @__PURE__ */ z({
		total: /* @__PURE__ */ L(),
		cycles: /* @__PURE__ */ R(e.cycle)
	});
	static dayRecord = /* @__PURE__ */ z({
		observation: e.observation,
		history: /* @__PURE__ */ R(e.revision)
	});
}, dr = 50, ei = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async overview() {
		return H.overview.parse(await this.#n("overview"));
	}
	async newestCycles(e) {
		let t = [], n = 1e400;
		for (; t.length < Math.min(e, n);) {
			let r = Math.min(dr, e - t.length), i = H.cyclePage.parse(await this.#n("cycles", {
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
		return H.dayRecord.parse(await this.#n("day", { date: e }));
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
}, ti = class e {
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
}, U = [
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
		label: "How Often",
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
		label: "Abdominal Pain",
		codes: [{
			code: "RAP",
			term: "Right Side"
		}, {
			code: "LAP",
			term: "Left Side"
		}],
		parts: []
	},
	{
		key: "intercourse",
		label: "Intercourse",
		codes: [
			{
				code: "I",
				term: "Yes"
			},
			{
				code: "(I)",
				term: "(I)"
			},
			{
				code: "[I]",
				term: "[I]"
			},
			{
				code: "[(I)]",
				term: "[(I)]"
			}
		],
		parts: []
	},
	{
		key: "peak",
		label: "Peak and Count",
		codes: [
			{
				code: "P",
				term: "Peak Day"
			},
			{
				code: "1",
				term: "Count 1"
			},
			{
				code: "2",
				term: "Count 2"
			},
			{
				code: "3",
				term: "Count 3"
			},
			{
				code: "Y",
				term: "Yellow"
			},
			{
				code: "Y1",
				term: "Yellow, Count 1"
			},
			{
				code: "Y2",
				term: "Yellow, Count 2"
			},
			{
				code: "Y3",
				term: "Yellow, Count 3"
			}
		],
		parts: []
	}
], ni = {
	peak: "Peak",
	menses: "Menses",
	yellow_plus: "Yellow+",
	peak_plus: "Peak+",
	yellow: "Yellow",
	peak_type: "Peak Type",
	other_mucus: "Other Mucus",
	normal: "Normal"
}, W = {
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
}, ri = {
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
}, G = class e {
	static words(t) {
		let n = U.filter((e) => t[e.key] !== "").map((n) => `${n.label}: ${e.#e(n, t[n.key])}`);
		return t.notes === "" ? n : [...n, `Notes: ${t.notes}`];
	}
	static label(e) {
		return U.find((t) => t.key === e)?.label ?? e;
	}
	static #e(e, t) {
		let n = ti.split(e, t), r = [...e.codes.filter(({ code: e }) => e === n.base), ...e.parts.filter(({ code: e }) => n.parts.has(e))].map(({ term: e }) => e);
		return r.length === 0 ? `“${t}”` : r.join(", ");
	}
}, ii = 864e5, K = class {
	static add(e, t) {
		return new Date(Date.parse(e) + t * ii).toISOString().slice(0, 10);
	}
	static local(e) {
		let t = e.getTimezoneOffset() * 6e4;
		return new Date(e.getTime() - t).toISOString().slice(0, 10);
	}
	static between(e, t) {
		return (Date.parse(t) - Date.parse(e)) / ii;
	}
}, ai = class {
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
}, oi = "http://www.w3.org/2000/svg", q = class e {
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
		let i = document.createElementNS(oi, t);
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
}, J = class e {
	static #e = /* @__PURE__ */ z({ message: /* @__PURE__ */ I() });
	static message(t) {
		let n = e.#e.safeParse(t);
		return n.success ? n.data.message : "The chart cannot be loaded";
	}
	static element(e) {
		let t = document.createElement("p");
		return t.className = "error", t.setAttribute("role", "alert"), t.textContent = e, t;
	}
}, si = "\n  :host { display: block; }\n  ha-card { padding: 16px; }\n  h2 { font-size: 1.15rem; font-weight: 500; margin: 0 0 12px; }\n  button, input, textarea { font: inherit; color: var(--primary-text-color); }\n  button {\n    min-height: 40px; min-width: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer;\n    border: 1px solid var(--divider-color); background: var(--card-background-color);\n  }\n  button:focus-visible, input:focus-visible, textarea:focus-visible, .day:focus-visible {\n    outline: 2px solid var(--primary-color); outline-offset: 1px;\n  }\n  button[aria-pressed=\"true\"], button.primary {\n    background: var(--primary-color); border-color: var(--primary-color);\n    color: var(--text-primary-color, #fff);\n  }\n  [hidden] { display: none !important; }\n  button:disabled { opacity: .5; cursor: default; }\n  input, textarea {\n    box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: 10px;\n    background: var(--card-background-color); padding: 8px 10px;\n  }\n  textarea { width: 100%; min-height: 60px; resize: vertical; }\n  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n  .between { justify-content: space-between; }\n  .muted { color: var(--secondary-text-color); }\n  .small { font-size: .85rem; }\n  .error { color: var(--error-color); margin: 8px 0 0; }\n  .field { margin-top: 14px; }\n  .field-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }\n  .field-head input { width: 96px; min-height: 0; padding: 4px 10px; text-align: right; }\n  .chips { display: flex; flex-wrap: wrap; gap: 6px; }\n  .parts { margin-top: 8px; padding-left: 10px; border-left: 2px solid var(--divider-color); }\n  .chip-code { margin-left: 6px; font-size: .75rem; opacity: .7; }\n  .actions { margin-top: 16px; }\n  .quick { width: 100%; min-height: 52px; }\n  .summary { margin: 0 0 8px; }\n  .version { margin: 8px 0; flex-wrap: nowrap; }\n  .strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 8px; }\n  .strip-day, .tile {\n    display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 0;\n    min-width: 0; font-size: .75rem; white-space: nowrap;\n  }\n  .strip-day[aria-pressed=\"true\"], .tile[aria-pressed=\"true\"] {\n    background: none; color: inherit; box-shadow: 0 0 0 2px var(--primary-color);\n  }\n  .mark, .stamp {\n    display: grid; place-items: center; color: #000; font-weight: 600;\n    border-radius: 6px; box-shadow: inset 0 0 0 1px var(--divider-color);\n  }\n  .mark { width: 26px; height: 26px; }\n  .stamp { width: 100%; height: 34px; font-size: .9rem; }\n  .mark.none, .stamp.none { color: var(--primary-text-color); }\n  .missing, .tile.empty { border-style: dashed; }\n  .missing .mark, .tile.empty .stamp { color: var(--error-color); box-shadow: none; }\n  .stamps { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; }\n  .tile { padding: 4px; }\n  .outlook { display: grid; gap: 4px; margin: 12px 0; padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color); }\n  .save {\n    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;\n    background: var(--ha-card-background, var(--card-background-color));\n  }\n  .plot { display: flex; }\n  .plot { margin-top: 12px; }\n  .wide { min-width: 100%; padding: 0 12px; box-sizing: border-box; }\n  details { margin-top: 14px; }\n  summary { cursor: pointer; min-height: 32px; line-height: 32px; }\n  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }\n  .red { background: #e06666; }\n  .green, .green_baby { background: #34a853; }\n  .white_baby { background: #ffffff; }\n  .badge.white_baby { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .peak { background: #00ffff; }\n  .menses { background: #e06666; }\n  .yellow, .yellow_baby, .yellow_plus { background: #ffff00; }\n  .peak_plus { background: #b6d7a8; }\n  .peak_type { background: #cdffff; }\n  .other_mucus { background: #ffffff; }\n  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .normal { background: #34a853; }\n  .none { background: transparent; color: var(--primary-text-color); }\n  .cycle { margin-top: 18px; }\n  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }\n  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }\n  .labels, .day { display: grid; grid-template-rows: repeat(10, 22px); font-size: .75rem; }\n  .labels {\n    position: sticky; left: 0; z-index: 1; padding-right: 8px;\n    background: var(--ha-card-background, var(--card-background-color));\n    color: var(--secondary-text-color); align-items: center; white-space: nowrap;\n  }\n  .day {\n    min-width: 42px; min-height: 0; padding: 0; border-radius: 0; border: 0;\n    border-right: 1px solid var(--divider-color); align-items: center; justify-items: center;\n  }\n  .day > span { white-space: nowrap; }\n  .day .code { color: #000; width: 100%; height: 100%; line-height: 22px; }\n  .day .code.none { color: var(--primary-text-color); }\n  .day[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--primary-color); background: none; color: inherit; }\n  .editor { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 8px; }\n  .legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }\n  table { border-collapse: collapse; width: 100%; font-size: .85rem; }\n  th, td { text-align: right; padding: 4px 8px; border-bottom: 1px solid var(--divider-color); }\n  th:first-child, td:first-child { text-align: left; }\n  .scroll { overflow-x: auto; }\n  svg text { fill: var(--secondary-text-color); font-size: 11px; }\n  .length { --series: light-dark(#257de0, #3987e5); }\n  .menses_days { --series: light-dark(#ec4647, #e34948); }\n  .intercourse_count { --series: light-dark(#f2a600, #c98500); }\n  .peak_days { --series: light-dark(#008a17, #008300); }\n  .final_peak_day { --series: light-dark(#6a4ce2, #9085e9); }\n  .days_post_peak { --series: light-dark(#00b894, #199e70); }\n  .series { display: flex; align-items: center; gap: 6px; min-height: 40px; }\n  button.series[aria-pressed=\"true\"] {\n    background: var(--card-background-color); border-color: var(--series);\n    color: var(--primary-text-color);\n  }\n  button.series[aria-pressed=\"false\"] { opacity: .5; }\n  .swatch { width: 14px; height: 4px; border-radius: 2px; background: var(--series); }\n  .lines { flex: 1; height: 260px; overflow: visible; }\n  .lines:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }\n  .lines polyline { fill: none; stroke: var(--series); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }\n  .lines circle { fill: var(--series); }\n  .cursor { stroke: var(--secondary-text-color); stroke-dasharray: 3 3; }\n  .form { margin-top: 12px; }\n  .centered { text-align: center; }\n  .date { justify-content: center; margin-top: 8px; }\n  .more { margin-top: 16px; }\n  .editor > p:first-child { margin-top: 0; }\n  .tip { min-height: 2.8em; }\n", Y = class extends HTMLElement {
	body = document.createElement("ha-card");
	#e = {};
	#t;
	#n = !1;
	#r;
	constructor() {
		super();
		let e = q.html("style", {}, si);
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
		return new ei(this.hass, this.#e.entry_id);
	}
	get dates() {
		return new ai(this.hass);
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
			this.body.replaceChildren(this.heading(), J.element(J.message(e)), q.button("Try Again", () => {
				this.#i();
			}));
		}
	}
	heading() {
		return q.html("h2", {}, this.#e.title ?? this.defaultTitle);
	}
	#i() {
		this.#a(), this.#n = !0, this.#r = this.client.subscribe(() => void this.reload()), this.#r.catch(() => void 0), this.reload();
	}
	#a() {
		this.#n = !1, this.#r?.then((e) => e()).catch(() => void 0), this.#r = void 0;
	}
}, ci = class e {
	root;
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	constructor(t, n, r) {
		this.#e = t, this.#a = r, this.#t = q.html("input", {
			properties: {
				value: n,
				maxLength: 100,
				autocomplete: "off",
				autocapitalize: "off"
			},
			attributes: { "aria-label": `${t.label} Code` },
			on: { input: () => {
				this.#d();
			} }
		}), this.#n = t.codes.map((e) => this.#o(e)), this.#r = t.parts.map((e) => this.#s(e)), this.#i = e.#l("chips parts", this.#r), this.root = this.#p(), this.#f();
	}
	#o({ code: e, term: t }) {
		return {
			element: this.#c(t, e, (t) => t.withBase(e)),
			isChosen: (t) => t.base === e
		};
	}
	#s({ code: e, term: t }) {
		return {
			element: this.#c(t, e, (t) => t.withPart(e)),
			isChosen: (t) => t.parts.has(e)
		};
	}
	#c(e, t, n) {
		return q.html("button", {
			properties: { type: "button" },
			attributes: { "aria-label": e },
			on: { click: () => {
				this.#t.value = n(this.#u), this.#d();
			} }
		}, e, e === t ? null : q.styled("span", "chip-code", t));
	}
	static #l(e, t) {
		return q.styled("div", e, ...t.map((e) => e.element));
	}
	get #u() {
		return ti.split(this.#e, this.#t.value);
	}
	#d() {
		this.#f(), this.#a(this.#t.value);
	}
	#f() {
		let e = this.#u;
		for (let { element: t, isChosen: n } of [...this.#n, ...this.#r]) t.setAttribute("aria-pressed", String(n(e)));
		let { partsFollow: t, parts: n } = this.#e;
		this.#i.hidden = n.length === 0 || t !== void 0 && e.parts.size === 0 && !t.includes(e.base);
	}
	#p() {
		let { label: t } = this.#e, n = q.styled("div", "field", q.styled("div", "field-head", q.html("span", {}, t), this.#t), e.#l("chips", this.#n), this.#i);
		return n.role = "group", n.ariaLabel = t, n;
	}
}, li = class {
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
}, ui = class e {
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
			this.#n = new li(t.observation), this.#r = t.history;
		} catch (t) {
			if (this.#t !== e) return;
			this.#n = void 0, this.#i = J.message(t);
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
			this.#a = !1, this.#i = J.message(e), this.#c();
		}
	}
	#c() {
		let t = this.#n, n = this.#i === "" ? [] : [J.element(this.#i)];
		if (t === void 0) {
			this.root.replaceChildren(...n);
			return;
		}
		let r = this.#l(), i = q.styled("p", "summary small muted"), a = q.button(this.#a ? "Saving…" : "Save", () => void this.#s(t.changes), { properties: { className: "primary" } }), o = q.button("Undo Changes", () => {
			t.undo(), this.#c();
		}), s = q.button("Clear Day…", () => {
			this.#o = !0, this.#c();
		}, { properties: { disabled: this.#a } }), c = () => {
			a.disabled = o.disabled = !t.isDirty || this.#a, r.hidden = !t.isNew || t.isDirty, s.hidden = t.isNew || t.isDirty || this.#o;
			let e = G.words(t.current);
			i.textContent = e.length === 0 ? "Nothing recorded yet." : e.join(" · ");
		};
		c(), this.root.replaceChildren(r, ...e.#f(t, c), q.styled("div", "save", i, q.styled("div", "row", a, o, s)), ...this.#o ? [this.#u()] : [], ...n, ...this.#p());
	}
	#l() {
		let e = {
			type: "0",
			frequency: "AD"
		};
		return q.button("Dry, All Day", () => void this.#s(e), { properties: {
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
		return q.styled("div", "actions editor", q.html("p", {}, `Clear everything recorded for ${this.#e.dates.long(this.#t)}? You can bring it back from Saved Versions.`), q.styled("div", "row", q.button("Cancel", () => {
			this.#o = !1, this.#c();
		}), q.button("Clear Day", () => void this.#s(e), { properties: {
			className: "primary",
			disabled: this.#a
		} })));
	}
	#d(e) {
		this.#n?.replace(e), this.#o = !1, this.#c();
	}
	static #f(e, t) {
		let n = q.html("textarea", {
			properties: {
				value: e.current.notes,
				maxLength: 4e3
			},
			attributes: { "aria-label": "Notes" },
			on: { input: () => {
				e.set("notes", n.value), t();
			} }
		});
		return [...U.map((n) => new ci(n, e.current[n.key], (r) => {
			e.set(n.key, r), t();
		}).root), q.styled("div", "field", q.styled("div", "field-head", "Notes"), n)];
	}
	#p() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [q.html("details", {}, q.styled("summary", "muted small", `Saved Versions (${e})`), ...this.#r.map((e, t) => this.#m(e, t === 0)))];
	}
	#m({ recorded_at: e, observation: t }, n) {
		let r = this.#e.dates.moment(e), i = q.html("span", {}, q.styled("span", "muted", `${r}: `), t === null ? "Cleared" : G.words(t).join(" · ")), a = t === null || n ? null : q.button("Use This Version", () => {
			this.#d(t);
		}, { attributes: { "aria-label": `Use the Version of ${r}` } });
		return q.styled("div", "row between small version", i, a);
	}
}, di = 14, ea = class e {
	static render(t) {
		let n = new Map(t.cycles.flatMap((e) => e.days).map((e) => [e.date, e])), r = t.cycles.at(-1)?.start ?? t.today, i = Array.from({ length: di }, (e, n) => K.add(t.today, n + 1 - di)).filter((e) => e >= r), a = q.styled("div", "strip", ...i.map((r) => e.#e(t, r, n.get(r))));
		return a.role = "group", a.ariaLabel = "Recent Days", a;
	}
	static #e(e, t, n) {
		let { dates: r, selected: i, today: a } = e, o = n === void 0 ? t === a ? "open" : "missing" : "done", s = n?.stamp ?? "none", c = s === "none" ? [] : [W[s].meaning.toLowerCase()], l = o === "done" ? "recorded" : "not recorded";
		return q.html("button", {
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
		}, q.styled("span", "muted", r.format(t, { weekday: "narrow" })), q.styled("span", `mark ${s}`, {
			done: "✓",
			missing: "!",
			open: ""
		}[o]), q.html("span", {}, r.format(t, { day: "numeric" })));
	}
}, ta = class e {
	static render(t, n) {
		return t.fertility_text === null ? [] : [q.styled("div", "outlook", e.#e("Today", t.fertility_text), e.#e("Next Menses", e.#t(t, n)), ...t.concerns.map(({ text: t }) => e.#e("Ask About", t)))];
	}
	static #e(e, t) {
		return q.html("div", {}, q.styled("span", "muted", `${e}: `), t);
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
}, na = 2, ra = class e extends Y {
	defaultTitle = "Daily Entry";
	#e = new ui(this);
	#t;
	#n = !1;
	#r = "";
	async load() {
		let [t, n] = await Promise.all([this.client.overview(), this.client.newestCycles(na)]), r = this.#t, i = r?.date === r?.overview.today && !this.#e.isDirty, a = r === void 0 ? e.#i(t.today) : i ? t.today : r.date;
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
			this.#r = J.message(e), this.#l();
		}
	}
	#l() {
		let { cycle: e, overview: t } = this.#a;
		this.body.replaceChildren(this.heading(), ...this.#u(), ...ta.render(t.outlook, this.dates), this.#d(), this.#f(), ...this.#r === "" ? [] : [J.element(this.#r)], e === void 0 ? q.html("p", {}, "Start a cycle to record this day.") : q.styled("div", "form", this.#e.root), ...this.#p()), this.#r = "";
	}
	#u() {
		let { overview: e, recent: t, date: n } = this.#a;
		if (t.length === 0) return [];
		let r = e.outlook.missing_days, i = r.findLast((e) => e !== n), a = String(r.length);
		return [ea.render({
			cycles: t,
			today: e.today,
			selected: n,
			dates: this.dates,
			select: (e) => void this.#s(e)
		}), q.styled("div", "row between small", r.length === 0 ? "Every earlier day of this cycle is recorded." : `Days missing in this cycle: ${a}`, i === void 0 ? null : q.button("Open Missing Day", () => void this.#s(i)))];
	}
	#d() {
		let { date: e, cycle: t, overview: n } = this.#a, r = this.dates.long(e), i = t === void 0 ? "Before the first cycle" : `Cycle day ${String(K.between(t.start, e) + 1)}`, a = (t, r, i) => q.button(t, () => void this.#s(K.add(e, i)), {
			attributes: { "aria-label": r },
			properties: { disabled: i > 0 && e >= n.today }
		});
		return q.styled("div", "row between", a("‹", "Previous Day", -1), q.styled("div", "centered", q.html("div", {}, e === n.today ? `Today, ${r}` : r), q.styled("div", "muted small", i)), a("›", "Next Day", 1));
	}
	#f() {
		let { date: e, overview: t } = this.#a, n = q.html("input", {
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
		return q.styled("div", "row date", n, e === t.today ? null : q.button("Go to Today", () => void this.#s(t.today)));
	}
	#p() {
		let { date: e, cycle: t } = this.#a;
		if (t?.start === e) return [];
		let n = (e) => {
			this.#n = e, this.#l();
		};
		if (!this.#n) {
			let e = q.button("Start New Cycle…", () => {
				n(!0);
			});
			return [q.styled("div", "actions", e)];
		}
		return [q.styled("div", "actions editor", q.html("p", {}, `Make ${this.dates.long(e)} day 1 of a new cycle?`), q.styled("div", "row", q.button("Cancel", () => {
			n(!1);
		}), q.button("Start Cycle", () => void this.#c(), { properties: { className: "primary" } })))];
	}
}, X = class e {
	static stats(e) {
		let t = [
			["Days", e.length],
			["Menses Days", e.menses_days],
			["Intercourse", e.intercourse_count],
			["Peak Days", e.peak_days],
			["Final Peak Day", e.final_peak_day],
			["Days Post Peak", e.days_post_peak]
		];
		return q.styled("div", "stats small muted", ...t.map(([e, t]) => q.html("span", {}, `${e}: ${String(t ?? "–")}`)));
	}
	static day(t, n, r = []) {
		return [
			n.long(t.date),
			e.stamp(t),
			...r,
			...G.words(t)
		];
	}
	static stamp({ stamp: e, stamp_reason: t }) {
		return e === null || t === null ? "No stamp" : `${W[e].name} stamp (${ri[t]})`;
	}
}, ia = [
	"Day",
	"Date",
	"Stamp",
	"Mucus",
	"How Often",
	"Bleeding",
	"Pain",
	"Intercourse",
	"Peak",
	"Notes"
], aa = class {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(e, t) {
		let n = q.styled("div", "grid", q.styled("div", "labels", ...ia.map((e) => q.html("span", {}, e))), ...e.days.map((e) => this.#r(e, e.date === t)));
		return n.dataset.start = e.start, n;
	}
	#r(e, t) {
		let n = e.stamp ?? "none", r = this.#t === "stamps" ? n : e.day_type ?? "none", i = X.day(e, this.#e, this.#t === "stamps" || e.day_type === null ? [] : [ni[e.day_type]]), a = [
			e.type,
			e.frequency,
			e.menses,
			e.pain,
			e.intercourse,
			e.peak
		];
		return q.html("button", {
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
		}, q.styled("span", "muted", String(e.cycle_day)), q.html("span", {}, this.#e.short(e.date)), q.styled("span", `code ${n}`, n.endsWith("_baby") ? "👶" : ""), ...a.map((e) => q.styled("span", `code ${r}`, e)), q.html("span", {}, e.notes === "" ? "" : "✎"));
	}
}, oa = class e {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(e, t, n) {
		let r = new Map(e.days.map((e) => [e.date, e])), i = Math.max(0, K.between(e.start, t) + 1);
		return q.styled("div", "stamps", ...Array.from({ length: i }, (t, i) => {
			let a = K.add(e.start, i);
			return this.#r(a, i + 1, r.get(a), a === n);
		}));
	}
	#r(t, n, r, i) {
		let a = r === void 0 ? [this.#e.long(t), "not recorded"] : X.day(r, this.#e);
		return q.html("button", {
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
		}, q.html("span", {}, String(n)), q.styled("span", `stamp ${r?.stamp ?? "none"}`, r === void 0 ? t === this.#t ? "" : "!" : e.#i(r)), q.styled("span", "muted", this.#e.short(t)));
	}
	static #i(e) {
		return `${e.stamp?.endsWith("_baby") === !0 ? "👶" : ""}${e.peak}${e.notes === "" ? "" : "✎"}`;
	}
}, sa = {
	stamps: "Stamps",
	codes: "All Codes"
}, ca = 8, la = {
	missing: "nothing recorded from this day until the next entry",
	no_mucus_record: "light bleeding without a mucus record; the rules ask for both",
	peak_without_mucus: "marked Peak without peak-type mucus"
}, ua = class extends Y {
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
		this.#o?.isDirty !== !0 && (this.#o?.date === e ? this.#c() : (this.#o = new ui(this), await this.#o.open(e), this.#l()));
	}
	#c() {
		this.#o = void 0, this.#l();
	}
	#l() {
		let e = new Map(this.#f.map((e) => [e.dataset.start, e.scrollLeft])), { cycles: t } = this.#a;
		this.body.replaceChildren(q.styled("div", "row between", this.heading(), this.#u()), ...t.map((e, n) => this.#d(e, t[n - 1])), ...this.#p(), ...this.#h(), ...this.#g());
		for (let [t, n] of this.#f.entries()) n.scrollLeft = e.get(n.dataset.start) ?? (t === 0 ? n.scrollWidth : 0);
	}
	#u() {
		return q.styled("div", "row", ...["stamps", "codes"].map((e) => q.button(sa[e], () => {
			this.#e = e, this.#l();
		}, { attributes: { "aria-pressed": String(e === this.#e) } })));
	}
	#d(e, t) {
		let n = this.#o?.date, r = t === void 0 ? this.#t : K.add(t.start, -1), i = (e) => void this.#s(e), a = this.#e === "stamps" ? new oa(this.dates, this.#t, i).render(e, r, n) : new aa(this.dates, this.#i, i).render(e, n), o = n !== void 0 && n >= e.start && n <= r;
		return q.styled("section", "cycle", q.html("strong", {}, this.dates.long(e.start)), X.stats(e), a, o ? this.#m() : null);
	}
	get #f() {
		return [...this.body.querySelectorAll(".grid")];
	}
	#p() {
		let { total: e, cycles: t } = this.#a;
		if (e === 0) return [q.html("p", {}, "No cycles yet. Start one on the Daily Entry card.")];
		let n = e - t.length;
		return n <= 0 ? [] : [q.button(`Show Older Cycles (${String(n)})`, () => {
			this.#n += ca, this.reload();
		}, { properties: { className: "more" } })];
	}
	#m() {
		return this.#o === void 0 ? null : q.styled("div", "editor", q.styled("div", "row between", q.html("strong", {}, this.dates.long(this.#o.date)), q.button("Close", () => {
			this.#c();
		})), this.#o.root);
	}
	#h() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [q.html("details", {}, q.html("summary", {}, `Check These Entries (${e})`), q.styled("p", "muted small", "Unknown codes, missing days, and records that the rules do not expect. Nothing is changed for you."), ...this.#r.map((e) => q.styled("p", "small", `${this.dates.long(e.date)}: `, la[e.field] ?? `${G.label(e.field)} “${e.value}”`)))];
	}
	#g() {
		let e = (e) => q.styled("div", "legend", ...e.map(([e, t]) => q.styled("span", `badge ${e}`, e.endsWith("_baby") ? `👶 ${t}` : t)));
		return [
			e(Object.entries(W).map(([e, { name: t, meaning: n }]) => [e, `${t}: ${n}`])),
			...this.#i === "stamps" ? [] : [e(Object.entries(ni))],
			q.styled("p", "muted small", "Stamps follow the published charting rules and your options. They do not replace your practitioner.")
		];
	}
}, Z = 1e3, da = 90, eo = 6, to = 9, no = /* @__PURE__ */ new Map([["ArrowLeft", -1], ["ArrowRight", 1]]), ro = class e {
	#e;
	#t;
	#n;
	#r = q.svg("line", {
		y1: "4%",
		y2: `${String(da)}%`,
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
		let n = this.#t.flatMap(({ cycle: e }) => t.map(({ key: t }) => e[t] ?? 0)), r = Math.max(10, Math.ceil(Math.max(0, ...n) / 10) * 10), i = q.svg("svg", {
			class: "lines",
			tabindex: 0,
			role: "application",
			"aria-label": "Cycle numbers over time. Use the arrow keys to move between cycles.",
			style: `min-width: ${String(this.#t.length * to)}px`
		}, ...e.#a(r), ...this.#o(), this.#r, ...this.#s(t, r), ...this.#c(t, r));
		return i.addEventListener("pointermove", (e) => {
			this.#u(e, i);
		}), i.addEventListener("pointerdown", (e) => {
			this.#u(e, i);
		}), i.addEventListener("keydown", (e) => {
			let t = no.get(e.key);
			t !== void 0 && (e.preventDefault(), this.#d(this.#i + t));
		}), q.styled("div", "scroll", q.styled("div", "plot wide", i));
	}
	static #a(t) {
		let n = t > 50 ? 20 : 10;
		return Array.from({ length: Math.floor(t / n) + 1 }, (e, t) => t * n).flatMap((n) => {
			let r = `${String(e.#l(n, t))}%`;
			return [q.svg("line", {
				x1: 0,
				x2: "100%",
				y1: r,
				y2: r,
				stroke: "var(--divider-color)"
			}), q.svg("text", {
				x: 0,
				y: r,
				dy: -3
			}, String(n))];
		});
	}
	#o() {
		let e = Math.ceil(this.#t.length / eo);
		return this.#t.flatMap(({ cycle: t, x: n }, r) => r % e === 0 ? [q.svg("text", {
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
			return r.filter((e) => e.length > 1).map((e) => q.svg("polyline", {
				points: e.join(" "),
				class: t
			}));
		});
		return [q.svg("svg", {
			viewBox: `0 0 ${String(Z)} ${String(Z)}`,
			preserveAspectRatio: "none",
			width: "100%",
			height: "100%"
		}, ...r)];
	}
	#c(t, n) {
		return t.flatMap(({ key: t }) => this.#t.flatMap(({ cycle: r, x: i }) => {
			let a = r[t];
			return a === null ? [] : [q.svg("circle", {
				cx: `${String(i)}%`,
				cy: `${String(e.#l(a, n))}%`,
				r: 2.5,
				class: t
			})];
		}));
	}
	static #l(e, t) {
		return da - 86 * e / t;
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
}, Q = [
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
], io = [
	{
		type: "fertility-chart-entry",
		element: ra,
		name: "Fertility Chart: Daily Entry",
		description: "Record a day and start cycles."
	},
	{
		type: "fertility-chart-grid",
		element: ua,
		name: "Fertility Chart: Chart",
		description: "Every cycle, day by day, with editing."
	},
	{
		type: "fertility-chart-trends",
		element: class extends Y {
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
				this.body.replaceChildren(this.heading(), this.#i(), ...e.length === 0 ? [q.html("p", {}, "No cycles yet")] : this.#a(e), ...e.length === 0 ? [] : [this.#s(), this.#c(e)]);
				let t = this.body.querySelector(".scroll");
				t !== null && (t.scrollLeft = t.scrollWidth);
			}
			#i() {
				return q.styled("div", "row", ...Q.map(([e, t]) => q.button(t, () => {
					this.#t = e, this.#r();
				}, { attributes: { "aria-pressed": String(this.#t === e) } })));
			}
			#a(e) {
				let t = $.filter(({ key: e }) => !this.#n.has(e)), n = q.styled("p", "tip small", "Point at a cycle for its numbers");
				return n.ariaLive = "polite", [new ro(this.dates, e.toReversed(), (e) => {
					n.textContent = this.#o(e, t);
				}).render(t), n];
			}
			#o(e, t) {
				let n = t.map(({ key: t, label: n }) => `${n} ${String(e[t] ?? "–")}`), r = e === this.#e[0] ? ["still in progress"] : [];
				return `${this.dates.long(e.start)}: ${[...n, ...r].join(", ")}`;
			}
			#s() {
				return q.styled("div", "row small", ...$.map(({ key: e, label: t }) => {
					let n = q.button(t, () => {
						this.#n.delete(e) || this.#n.add(e), this.#r();
					}, {
						properties: { className: `series ${e}` },
						attributes: { "aria-pressed": String(!this.#n.has(e)) }
					});
					return n.prepend(q.styled("span", "swatch")), n;
				}));
			}
			#c(e) {
				let t = (e, t) => q.html("tr", {}, ...t.map((t) => q.html(e, {}, String(t ?? "–"))));
				return q.html("details", {}, q.html("summary", {}, "Show Table"), q.styled("div", "scroll", q.html("table", {}, t("th", ["Start", ...$.map(({ label: e }) => e)]), ...e.map((e) => t("td", [this.dates.format(e.start, {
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
		for (let { type: t, element: n, name: r, description: i } of io) customElements.get(t) === void 0 && (customElements.define(t, n), e.push({
			type: t,
			name: r,
			description: i,
			preview: !1
		}));
	}
}).register();
