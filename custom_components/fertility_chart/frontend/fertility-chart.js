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
function ee(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function m(e) {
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
function te(e, t) {
	if (!f(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = i(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return ee(e, l(e._zod.def, { shape: function(e, t) {
		let n = {};
		return s(n, e, Reflect.ownKeys(i(e))), c(n, t), n;
	}(e, t) }));
}
function h(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function ne(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function g(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function _(e) {
	return typeof e == "string" ? e : e?.message;
}
function re(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function v(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function y(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : _(e.inst?._zod.def?.error?.(e)) ?? _(a?.(e)) ?? _(t?.error?.(e)) ?? _(n.customError?.(e)) ?? _(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
function ie(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : ae(e, n, r.value);
	}
}
function b(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function ae(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : b(this, t, n.bind(this));
		},
		set(e) {
			b(this, t, e);
		}
	});
}
var x, S = !1, oe = {
	configurable: !0,
	get() {
		S = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && x !== e._zod ? x = void 0 : (x = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, oe);
			let e = S;
			S = !1;
			try {
				let r = n(this);
				return S ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), S ||= e, r;
			} catch (n) {
				throw delete this[t], S ||= e, n;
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
function se(e, t, n, r) {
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
var w, T = {
	value: void 0,
	enumerable: !1
}, E = "captureStackTrace" in Error ? Error : null;
function ce(e) {
	let t = E;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return E = null, new e();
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
			o.has(i) || (o.add(i), ie(i, a));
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
(w = globalThis).__zod_globalConfig ?? (w.__zod_globalConfig = {});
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
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => y(e, o, A())));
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
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => y(e, o, A())));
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
			return r || (r = new e(t.map((e) => y(e, n, A()))), n = t = void 0), r;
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
			let i = h(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (ne(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new O();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (v(t.issues, n, e), i ||= h(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					v(t.issues, n, e), i ||= h(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (h(n)) return n.aborted = !0, n;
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
			return b(e, t, n, !1);
		}(this, "~standard", st(this));
	},
	set "~standard"(e) {
		b(this, "~standard", e);
	}
}), at = (e, t) => e.issues.length ? { issues: e.issues.map((e) => y(e, t, A())) } : { value: e.value };
async function ot(e, t) {
	let n = { async: !0 };
	return at(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function st(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return at(r, n);
			} catch {}
			return ot(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var ct = /*@__PURE__*/ D("$ZodString", (e, t) => {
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
}), lt = /*@__PURE__*/ D("$ZodNumber", (e, t) => {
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
function ut(e, t) {
	let n = re(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of re(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, v(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var dt = (e) => Array.isArray(e) ? e.length : -1;
function en(e, t, n) {
	e.issues.length && t.issues.push(...g(n, e.issues)), t.value[n] = e.value;
}
var tn = /*@__PURE__*/ D("$ZodArray", (e, t) => {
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
			if (c instanceof Promise) o.push(c.then((t) => en(t, r, e)));
			else if (en(c, r, e), s && c.issues.length !== 0 && h(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, ut(e, dt);
});
function I(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...g(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var nn = [];
function rn(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : nn, i = r.length ? [...t, ...r] : t;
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
function an(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (h(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => I(e, n, i, t, d, f))) : I(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var on = /*@__PURE__*/ D("$ZodObject", (e, t) => {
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
	}(() => rn(t));
	C(e, "propValues", (e) => {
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
				if (h(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let o = a[e], s = o._zod.optin, c = o._zod.optout, l = o._zod.run({
				value: r[e],
				issues: []
			}, n);
			l instanceof Promise ? i.push(l.then((n) => I(n, t, e, r, s, c))) : I(l, t, e, r, s, c);
		}
		return c ? an(i, r, t, n, o.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), sn = /*@__PURE__*/ D("$ZodEnum", (t, n) => {
	F.init(t, n);
	let r = e(n.entries), i = new Set(r);
	t._zod.values = i, C(t, "pattern", (t) => {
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
}), cn = /*@__PURE__*/ D("$ZodNullable", (e, t) => {
	F.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${function(e) {
			let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
			return e.slice(t, n);
		}(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
});
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function L(e) {
	return e.checks &&= [...e.checks], e;
}
// node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/mini/schemas.js
var R = /*@__PURE__*/ D("ZodMiniType", (e, t) => {
	if (!e._zod) throw Error("Uninitialized schema in ZodMiniType.");
	F.init(e, t), e.def = t, e.type = t.type;
}, {
	get with() {
		return this.check;
	},
	set with(e) {
		b(this, "with", e);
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
		return ee(this, e, t);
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
}), ln = /*@__PURE__*/ D("ZodMiniString", (e, t) => {
	ct.init(e, t), R.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function z(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(L({
			type: "string",
			...m(t)
		}));
	}(ln, e);
}
var un = /*@__PURE__*/ D("ZodMiniNumber", (e, t) => {
	lt.init(e, t), R.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function B(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(L({
			type: "number",
			checks: [],
			...m(t)
		}));
	}(un, e);
}
var dn = /*@__PURE__*/ D("ZodMiniArray", (e, t) => {
	tn.init(e, t), R.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function V(e, t) {
	return new dn({
		type: "array",
		element: e,
		...m(t)
	});
}
var er = /*@__PURE__*/ D("ZodMiniObject", (e, t) => {
	on.init(e, t), R.init(e, t), se(e, "shape", (e) => e._zod.def.shape, !1);
});
// @__NO_SIDE_EFFECTS__
function H(e, t) {
	return new er({
		type: "object",
		shape: e ?? {},
		...m(t)
	});
}
// @__NO_SIDE_EFFECTS__
function U(e, t) {
	return te(e, t);
}
var tr = /*@__PURE__*/ D("ZodMiniEnum", (e, t) => {
	sn.init(e, t), R.init(e, t), e.options = [...e._zod.values];
});
// @__NO_SIDE_EFFECTS__
function W(e, t) {
	return new tr({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...m(t)
	});
}
var nr = /*@__PURE__*/ D("ZodMiniNullable", (e, t) => {
	cn.init(e, t), R.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function G(e) {
	return new nr({
		type: "nullable",
		innerType: e
	});
}
// src/chart/models.ts
var K = class e {
	static dayType = /* @__PURE__ */ W([
		"peak",
		"menses",
		"yellow_plus",
		"peak_plus",
		"yellow",
		"peak_type",
		"other_mucus",
		"normal"
	]);
	static stamp = /* @__PURE__ */ W([
		"red",
		"green",
		"green_baby",
		"white_baby",
		"yellow",
		"yellow_baby"
	]);
	static reason = /* @__PURE__ */ W([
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
	static observation = /* @__PURE__ */ H({
		type: /* @__PURE__ */ z(),
		frequency: /* @__PURE__ */ z(),
		menses: /* @__PURE__ */ z(),
		pain: /* @__PURE__ */ z(),
		intercourse: /* @__PURE__ */ z(),
		peak: /* @__PURE__ */ z(),
		notes: /* @__PURE__ */ z()
	});
	static day = /* @__PURE__ */ U(e.observation, {
		date: /* @__PURE__ */ z(),
		cycle_day: /* @__PURE__ */ B(),
		day_type: /* @__PURE__ */ G(e.dayType),
		stamp: /* @__PURE__ */ G(e.stamp),
		stamp_reason: /* @__PURE__ */ G(e.reason)
	});
	static summary = /* @__PURE__ */ H({
		start: /* @__PURE__ */ z(),
		length: /* @__PURE__ */ B(),
		menses_days: /* @__PURE__ */ B(),
		intercourse_count: /* @__PURE__ */ B(),
		peak_days: /* @__PURE__ */ B(),
		final_peak_day: /* @__PURE__ */ G(/* @__PURE__ */ B()),
		days_post_peak: /* @__PURE__ */ G(/* @__PURE__ */ B())
	});
	static cycle = /* @__PURE__ */ U(e.summary, { days: /* @__PURE__ */ V(e.day) });
	static revision = /* @__PURE__ */ H({
		recorded_at: /* @__PURE__ */ z(),
		observation: /* @__PURE__ */ G(e.observation)
	});
	static overview = /* @__PURE__ */ H({
		today: /* @__PURE__ */ z(),
		colors: /* @__PURE__ */ W(["stamps", "day_types"]),
		cycles: /* @__PURE__ */ V(e.summary),
		review: /* @__PURE__ */ V(/* @__PURE__ */ H({
			date: /* @__PURE__ */ z(),
			field: /* @__PURE__ */ z(),
			value: /* @__PURE__ */ z()
		}))
	});
	static cyclePage = /* @__PURE__ */ H({
		total: /* @__PURE__ */ B(),
		cycles: /* @__PURE__ */ V(e.cycle)
	});
	static dayRecord = /* @__PURE__ */ H({
		observation: e.observation,
		history: /* @__PURE__ */ V(e.revision)
	});
}, rr = 50, ir = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async overview() {
		return K.overview.parse(await this.#n("overview"));
	}
	async newestCycles(e) {
		let t = [], n = 1e400;
		for (; t.length < Math.min(e, n);) {
			let r = Math.min(rr, e - t.length), i = K.cyclePage.parse(await this.#n("cycles", {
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
		return K.dayRecord.parse(await this.#n("day", { date: e }));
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
}, ar = class e {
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
}, q = [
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
], or = {
	type: "Type",
	frequency: "Frequency",
	menses: "Menses",
	pain: "Abdominal Pain",
	intercourse: "Intercourse",
	peak: "Peak",
	notes: "Notes"
}, sr = {
	peak: "Peak",
	menses: "Menses",
	yellow_plus: "Yellow+",
	peak_plus: "Peak+",
	yellow: "Yellow",
	peak_type: "Peak Type",
	other_mucus: "Other Mucus",
	normal: "Normal"
}, cr = {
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
}, lr = {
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
}, J = class {
	static filled(e) {
		return [...q.map((e) => e.key), "notes"].filter((t) => e[t] !== "").map((t) => `${or[t]} ${e[t]}`);
	}
	static label(e) {
		return new Map(Object.entries(or)).get(e) ?? e;
	}
}, ur = 864e5, dr = class {
	static add(e, t) {
		return new Date(Date.parse(e) + t * ur).toISOString().slice(0, 10);
	}
	static between(e, t) {
		return (Date.parse(t) - Date.parse(e)) / ur;
	}
}, ei = class {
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
}, ti = "http://www.w3.org/2000/svg", Y = class e {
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
		let i = document.createElementNS(ti, t);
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
}, X = class e {
	static #e = /* @__PURE__ */ H({ message: /* @__PURE__ */ z() });
	static message(t) {
		let n = e.#e.safeParse(t);
		return n.success ? n.data.message : "The chart cannot be loaded";
	}
	static element(e) {
		let t = document.createElement("p");
		return t.className = "error", t.setAttribute("role", "alert"), t.textContent = e, t;
	}
}, ni = "\n  :host { display: block; }\n  ha-card { padding: 16px; }\n  h2 { font-size: 1.15rem; font-weight: 500; margin: 0 0 12px; }\n  button, input, textarea { font: inherit; color: var(--primary-text-color); }\n  button {\n    min-height: 40px; min-width: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer;\n    border: 1px solid var(--divider-color); background: var(--card-background-color);\n  }\n  button:focus-visible, input:focus-visible, textarea:focus-visible, .day:focus-visible {\n    outline: 2px solid var(--primary-color); outline-offset: 1px;\n  }\n  button[aria-pressed=\"true\"], button.primary {\n    background: var(--primary-color); border-color: var(--primary-color);\n    color: var(--text-primary-color, #fff);\n  }\n  [hidden] { display: none; }\n  button:disabled { opacity: .5; cursor: default; }\n  input, textarea {\n    box-sizing: border-box; border: 1px solid var(--divider-color); border-radius: 10px;\n    background: var(--card-background-color); padding: 8px 10px;\n  }\n  textarea { width: 100%; min-height: 60px; resize: vertical; }\n  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n  .between { justify-content: space-between; }\n  .muted { color: var(--secondary-text-color); }\n  .small { font-size: .85rem; }\n  .error { color: var(--error-color); margin: 8px 0 0; }\n  .field { margin-top: 14px; }\n  .field-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }\n  .field-head input { width: 96px; text-align: right; }\n  .chips { display: flex; flex-wrap: wrap; gap: 6px; }\n  .actions { margin-top: 16px; }\n  .save {\n    position: sticky; bottom: 0; padding: 10px 0; z-index: 2;\n    background: var(--ha-card-background, var(--card-background-color));\n  }\n  .plot { display: flex; }\n  .plot { margin-top: 12px; }\n  .wide { min-width: 100%; padding: 0 12px; box-sizing: border-box; }\n  details { margin-top: 14px; }\n  summary { cursor: pointer; min-height: 32px; line-height: 32px; }\n  .badge { border-radius: 8px; padding: 2px 10px; color: #000; font-size: .85rem; }\n  .red { background: #e06666; }\n  .green, .green_baby { background: #34a853; }\n  .white_baby { background: #ffffff; }\n  .badge.white_baby { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .peak { background: #00ffff; }\n  .menses { background: #e06666; }\n  .yellow, .yellow_baby, .yellow_plus { background: #ffff00; }\n  .peak_plus { background: #b6d7a8; }\n  .peak_type { background: #cdffff; }\n  .other_mucus { background: #ffffff; }\n  .badge.other_mucus { box-shadow: inset 0 0 0 1px var(--divider-color); }\n  .normal { background: #34a853; }\n  .none { background: transparent; color: var(--primary-text-color); }\n  .cycle { margin-top: 18px; }\n  .stats { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 2px 0 6px; }\n  .grid { display: flex; overflow-x: auto; padding-bottom: 6px; }\n  .labels, .day { display: grid; grid-template-rows: repeat(10, 22px); font-size: .75rem; }\n  .labels {\n    position: sticky; left: 0; z-index: 1; padding-right: 8px;\n    background: var(--ha-card-background, var(--card-background-color));\n    color: var(--secondary-text-color); align-items: center; white-space: nowrap;\n  }\n  .day {\n    min-width: 42px; min-height: 0; padding: 0; border-radius: 0; border: 0;\n    border-right: 1px solid var(--divider-color); align-items: center; justify-items: center;\n  }\n  .day > span { white-space: nowrap; }\n  .day .code { color: #000; width: 100%; height: 100%; line-height: 22px; }\n  .day .code.none { color: var(--primary-text-color); }\n  .day[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--primary-color); background: none; color: inherit; }\n  .editor { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 8px; }\n  .legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }\n  table { border-collapse: collapse; width: 100%; font-size: .85rem; }\n  th, td { text-align: right; padding: 4px 8px; border-bottom: 1px solid var(--divider-color); }\n  th:first-child, td:first-child { text-align: left; }\n  .scroll { overflow-x: auto; }\n  svg text { fill: var(--secondary-text-color); font-size: 11px; }\n  .length { --series: light-dark(#257de0, #3987e5); }\n  .menses_days { --series: light-dark(#ec4647, #e34948); }\n  .intercourse_count { --series: light-dark(#f2a600, #c98500); }\n  .peak_days { --series: light-dark(#008a17, #008300); }\n  .final_peak_day { --series: light-dark(#6a4ce2, #9085e9); }\n  .days_post_peak { --series: light-dark(#00b894, #199e70); }\n  .series { display: flex; align-items: center; gap: 6px; min-height: 40px; }\n  button.series[aria-pressed=\"true\"] {\n    background: var(--card-background-color); border-color: var(--series);\n    color: var(--primary-text-color);\n  }\n  button.series[aria-pressed=\"false\"] { opacity: .5; }\n  .swatch { width: 14px; height: 4px; border-radius: 2px; background: var(--series); }\n  .lines { flex: 1; height: 260px; overflow: visible; }\n  .lines:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }\n  .lines polyline { fill: none; stroke: var(--series); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }\n  .lines circle { fill: var(--series); }\n  .cursor { stroke: var(--secondary-text-color); stroke-dasharray: 3 3; }\n  .form { margin-top: 12px; }\n  .centered { text-align: center; }\n  .date { justify-content: center; margin-top: 8px; }\n  .more { margin-top: 16px; }\n  .editor > p:first-child { margin-top: 0; }\n  .tip { min-height: 2.8em; }\n", Z = class extends HTMLElement {
	body = document.createElement("ha-card");
	#e = {};
	#t;
	#n = !1;
	#r;
	constructor() {
		super();
		let e = Y.html("style", {}, ni);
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
		return new ir(this.hass, this.#e.entry_id);
	}
	get dates() {
		return new ei(this.hass);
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
			this.body.replaceChildren(this.heading(), X.element(X.message(e)), Y.button("Try Again", () => {
				this.#i();
			}));
		}
	}
	heading() {
		return Y.html("h2", {}, this.#e.title ?? this.defaultTitle);
	}
	#i() {
		this.#a(), this.#n = !0, this.#r = this.client.subscribe(() => void this.reload()), this.#r.catch(() => void 0), this.reload();
	}
	#a() {
		this.#n = !1, this.#r?.then((e) => e()).catch(() => void 0), this.#r = void 0;
	}
}, ri = class {
	root;
	#e;
	#t;
	#n;
	#r;
	constructor(e, t, n) {
		this.#e = e, this.#r = n, this.#t = Y.html("input", {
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
		return Y.button(e, () => {
			this.#t.value = t(this.#s), this.#c();
		}, { properties: { type: "button" } });
	}
	get #s() {
		return ar.split(this.#e, this.#t.value);
	}
	#c() {
		this.#l(), this.#r(this.#t.value);
	}
	#l() {
		for (let { element: e, isChosen: t } of this.#n) e.setAttribute("aria-pressed", String(t(this.#s)));
	}
	#u() {
		let { label: e } = this.#e, t = Y.styled("div", "field", Y.styled("div", "field-head", Y.html("span", {}, e), this.#t), Y.styled("div", "chips", ...this.#n.map((e) => e.element)));
		return t.role = "group", t.ariaLabel = e, t;
	}
}, ii = class {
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
}, ai = class e {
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
			this.#n = new ii(t.observation), this.#r = t.history;
		} catch (t) {
			if (this.#t !== e) return;
			this.#n = void 0, this.#i = X.message(t);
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
			this.#a = !1, this.#i = X.message(e), this.#s();
		}
	}
	#s() {
		let t = this.#n, n = this.#i === "" ? [] : [X.element(this.#i)];
		if (t === void 0) {
			this.root.replaceChildren(...n);
			return;
		}
		let r = this.#c(), i = Y.button(this.#a ? "Saving…" : "Save", () => void this.#o(t.changes), { properties: { className: "primary" } }), a = Y.button("Undo Changes", () => {
			t.undo(), this.#s();
		}), o = () => {
			i.disabled = a.disabled = !t.isDirty || this.#a, r.hidden = !t.isNew || t.isDirty;
		};
		o(), this.root.replaceChildren(r, ...e.#l(t, o), Y.styled("div", "row actions save", i, a), ...n, ...this.#u());
	}
	#c() {
		let e = {
			type: "0",
			frequency: "AD"
		};
		return Y.button("Save 0, All Day", () => void this.#o(e), { properties: {
			className: "primary",
			disabled: this.#a
		} });
	}
	static #l(e, t) {
		let n = Y.html("textarea", {
			properties: {
				value: e.current.notes,
				maxLength: 4e3
			},
			attributes: { "aria-label": "Notes" },
			on: { input: () => {
				e.set("notes", n.value), t();
			} }
		});
		return [...q.map((n) => new ri(n, e.current[n.key], (r) => {
			e.set(n.key, r), t();
		}).root), Y.styled("div", "field", Y.styled("div", "field-head", "Notes"), n)];
	}
	#u() {
		if (this.#r.length === 0) return [];
		let e = String(this.#r.length);
		return [Y.html("details", {}, Y.styled("summary", "muted small", `Saved Versions (${e})`), ...this.#r.map((e) => this.#d(e)))];
	}
	#d({ recorded_at: e, observation: t }) {
		return Y.styled("p", "small", Y.styled("span", "muted", `${this.#e.dates.moment(e)}: `), t === null ? "Cleared" : J.filled(t).join(", "));
	}
}, oi = class extends Z {
	defaultTitle = "Daily Entry";
	#e = new ai(this);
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
			this.#r = X.message(e), this.#c();
		}
	}
	#c() {
		let { cycle: e } = this.#i;
		this.body.replaceChildren(this.heading(), this.#l(), this.#u(), ...this.#r === "" ? [] : [X.element(this.#r)], e === void 0 ? Y.html("p", {}, "Start a cycle to record this day.") : Y.styled("div", "form", this.#e.root), ...this.#d()), this.#r = "";
	}
	#l() {
		let { date: e, cycle: t, overview: n } = this.#i, r = this.dates.long(e), i = t === void 0 ? "Before the first cycle" : `Cycle day ${String(dr.between(t.start, e) + 1)}`, a = (t, r, i) => Y.button(t, () => void this.#o(dr.add(e, i)), {
			attributes: { "aria-label": r },
			properties: { disabled: i > 0 && e >= n.today }
		});
		return Y.styled("div", "row between", a("‹", "Previous Day", -1), Y.styled("div", "centered", Y.html("div", {}, e === n.today ? `Today, ${r}` : r), Y.styled("div", "muted small", i)), a("›", "Next Day", 1));
	}
	#u() {
		let { date: e, overview: t } = this.#i, n = Y.html("input", {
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
		return Y.styled("div", "row date", n, e === t.today ? null : Y.button("Go to Today", () => void this.#o(t.today)));
	}
	#d() {
		let { date: e, cycle: t } = this.#i;
		if (t?.start === e) return [];
		let n = (e) => {
			this.#n = e, this.#c();
		};
		if (!this.#n) {
			let e = Y.button("Start New Cycle…", () => {
				n(!0);
			});
			return [Y.styled("div", "actions", e)];
		}
		return [Y.styled("div", "actions editor", Y.html("p", {}, `Make ${this.dates.long(e)} day 1 of a new cycle?`), Y.styled("div", "row", Y.button("Cancel", () => {
			n(!1);
		}), Y.button("Start Cycle", () => void this.#s(), { properties: { className: "primary" } })))];
	}
}, si = [
	"Day",
	"Date",
	"Stamp",
	"Type",
	"Frequency",
	"Menses",
	"Pain",
	"Intercourse",
	"Peak",
	"Notes"
], ci = class e {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	render(t, n, r) {
		let i = Y.styled("div", "grid", Y.styled("div", "labels", ...si.map((e) => Y.html("span", {}, e))), ...t.days.map((e) => this.#a(e, e.date === n)));
		return i.dataset.start = t.start, Y.styled("section", "cycle", Y.html("strong", {}, this.#e.long(t.start)), e.#r(t), i, t.days.some((e) => e.date === n) ? r : null);
	}
	static #r(e) {
		let t = [
			["Days", e.length],
			["Menses Days", e.menses_days],
			["Intercourse", e.intercourse_count],
			["Peak Days", e.peak_days],
			["Final Peak Day", e.final_peak_day],
			["Days Post Peak", e.days_post_peak]
		];
		return Y.styled("div", "stats small muted", ...t.map(([e, t]) => Y.html("span", {}, `${e}: ${String(t ?? "–")}`)));
	}
	static #i({ stamp: e, stamp_reason: t }) {
		return e === null || t === null ? "No stamp" : `${cr[e].name} stamp (${lr[t]})`;
	}
	#a(t, n) {
		let r = t.stamp ?? "none", i = this.#t === "stamps" ? r : t.day_type ?? "none", a = [
			this.#e.long(t.date),
			e.#i(t),
			...this.#t === "stamps" || t.day_type === null ? [] : [sr[t.day_type]],
			...J.filled(t)
		], o = [
			t.type,
			t.frequency,
			t.menses,
			t.pain,
			t.intercourse,
			t.peak
		];
		return Y.html("button", {
			properties: {
				className: "day",
				title: a.join("\n")
			},
			attributes: {
				"aria-label": a.join(", "),
				"aria-pressed": String(n)
			},
			on: { click: () => {
				this.#n(t.date);
			} }
		}, Y.styled("span", "muted", String(t.cycle_day)), Y.html("span", {}, this.#e.short(t.date)), Y.styled("span", `code ${r}`, r.endsWith("_baby") ? "👶" : ""), ...o.map((e) => Y.styled("span", `code ${i}`, e)), Y.html("span", {}, t.notes === "" ? "" : "✎"));
	}
}, li = 8, ui = {
	missing: "nothing recorded from this day until the next entry",
	no_mucus_record: "light bleeding without a mucus record; the rules ask for both",
	peak_without_mucus: "marked Peak without peak-type mucus"
}, di = class extends Z {
	defaultTitle = "Chart";
	#e = 4;
	#t = [];
	#n = "stamps";
	#r = {
		total: 0,
		cycles: []
	};
	#i;
	getGridOptions() {
		return {
			columns: "full",
			min_columns: 6
		};
	}
	async load() {
		let [e, t] = await Promise.all([this.client.overview(), this.client.newestCycles(this.#e)]);
		this.#t = e.review, this.#n = e.colors, this.#r = t, await this.#i?.refresh(), this.#s();
	}
	async #a(e) {
		this.#i?.isDirty !== !0 && (this.#i?.date === e ? this.#o() : (this.#i = new ai(this), await this.#i.open(e), this.#s()));
	}
	#o() {
		this.#i = void 0, this.#s();
	}
	#s() {
		let e = new Map(this.#c.map((e) => [e.dataset.start, e.scrollLeft])), { cycles: t } = this.#r, n = new ci(this.dates, this.#n, (e) => void this.#a(e)), r = this.#u();
		this.body.replaceChildren(this.heading(), ...t.map((e) => n.render(e, this.#i?.date, r)), ...this.#l(), ...this.#d(), ...this.#f());
		for (let [t, n] of this.#c.entries()) n.scrollLeft = e.get(n.dataset.start) ?? (t === 0 ? n.scrollWidth : 0);
	}
	get #c() {
		return [...this.body.querySelectorAll(".grid")];
	}
	#l() {
		let { total: e, cycles: t } = this.#r;
		if (e === 0) return [Y.html("p", {}, "No cycles yet. Start one on the Daily Entry card.")];
		let n = e - t.length;
		return n <= 0 ? [] : [Y.button(`Show Older Cycles (${String(n)})`, () => {
			this.#e += li, this.reload();
		}, { properties: { className: "more" } })];
	}
	#u() {
		return this.#i === void 0 ? null : Y.styled("div", "editor", Y.styled("div", "row between", Y.html("strong", {}, this.dates.long(this.#i.date)), Y.button("Close", () => {
			this.#o();
		})), this.#i.root);
	}
	#d() {
		if (this.#t.length === 0) return [];
		let e = String(this.#t.length);
		return [Y.html("details", {}, Y.html("summary", {}, `Check These Entries (${e})`), Y.styled("p", "muted small", "Unknown codes, missing days, and records that the rules do not expect. Nothing is changed for you."), ...this.#t.map((e) => Y.styled("p", "small", `${this.dates.long(e.date)}: `, ui[e.field] ?? `${J.label(e.field)} “${e.value}”`)))];
	}
	#f() {
		let e = (e) => Y.styled("div", "legend", ...e.map(([e, t]) => Y.styled("span", `badge ${e}`, e.endsWith("_baby") ? `👶 ${t}` : t)));
		return [
			e(Object.entries(cr).map(([e, { name: t, meaning: n }]) => [e, `${t}: ${n}`])),
			...this.#n === "stamps" ? [] : [e(Object.entries(sr))],
			Y.styled("p", "muted small", "Stamps follow the published charting rules and your options. They do not replace your practitioner.")
		];
	}
}, Q = 1e3, ea = 90, ta = 6, na = 9, ra = /* @__PURE__ */ new Map([["ArrowLeft", -1], ["ArrowRight", 1]]), ia = class e {
	#e;
	#t;
	#n;
	#r = Y.svg("line", {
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
		let n = this.#t.flatMap(({ cycle: e }) => t.map(({ key: t }) => e[t] ?? 0)), r = Math.max(10, Math.ceil(Math.max(0, ...n) / 10) * 10), i = Y.svg("svg", {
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
		}), Y.styled("div", "scroll", Y.styled("div", "plot wide", i));
	}
	static #a(t) {
		let n = t > 50 ? 20 : 10;
		return Array.from({ length: Math.floor(t / n) + 1 }, (e, t) => t * n).flatMap((n) => {
			let r = `${String(e.#l(n, t))}%`;
			return [Y.svg("line", {
				x1: 0,
				x2: "100%",
				y1: r,
				y2: r,
				stroke: "var(--divider-color)"
			}), Y.svg("text", {
				x: 0,
				y: r,
				dy: -3
			}, String(n))];
		});
	}
	#o() {
		let e = Math.ceil(this.#t.length / ta);
		return this.#t.flatMap(({ cycle: t, x: n }, r) => r % e === 0 ? [Y.svg("text", {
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
				o === null ? r.push([]) : r.at(-1)?.push(`${String(Q / 100 * a)},${String(e.#l(o, n) * (Q / 100))}`);
			}
			return r.filter((e) => e.length > 1).map((e) => Y.svg("polyline", {
				points: e.join(" "),
				class: t
			}));
		});
		return [Y.svg("svg", {
			viewBox: `0 0 ${String(Q)} ${String(Q)}`,
			preserveAspectRatio: "none",
			width: "100%",
			height: "100%"
		}, ...r)];
	}
	#c(t, n) {
		return t.flatMap(({ key: t }) => this.#t.flatMap(({ cycle: r, x: i }) => {
			let a = r[t];
			return a === null ? [] : [Y.svg("circle", {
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
}, aa = [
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
], oa = [
	{
		type: "fertility-chart-entry",
		element: oi,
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
		element: class extends Z {
			defaultTitle = "Cycle Trends";
			#e = [];
			#t = aa[0][0];
			#n = /* @__PURE__ */ new Set();
			async load() {
				let { cycles: e } = await this.client.overview();
				this.#e = e, this.#r();
			}
			#r() {
				let e = this.#e.filter((e) => e.length > 0).slice(0, this.#t);
				this.body.replaceChildren(this.heading(), this.#i(), ...e.length === 0 ? [Y.html("p", {}, "No cycles yet")] : this.#a(e), ...e.length === 0 ? [] : [this.#s(), this.#c(e)]);
				let t = this.body.querySelector(".scroll");
				t !== null && (t.scrollLeft = t.scrollWidth);
			}
			#i() {
				return Y.styled("div", "row", ...aa.map(([e, t]) => Y.button(t, () => {
					this.#t = e, this.#r();
				}, { attributes: { "aria-pressed": String(this.#t === e) } })));
			}
			#a(e) {
				let t = $.filter(({ key: e }) => !this.#n.has(e)), n = Y.styled("p", "tip small", "Point at a cycle for its numbers");
				return n.ariaLive = "polite", [new ia(this.dates, e.toReversed(), (e) => {
					n.textContent = this.#o(e, t);
				}).render(t), n];
			}
			#o(e, t) {
				let n = t.map(({ key: t, label: n }) => `${n} ${String(e[t] ?? "–")}`), r = e === this.#e[0] ? ["still in progress"] : [];
				return `${this.dates.long(e.start)}: ${[...n, ...r].join(", ")}`;
			}
			#s() {
				return Y.styled("div", "row small", ...$.map(({ key: e, label: t }) => {
					let n = Y.button(t, () => {
						this.#n.delete(e) || this.#n.add(e), this.#r();
					}, {
						properties: { className: `series ${e}` },
						attributes: { "aria-pressed": String(!this.#n.has(e)) }
					});
					return n.prepend(Y.styled("span", "swatch")), n;
				}));
			}
			#c(e) {
				let t = (e, t) => Y.html("tr", {}, ...t.map((t) => Y.html(e, {}, String(t ?? "–"))));
				return Y.html("details", {}, Y.html("summary", {}, "Show Table"), Y.styled("div", "scroll", Y.html("table", {}, t("th", ["Start", ...$.map(({ label: e }) => e)]), ...e.map((e) => t("td", [this.dates.format(e.start, {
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
		for (let { type: t, element: n, name: r, description: i } of oa) customElements.get(t) === void 0 && (customElements.define(t, n), e.push({
			type: t,
			name: r,
			description: i,
			preview: !1
		}));
	}
}).register();
