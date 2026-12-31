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
function _(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function v(e) {
	return typeof e == "string" ? e : e?.message;
}
function ne(e) {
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
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : v(e.inst?._zod.def?.error?.(e)) ?? v(a?.(e)) ?? v(t?.error?.(e)) ?? v(n.customError?.(e)) ?? v(n.localeError?.(e)) ?? "Invalid input", s = {};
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
var T, E = {
	value: void 0,
	enumerable: !1
}, se = "captureStackTrace" in Error ? Error : null;
function ce(e) {
	let t = se;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return se = null, new e();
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
function D(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			E.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", E);
			} finally {
				E.value = void 0;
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
		let t = r?.Parent ? ce(l) : this;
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
var O = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
};
(T = globalThis).__zod_globalConfig ?? (T.__zod_globalConfig = {});
var k = globalThis.__zod_globalConfig;
function A(e) {
	return e && Object.assign(k, e), k;
}
var le = {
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
}, j = {
	value: void 0,
	enumerable: !1
}, M = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), N = /* @__PURE__ */ D("$ZodError", (e, t) => {
	e.name = "$ZodError", j.value = t, Object.defineProperty(e, "issues", j), j.value = void 0, Object.defineProperty(e, "message", le);
	let n = Object.getPrototypeOf(e);
	M.has(n) || (M.add(n), Object.defineProperty(n, "toString", {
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
}, void 0, { Parent: Error }), ue = /* @__PURE__*/ ((e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new O();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, A())));
			throw u(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(N), de = /* @__PURE__*/ ((e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, A())));
			throw u(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(N), et = /* @__PURE__*/ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new O();
	return a.issues.length ? P(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(N);
function P(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => b(e, n, A()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var tt = /* @__PURE__*/ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? P(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(N), nt = /^[\s\S]{0,}$/, rt = /^-?\d+(?:\.\d+)?$/, it = {
	major: 4,
	minor: 6,
	patch: 7
}, F = /*@__PURE__*/ D("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = it;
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
				if (s instanceof Promise && r?.async === !1) throw new O();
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
				if (a.async === !1) throw new O();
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
				if (a.async === !1) throw new O();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return function(e, t, n) {
			return x(e, t, n, !1);
		}(this, "~standard", ot(this));
	},
	set "~standard"(e) {
		x(this, "~standard", e);
	}
}), I = (e, t) => e.issues.length ? { issues: e.issues.map((e) => b(e, t, A())) } : { value: e.value };
async function at(e, t) {
	let n = { async: !0 };
	return I(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function ot(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return I(r, n);
			} catch {}
			return at(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var st = /*@__PURE__*/ D("$ZodString", (e, t) => {
	F.init(e, t), e._zod.pattern = t.pattern ?? nt, e._zod.parse = (n, r) => {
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
}), ct = /*@__PURE__*/ D("$ZodNumber", (e, t) => {
	F.init(e, t), e._zod.pattern = rt, e._zod.parse = (n, r) => {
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
});
function lt(e, t) {
	let n = ne(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of ne(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, y(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var ut = (e) => Array.isArray(e) ? e.length : -1;
function L(e, t, n) {
	e.issues.length && t.issues.push(..._(n, e.issues)), t.value[n] = e.value;
}
var dt = /*@__PURE__*/ D("$ZodArray", (e, t) => {
	F.init(e, t);
	let n = k.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => L(t, r, e)));
			else if (L(c, r, e), s && c.issues.length !== 0 && g(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, lt(e, ut);
});
function R(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(..._(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var en = [];
function tn(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : en, i = r.length ? [...t, ...r] : t;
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
function nn(e, t, n, r, i, a, o) {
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
		a instanceof Promise ? e.push(a.then((e) => R(e, n, i, t, d, f))) : R(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var rn = /*@__PURE__*/ D("$ZodObject", (e, t) => {
	F.init(e, t);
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
	}(() => tn(t));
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
	let s = d, c = t.catchall, l, u = k.memoizer;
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
			l instanceof Promise ? i.push(l.then((n) => R(n, t, e, r, s, c))) : R(l, t, e, r, s, c);
		}
		return c ? nn(i, r, t, n, o.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), an = /*@__PURE__*/ D("$ZodEnum", (t, n) => {
	F.init(t, n);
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
}), on = /*@__PURE__*/ D("$ZodNullable", (e, t) => {
	F.init(e, t), w(e, "optin", (e) => e.def.innerType._zod.optin), w(e, "optout", (e) => e.def.innerType._zod.optout), w(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${function(e) {
			let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
			return e.slice(t, n);
		}(t.source)}|null)$`) : void 0;
	}), w(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
});
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function z(e) {
	return e.checks &&= [...e.checks], e;
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/mini/schemas.js
var B = /*@__PURE__*/ D("ZodMiniType", (e, t) => {
	if (!e._zod) throw Error("Uninitialized schema in ZodMiniType.");
	F.init(e, t), e.def = t, e.type = t.type;
}, {
	get with() {
		return this.check;
	},
	set with(e) {
		x(this, "with", e);
	},
	parse(e, t) {
		return ue(this, e, t, { callee: this.parse });
	},
	parseAsync(e, t) {
		return de(this, e, t, { callee: this.parseAsync });
	},
	safeParse(e, t) {
		return et(this, e, t);
	},
	safeParseAsync(e, t) {
		return tt(this, e, t);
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
}), sn = /*@__PURE__*/ D("ZodMiniString", (e, t) => {
	st.init(e, t), B.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function V(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(z({
			type: "string",
			...h(t)
		}));
	}(sn, e);
}
var cn = /*@__PURE__*/ D("ZodMiniNumber", (e, t) => {
	ct.init(e, t), B.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function H(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(z({
			type: "number",
			checks: [],
			...h(t)
		}));
	}(cn, e);
}
var ln = /*@__PURE__*/ D("ZodMiniArray", (e, t) => {
	dt.init(e, t), B.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function U(e, t) {
	return new ln({
		type: "array",
		element: e,
		...h(t)
	});
}
var un = /*@__PURE__*/ D("ZodMiniObject", (e, t) => {
	rn.init(e, t), B.init(e, t), oe(e, "shape", (e) => e._zod.def.shape, !1);
});
// @__NO_SIDE_EFFECTS__
function W(e, t) {
	return new un({
		type: "object",
		shape: e ?? {},
		...h(t)
	});
}
// @__NO_SIDE_EFFECTS__
function G(e, t) {
	return ee(e, t);
}
var dn = /*@__PURE__*/ D("ZodMiniEnum", (e, t) => {
	an.init(e, t), B.init(e, t), e.options = [...e._zod.values];
});
// @__NO_SIDE_EFFECTS__
function er(e, t) {
	return new dn({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...h(t)
	});
}
var tr = /*@__PURE__*/ D("ZodMiniNullable", (e, t) => {
	on.init(e, t), B.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function K(e) {
	return new tr({
		type: "nullable",
		innerType: e
	});
}
// src/chart/models.ts
var q = class e {
	static dayType = /* @__PURE__ */ er([
		"peak",
		"menses",
		"yellow_plus",
		"peak_plus",
		"yellow",
		"peak_type",
		"other_mucus",
		"normal"
	]);
	static observation = /* @__PURE__ */ W({
		type: /* @__PURE__ */ V(),
		frequency: /* @__PURE__ */ V(),
		menses: /* @__PURE__ */ V(),
		pain: /* @__PURE__ */ V(),
		intercourse: /* @__PURE__ */ V(),
		peak: /* @__PURE__ */ V(),
		notes: /* @__PURE__ */ V()
	});
	static day = /* @__PURE__ */ G(e.observation, {
		date: /* @__PURE__ */ V(),
		cycle_day: /* @__PURE__ */ H(),
		day_type: /* @__PURE__ */ K(e.dayType)
	});
	static summary = /* @__PURE__ */ W({
		start: /* @__PURE__ */ V(),
		length: /* @__PURE__ */ H(),
		menses_days: /* @__PURE__ */ H(),
		intercourse_count: /* @__PURE__ */ H(),
		peak_days: /* @__PURE__ */ H(),
		final_peak_day: /* @__PURE__ */ K(/* @__PURE__ */ H()),
		days_post_peak: /* @__PURE__ */ K(/* @__PURE__ */ H())
	});
	static cycle = /* @__PURE__ */ G(e.summary, { days: /* @__PURE__ */ U(e.day) });
	static revision = /* @__PURE__ */ W({
		recorded_at: /* @__PURE__ */ V(),
		observation: /* @__PURE__ */ K(e.observation)
	});
	static overview = /* @__PURE__ */ W({
		today: /* @__PURE__ */ V(),
		cycles: /* @__PURE__ */ U(e.summary),
		review: /* @__PURE__ */ U(/* @__PURE__ */ W({
			date: /* @__PURE__ */ V(),
			field: /* @__PURE__ */ V(),
			value: /* @__PURE__ */ V()
		}))
	});
	static cyclePage = /* @__PURE__ */ W({
		total: /* @__PURE__ */ H(),
		cycles: /* @__PURE__ */ U(e.cycle)
	});
	static dayRecord = /* @__PURE__ */ W({
		observation: e.observation,
		history: /* @__PURE__ */ U(e.revision)
	});
}, nr = 50, rr = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async overview() {
		return q.overview.parse(await this.#n("overview"));
	}
	async newestCycles(e) {
		let t = [], n = 1e400;
		for (; t.length < Math.min(e, n);) {
			let r = Math.min(nr, e - t.length), i = q.cyclePage.parse(await this.#n("cycles", {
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
		return q.dayRecord.parse(await this.#n("day", { date: e }));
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
}, ir = class e {
	base;
	parts;
	#e;
	constructor(e, t, n) {
		this.#e = e, this.base = t, this.parts = n;
	}
	static split(t, n) {
		let r = t.codes.toSorted((e, t) => t.length - e.length);
		for (let i of [...r, ""]) {
			let r = Array.from(n.slice(i.length));
			if (n.startsWith(i) && r.every((e) => t.parts.includes(e))) return new e(t, i, new Set(r));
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
		return e + this.#e.parts.filter((e) => t.has(e)).join("");
	}
}, J = [
	{
		key: "type",
		label: "Type",
		codes: [
			"0",
			"2",
			"2W",
			"4",
			"6",
			"8",
			"10",
			"10DL",
			"10SL",
			"10WL"
		],
		parts: [
			"B",
			"G",
			"P",
			"R",
			"Y",
			"C",
			"K",
			"L"
		]
	},
	{
		key: "frequency",
		label: "Frequency",
		codes: [
			"x1",
			"x2",
			"x3",
			"AD"
		],
		parts: []
	},
	{
		key: "menses",
		label: "Menses",
		codes: [
			"H",
			"M",
			"L",
			"VL"
		],
		parts: ["B"]
	},
	{
		key: "pain",
		label: "Abdominal Pain",
		codes: ["RAP", "LAP"],
		parts: []
	},
	{
		key: "intercourse",
		label: "Intercourse",
		codes: [
			"I",
			"(I)",
			"[I]",
			"[(I)]"
		],
		parts: []
	},
	{
		key: "peak",
		label: "Peak",
		codes: [
			"P",
			"1",
			"2",
			"3",
			"Y",
			"Y1",
			"Y2",
			"Y3"
		],
		parts: []
	}
], ar = {
	type: "Type",
	frequency: "Frequency",
	menses: "Menses",
	pain: "Abdominal Pain",
	intercourse: "Intercourse",
	peak: "Peak",
	notes: "Notes"
}, or = {
	peak: "Peak",
	menses: "Menses",
	yellow_plus: "Yellow+",
	peak_plus: "Peak+",
	yellow: "Yellow",
	peak_type: "Peak Type",
	other_mucus: "Other Mucus",
	normal: "Normal"
}, Y = class {
	static filled(e) {
		return [...J.map((e) => e.key), "notes"].filter((t) => e[t] !== "").map((t) => `${ar[t]} ${e[t]}`);
	}
	static label(e) {
		return new Map(Object.entries(ar)).get(e) ?? e;
	}
}, sr = 864e5, cr = class {
	static add(e, t) {
		return new Date(Date.parse(e) + t * sr).toISOString().slice(0, 10);
	}
	static between(e, t) {
		return (Date.parse(t) - Date.parse(e)) / sr;
	}
}, lr = class {
	#e;
	#t;
	constructor(e) {
		this.#t = e, this.#e = e.locale?.language ?? "en";
	}
	format(e, t) {
		return new Intl.DateTimeFormat(this.#e, {
			timeZone: "UTC",
			...t
		}).format(new Date(e));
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
}, ur = "http://www.w3.org/2000/svg", X = class e {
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
		let i = document.createElementNS(ur, t);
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
}, Z = class e {
	static #e = /* @__PURE__ */ W({ message: /* @__PURE__ */ V() });
	static message(t) {
		let n = e.#e.safeParse(t);
		return n.success ? n.data.message : "The chart cannot be loaded";
	}
	static element(e) {
		let t = document.createElement("p");
		return t.className = "error", t.setAttribute("role", "alert"), t.textContent = e, t;
	}
}, dr = "\n  :host { display: block; }\n  ha-card { padding: 16px; }\n  h2 { font-size: 1.15rem; font-weight: 500; margin: 0 0 12px; }\n  button, input, textarea { font: inherit; color: var(--primary-text-color); }\n  button {\n    min-height: 40px; min-width: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer;\n    border: 1px solid var(--divider-color); background: var(--card-background-color);\n  }\n  button:focus-visible, input:focus-visible, textarea:focus-visible, .day:focus-visible {\n    outline: 2px solid var(--primary-color); outline-offset: 1px;\n  }\n  button[aria-pressed=\"true\"], button.primary {\n    background: var(--primary-color); border-color: var(--primary-color);\n    color: var(--text-primary-color, #fff);\n  }\n  [hidden] { display: none; }\n  button:disabled { opacity: .5; cursor: default; }\n  input, textarea {\n    box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: 10px;\n    background: var(--card-background-color); padding: 8px 10px;\n  }\n  textarea { width: 100%; min-height: 60px; resize: vertical; }\n  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n  .between { justify-content: space-between; }\n  .muted { color: var(--secondary-text-color); }\n  .small { font-size: .85rem; }\n  .error { color: var(--error-color); margin: 8px 0 0; }\n  .field { margin-top: 14px; }\n  .field-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }\n  .field-head input { width: 96px; text-align: right; }\n  .chips { display: flex; flex-wrap: wrap; gap: 6px; }\n  .actions { margin-top: 16px; }\n  .save {\n    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;\n    background: var(--ha-card-background, var(--card-background-color));\n  }\n  .plot { display: flex; }\n  .plot svg { display: block; flex: none; }\n  details { margin-top: 14px; }\n  summary { cursor: pointer; min-height: 32px; line-height: 32px; }\n  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }\n  .peak { background: #00ffff; }\n  .menses { background: #e06666; }\n  .yellow, .yellow_plus { background: #ffff00; }\n  .peak_plus { background: #b6d7a8; }\n  .peak_type { background: #cdffff; }\n  .other_mucus { background: #ffffff; }\n  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .normal { background: #34a853; }\n  .none { background: transparent; color: var(--primary-text-color); }\n  .cycle { margin-top: 18px; }\n  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }\n  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }\n  .labels, .day { display: grid; grid-template-rows: repeat(9, 22px); font-size: .75rem; }\n  .labels {\n    position: sticky; left: 0; z-index: 1; padding-right: 8px;\n    background: var(--ha-card-background, var(--card-background-color));\n    color: var(--secondary-text-color); align-items: center; white-space: nowrap;\n  }\n  .day {\n    min-width: 42px; min-height: 0; padding: 0; border-radius: 0; border: 0;\n    border-right: 1px solid var(--divider-color); align-items: center; justify-items: center;\n  }\n  .day > span { white-space: nowrap; }\n  .day .code { color: #000; width: 100%; height: 100%; line-height: 22px; }\n  .day .code.none { color: var(--primary-text-color); }\n  .day[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--primary-color); background: none; color: inherit; }\n  .editor { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 8px; }\n  .legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }\n  table { border-collapse: collapse; width: 100%; font-size: .85rem; }\n  th, td { text-align: right; padding: 4px 8px; border-bottom: 1px solid var(--divider-color); }\n  th:first-child, td:first-child { text-align: left; }\n  .scroll { overflow-x: auto; }\n  svg text { fill: var(--secondary-text-color); font-size: 11px; }\n  .before { fill: #2a78d6; background: #2a78d6; }\n  .after { fill: #eb6834; background: #eb6834; }\n  .whole { fill: #8a8984; background: #8a8984; }\n  .key { width: 12px; height: 12px; border-radius: 3px; display: inline-block; margin-right: 6px; }\n  .keys { gap: 16px; }\n  .form { margin-top: 12px; }\n  .centered { text-align: center; }\n  .date { justify-content: center; margin-top: 8px; }\n  .more { margin-top: 16px; }\n  .editor > p:first-child { margin-top: 0; }\n  .tip { min-height: 1.4em; }\n", Q = class extends HTMLElement {
	body = document.createElement("ha-card");
	#e = {};
	#t;
	#n = !1;
	#r;
	constructor() {
		super();
		let e = X.html("style", {}, dr);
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
		return new rr(this.hass, this.#e.entry_id);
	}
	get dates() {
		return new lr(this.hass);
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
			this.body.replaceChildren(this.heading(), Z.element(Z.message(e)), X.button("Try Again", () => {
				this.#i();
			}));
		}
	}
	heading() {
		return X.html("h2", {}, this.#e.title ?? this.defaultTitle);
	}
	#i() {
		this.#a(), this.#n = !0, this.#r = this.client.subscribe(() => void this.reload()), this.#r.catch(() => void 0), this.reload();
	}
	#a() {
		this.#n = !1, this.#r?.then((e) => e()).catch(() => void 0), this.#r = void 0;
	}
}, ei = class {
	root;
	#e;
	#t;
	#n;
	#r;
	constructor(e, t, n) {
		this.#e = e, this.#r = n, this.#t = X.html("input", {
			properties: {
				value: t,
				maxLength: 100,
				autocomplete: "off",
				autocapitalize: "off"
			},
			attributes: { "aria-label": `${e.label} Code` },
			on: { input: () => {
				this.#c();
			} }
		}), this.#n = [...e.codes.map((e) => this.#i(e)), ...e.parts.map((e) => this.#a(e))], this.root = this.#u(), this.#l();
	}
	#i(e) {
		return {
			element: this.#o(e, (t) => t.withBase(e)),
			isChosen: (t) => t.base === e
		};
	}
	#a(e) {
		return {
			element: this.#o(`+${e}`, (t) => t.withPart(e)),
			isChosen: (t) => t.parts.has(e)
		};
	}
	#o(e, t) {
		return X.button(e, () => {
			this.#t.value = t(this.#s), this.#c();
		}, { properties: { type: "button" } });
	}
	get #s() {
		return ir.split(this.#e, this.#t.value);
	}
	#c() {
		this.#l(), this.#r(this.#t.value);
	}
	#l() {
		for (let { element: e, isChosen: t } of this.#n) e.setAttribute("aria-pressed", String(t(this.#s)));
	}
	#u() {
		let { label: e } = this.#e, t = X.styled("div", "field", X.styled("div", "field-head", X.html("span", {}, e), this.#t), X.styled("div", "chips", ...this.#n.map((e) => e.element)));
		return t.role = "group", t.ariaLabel = e, t;
	}
}, ti = class {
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
	undo() {
		this.#t = this.#e;
	}
}, ni = class e {
	root = document.createElement("div");
	#e;
	#t = "";
	#n;
	#r = [];
	#i = "";
	#a = !1;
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
		this.#t = e, this.#i = "";
		try {
			let t = await this.#e.client.day(e);
			if (this.#t !== e) return;
			this.#n = new ti(t.observation), this.#r = t.history;
		} catch (t) {
			if (this.#t !== e) return;
			this.#n = void 0, this.#i = Z.message(t);
		}
		this.#s();
	}
	async refresh() {
		!this.isDirty && !this.#a && await this.open(this.#t);
	}
	async #o(e) {
		this.#a = !0, this.#i = "", this.#s();
		try {
			await this.#e.client.saveDay(this.#t, e), this.#a = !1, await this.open(this.#t);
		} catch (e) {
			this.#a = !1, this.#i = Z.message(e), this.#s();
		}
	}
	#s() {
		let t = this.#n, n = this.#i === "" ? [] : [Z.element(this.#i)];
		if (t === void 0) {
			this.root.replaceChildren(...n);
			return;
		}
		let r = this.#c(), i = X.button(this.#a ? "Saving…" : "Save", () => void this.#o(t.changes), { properties: { className: "primary" } }), a = X.button("Undo Changes", () => {
			t.undo(), this.#s();
		}), o = () => {
			i.disabled = a.disabled = !t.isDirty || this.#a, r.hidden = !t.isNew || t.isDirty;
		};
		o(), this.root.replaceChildren(r, ...e.#l(t, o), X.styled("div", "row actions save", i, a), ...n, ...this.#u());
	}
	#c() {
		let e = {
			type: "0",
			frequency: "AD"
		};
		return X.button("Save 0, All Day", () => void this.#o(e), { properties: {
			className: "primary",
			disabled: this.#a
		} });
	}
	static #l(e, t) {
		let n = X.html("textarea", {
			properties: {
				value: e.current.notes,
				maxLength: 4e3
			},
			attributes: { "aria-label": "Notes" },
			on: { input: () => {
				e.set("notes", n.value), t();
			} }
		});
		return [...J.map((n) => new ei(n, e.current[n.key], (r) => {
			e.set(n.key, r), t();
		}).root), X.styled("div", "field", X.styled("div", "field-head", "Notes"), n)];
	}
	#u() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [X.html("details", {}, X.styled("summary", "muted small", `Saved Versions (${e})`), ...this.#r.map((e) => this.#d(e)))];
	}
	#d({ recorded_at: e, observation: t }) {
		return X.styled("p", "small", X.styled("span", "muted", `${this.#e.dates.moment(e)}: `), t === null ? "Cleared" : Y.filled(t).join(", "));
	}
}, ri = class extends Q {
	defaultTitle = "Daily Entry";
	#e = new ni(this);
	#t;
	#n = !1;
	#r = "";
	async load() {
		let e = await this.client.overview(), t = this.#t, n = t === void 0 || t.date === t.overview.today && !this.#e.isDirty;
		this.#a(e, n ? e.today : t.date);
		let { date: r } = this.#i;
		this.#e.date === r ? await this.#e.refresh() : await this.#e.open(r), this.#c();
	}
	get #i() {
		if (this.#t === void 0) throw Error("The chart is not loaded");
		return this.#t;
	}
	#a(e, t) {
		let n = e.cycles.find((e) => e.start <= t);
		this.#t = {
			overview: e,
			date: t,
			cycle: n
		};
	}
	async #o(e) {
		this.#e.isDirty ? this.#r = "Save or undo your changes first." : (this.#n = !1, this.#a(this.#i.overview, e), await this.#e.open(e)), this.#c();
	}
	async #s() {
		this.#n = !1;
		try {
			await this.client.startCycle(this.#i.date), await this.load();
		} catch (e) {
			this.#r = Z.message(e), this.#c();
		}
	}
	#c() {
		let { cycle: e } = this.#i;
		this.body.replaceChildren(this.heading(), this.#l(), this.#u(), ...this.#r === "" ? [] : [Z.element(this.#r)], e === void 0 ? X.html("p", {}, "Start a cycle to record this day.") : X.styled("div", "form", this.#e.root), ...this.#d()), this.#r = "";
	}
	#l() {
		let { date: e, cycle: t, overview: n } = this.#i, r = this.dates.long(e), i = t === void 0 ? "Before the first cycle" : `Cycle day ${String(cr.between(t.start, e) + 1)}`, a = (t, r, i) => X.button(t, () => void this.#o(cr.add(e, i)), {
			attributes: { "aria-label": r },
			properties: { disabled: i > 0 && e >= n.today }
		});
		return X.styled("div", "row between", a("‹", "Previous Day", -1), X.styled("div", "centered", X.html("div", {}, e === n.today ? `Today, ${r}` : r), X.styled("div", "muted small", i)), a("›", "Next Day", 1));
	}
	#u() {
		let { date: e, overview: t } = this.#i, n = X.html("input", {
			properties: {
				type: "date",
				value: e,
				max: t.today
			},
			attributes: { "aria-label": "Date" },
			on: { change: () => {
				n.value !== "" && this.#o(n.value);
			} }
		});
		return X.styled("div", "row date", n, e === t.today ? null : X.button("Go to Today", () => void this.#o(t.today)));
	}
	#d() {
		let { date: e, cycle: t } = this.#i;
		if (t?.start === e) return [];
		let n = (e) => {
			this.#n = e, this.#c();
		};
		if (!this.#n) {
			let e = X.button("Start New Cycle…", () => {
				n(!0);
			});
			return [X.styled("div", "actions", e)];
		}
		return [X.styled("div", "actions editor", X.html("p", {}, `Make ${this.dates.long(e)} day 1 of a new cycle?`), X.styled("div", "row", X.button("Cancel", () => {
			n(!1);
		}), X.button("Start Cycle", () => void this.#s(), { properties: { className: "primary" } })))];
	}
}, ii = [
	"Day",
	"Date",
	"Type",
	"Frequency",
	"Menses",
	"Pain",
	"Intercourse",
	"Peak",
	"Notes"
], ai = class e {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	render(t, n, r) {
		let i = X.styled("div", "grid", X.styled("div", "labels", ...ii.map((e) => X.html("span", {}, e))), ...t.days.map((e) => this.#r(e, e.date === n)));
		return i.dataset.start = t.start, X.styled("section", "cycle", X.html("strong", {}, this.#e.long(t.start)), e.#n(t), i, t.days.some((e) => e.date === n) ? r : null);
	}
	static #n(e) {
		let t = [
			["Days", e.length],
			["Menses Days", e.menses_days],
			["Intercourse", e.intercourse_count],
			["Peak Days", e.peak_days],
			["Final Peak Day", e.final_peak_day],
			["Days Post Peak", e.days_post_peak]
		];
		return X.styled("div", "stats small muted", ...t.map(([e, t]) => X.html("span", {}, `${e}: ${String(t ?? "–")}`)));
	}
	#r(e, t) {
		let n = e.day_type ?? "none", r = [
			this.#e.long(e.date),
			e.day_type === null ? "No day type" : or[e.day_type],
			...Y.filled(e)
		], i = [
			e.type,
			e.frequency,
			e.menses,
			e.pain,
			e.intercourse,
			e.peak
		];
		return X.html("button", {
			properties: {
				className: "day",
				title: r.join("\n")
			},
			attributes: {
				"aria-label": r.join(", "),
				"aria-pressed": String(t)
			},
			on: { click: () => {
				this.#t(e.date);
			} }
		}, X.styled("span", "muted", String(e.cycle_day)), X.html("span", {}, this.#e.short(e.date)), ...i.map((e) => X.styled("span", `code ${n}`, e)), X.html("span", {}, e.notes === "" ? "" : "✎"));
	}
}, oi = 8, si = class e extends Q {
	defaultTitle = "Chart";
	#e = 4;
	#t = [];
	#n = {
		total: 0,
		cycles: []
	};
	#r;
	getGridOptions() {
		return {
			columns: "full",
			min_columns: 6
		};
	}
	async load() {
		let [e, t] = await Promise.all([this.client.overview(), this.client.newestCycles(this.#e)]);
		this.#t = e.review, this.#n = t, await this.#r?.refresh(), this.#o();
	}
	async #i(e) {
		this.#r?.isDirty !== !0 && (this.#r?.date === e ? this.#a() : (this.#r = new ni(this), await this.#r.open(e), this.#o()));
	}
	#a() {
		this.#r = void 0, this.#o();
	}
	#o() {
		let t = new Map(this.#s.map((e) => [e.dataset.start, e.scrollLeft])), { cycles: n } = this.#n, r = new ai(this.dates, (e) => void this.#i(e)), i = this.#l();
		this.body.replaceChildren(this.heading(), ...n.map((e) => r.render(e, this.#r?.date, i)), ...this.#c(), ...this.#u(), e.#d());
		for (let [e, n] of this.#s.entries()) n.scrollLeft = t.get(n.dataset.start) ?? (e === 0 ? n.scrollWidth : 0);
	}
	get #s() {
		return [...this.body.querySelectorAll(".grid")];
	}
	#c() {
		let { total: e, cycles: t } = this.#n;
		if (e === 0) return [X.html("p", {}, "No cycles yet. Start one on the Daily Entry card.")];
		let n = e - t.length;
		return n <= 0 ? [] : [X.button(`Show Older Cycles (${String(n)})`, () => {
			this.#e += oi, this.reload();
		}, { properties: { className: "more" } })];
	}
	#l() {
		return this.#r === void 0 ? null : X.styled("div", "editor", X.styled("div", "row between", X.html("strong", {}, this.dates.long(this.#r.date)), X.button("Close", () => {
			this.#a();
		})), this.#r.root);
	}
	#u() {
		if (this.#t.length === 0) return [];
		let e = String(this.#t.length);
		return [X.html("details", {}, X.html("summary", {}, `Check These Entries (${e})`), X.styled("p", "muted small", "Unknown codes and missing days. Nothing is changed for you."), ...this.#t.map((e) => X.styled("p", "small", `${this.dates.long(e.date)}: `, e.field === "missing" ? "nothing recorded from this day until the next entry" : `${Y.label(e.field)} “${e.value}”`)))];
	}
	static #d() {
		return X.styled("div", "legend", ...Object.entries(or).map(([e, t]) => X.styled("span", `badge ${e}`, t)));
	}
}, ci = 200, li = 10, $ = 26, ui = 16, di = class e {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(t) {
		let n = Math.max(...t.map((e) => e.length)), r = Math.ceil(n / 10) * 10, i = t.length * $ + 4, a = X.svg("svg", {
			width: 26,
			height: 234,
			"aria-hidden": "true"
		}), o = X.svg("svg", {
			width: i,
			height: 234,
			role: "group",
			"aria-label": "Days per cycle"
		});
		for (let t = 0; t <= r; t += r > 50 ? 20 : 10) {
			let n = e.#r(t, r);
			o.append(X.svg("line", {
				x1: 0,
				x2: i,
				y1: n,
				y2: n,
				stroke: "var(--divider-color)"
			})), a.append(X.svg("text", {
				x: 20,
				y: n + 4,
				"text-anchor": "end"
			}, String(t)));
		}
		for (let [e, n] of t.entries()) o.append(this.#i(n, e * $ + 5, r)), e % 2 == 0 && o.append(this.#a(n, e * $ + 13));
		return X.styled("div", "plot", a, X.styled("div", "scroll", o));
	}
	static #r(e, t) {
		return li + ci * (1 - e / t);
	}
	#i(t, n, r) {
		let i = (t, i, a) => {
			let o = e.#r(i, r), s = Math.max(e.#r(t, r) - o - 1, 0);
			return X.svg("rect", {
				x: n,
				y: o,
				width: ui,
				height: s,
				rx: 2,
				class: a
			});
		}, a = t.final_peak_day, o = this.#t(t), s = X.svg("g", {
			tabindex: 0,
			role: "img",
			"aria-label": o
		}, X.svg("rect", {
			x: n - 5,
			y: 0,
			width: $,
			height: 210,
			fill: "transparent"
		}), ...a === null ? [i(0, t.length, "whole")] : [i(0, a, "before"), i(a, t.length, "after")]);
		for (let e of [
			"pointerenter",
			"click",
			"focus"
		]) s.addEventListener(e, () => {
			this.#n(o);
		});
		return s;
	}
	#a(e, t) {
		return X.svg("text", {
			x: t,
			y: 226,
			"text-anchor": "middle"
		}, this.#e.format(e.start, {
			month: "numeric",
			year: "2-digit"
		}));
	}
}, ea = [
	[12, "Last 12"],
	[24, "Last 24"],
	[1e400, "All"]
], ta = [
	["before", "Through Final Peak Day"],
	["after", "Days Post Peak"],
	["whole", "No Peak Recorded"]
], na = [
	"Start",
	"Days",
	"Menses Days",
	"Intercourse",
	"Peak Days",
	"Final Peak Day",
	"Days Post Peak"
], ra = [
	{
		type: "fertility-chart-entry",
		element: ri,
		name: "Fertility Chart: Daily Entry",
		description: "Record a day and start cycles."
	},
	{
		type: "fertility-chart-grid",
		element: si,
		name: "Fertility Chart: Chart",
		description: "Every cycle, day by day, with editing."
	},
	{
		type: "fertility-chart-trends",
		element: class e extends Q {
			defaultTitle = "Cycle Trends";
			#e = [];
			#t = ea[0][0];
			async load() {
				let { cycles: e } = await this.client.overview();
				this.#e = e, this.#n();
			}
			#n() {
				let t = this.#e.filter((e) => e.length > 0).slice(0, this.#t);
				this.body.replaceChildren(this.heading(), this.#r(), ...t.length === 0 ? [X.html("p", {}, "No cycles yet")] : this.#i(t), e.#o(), ...t.length === 0 ? [] : [this.#s(t)]);
				let n = this.body.querySelector(".scroll");
				n !== null && (n.scrollLeft = n.scrollWidth);
			}
			#r() {
				return X.styled("div", "row", ...ea.map(([e, t]) => X.button(t, () => {
					this.#t = e, this.#n();
				}, { attributes: { "aria-pressed": String(this.#t === e) } })));
			}
			#i(e) {
				let t = X.styled("p", "tip small", "Select a bar for details");
				return t.ariaLive = "polite", [t, new di(this.dates, (e) => this.#a(e), (e) => {
					t.textContent = e;
				}).render(e.toReversed())];
			}
			#a(e) {
				let t = [`${this.dates.long(e.start)}: ${String(e.length)} days`];
				return e.final_peak_day !== null && t.push(`final peak day ${String(e.final_peak_day)}`, `${String(e.days_post_peak)} days post peak`), e === this.#e[0] && t.push("still in progress"), t.join(", ");
			}
			static #o() {
				return X.styled("div", "row small keys", ...ta.map(([e, t]) => X.html("span", {}, X.styled("span", `key ${e}`), t)));
			}
			#s(e) {
				let t = (e, t) => X.html("tr", {}, ...t.map((t) => X.html(e, {}, String(t ?? "–"))));
				return X.html("details", {}, X.html("summary", {}, "Show Table"), X.styled("div", "scroll", X.html("table", {}, t("th", na), ...e.map((e) => t("td", [
					this.dates.format(e.start, {
						year: "numeric",
						month: "short",
						day: "numeric"
					}),
					e.length,
					e.menses_days,
					e.intercourse_count,
					e.peak_days,
					e.final_peak_day,
					e.days_post_peak
				])))));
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
		for (let { type: t, element: n, name: r, description: i } of ra) customElements.get(t) === void 0 && (customElements.define(t, n), e.push({
			type: t,
			name: r,
			description: i,
			preview: !1
		}));
	}
}).register();
