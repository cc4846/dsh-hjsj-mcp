window.__ModuleLoader__.load({ id: "dsh-hjsj-mcp", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
//#region rolldown:runtime
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k$1) => from[k$1]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));

//#endregion
let react = require("react");
react = __toESM(react);
let react_jsx_runtime = require("react/jsx-runtime");
react_jsx_runtime = __toESM(react_jsx_runtime);

//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v$1) => typeof v$1 === "number");
	return Object.entries(entries).filter(([k$1, _$1]) => numericValues.indexOf(+k$1) === -1).map(([_$1, v$1]) => v$1);
}
function joinValues(array$1, separator = "|") {
	return array$1.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_$1, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
	return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
	Object.defineProperty(target, key, {
		get() {
			const value = getter();
			assignProp(this, key, value);
			return value;
		},
		enumerable: true,
		configurable: true
	});
}
function putProp(target, key, value) {
	if (key in target) assignProp(target, key, value);
	else target[key] = value;
}
/**
* Copies `keys` of `source`'s shape onto `target`, each value passed through `wrap`.
*
* A key the source has resolved is copied through now, so the derived shape states it outright and nothing has to resolve it to learn what it holds. A key the source still defers stays deferred, and reads back through the source's own `shape`, so it resolves once and both shapes get that one schema.
*/
function mirrorShape(target, source, keys, wrap) {
	const raw = sourceShape(source);
	for (const key of keys) {
		const desc = Object.getOwnPropertyDescriptor(raw, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => {
			const value = source._zod.def.shape[key];
			return wrap ? wrap(value, key) : value;
		});
		else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
	}
}
function mirrorProps(target, source) {
	for (const key of Reflect.ownKeys(source)) {
		const desc = Object.getOwnPropertyDescriptor(source, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => source[key]);
		else putProp(target, key, desc.value);
	}
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
	return JSON.stringify(str);
}
function slugify(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
const allowsEval = /* @__PURE__ */ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_$1) {
		return false;
	}
});
function isPlainObject(o$1) {
	if (isObject(o$1) === false) return false;
	const ctor = o$1.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o$1) {
	if (isPlainObject(o$1)) return { ...o$1 };
	if (Array.isArray(o$1)) return [...o$1];
	if (o$1 instanceof Map) return new Map(o$1);
	if (o$1 instanceof Set) return new Set(o$1);
	return o$1;
}
const propertyKeyTypes = /* @__PURE__ */ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k$1) => {
		return shape[k$1]._zod.optin !== void 0 && shape[k$1]._zod.optout === "optional";
	});
}
const NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
const BIGINT_FORMAT_RANGES = {
	int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	const newShape = {};
	mirrorShape(newShape, schema, maskedKeys(schema, mask));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function maskedKeys(schema, mask) {
	const raw = sourceShape(schema);
	const keys = [];
	for (const key of Reflect.ownKeys(mask)) {
		if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) throw new Error(`Unrecognized key: "${String(key)}"`);
		if (mask[key]) keys.push(key);
	}
	return keys;
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	const omitted = new Set(maskedKeys(schema, mask));
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = sourceShape(schema);
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
	mirrorProps(newShape, shape);
	return newShape;
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a$1, b$1) {
	if (!b$1?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a$1._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	const newShape = {};
	mirrorShape(newShape, a$1, Reflect.ownKeys(sourceShape(a$1)));
	mirrorShape(newShape, b$1, Reflect.ownKeys(sourceShape(b$1)));
	return clone(a$1, mergeDefs(a$1._zod.def, {
		shape: newShape,
		get catchall() {
			return b$1._zod.def.catchall;
		},
		checks: b$1._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({
		type: "optional",
		innerType: value
	})));
	return clone(schema, mergeDefs(schema._zod.def, {
		shape: newShape,
		checks: []
	}));
}
function required(Class, schema, mask) {
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({
		type: "nonoptional",
		innerType: value
	}));
	return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x$1, startIndex = 0) {
	if (x$1.aborted === true) return true;
	for (let i = startIndex; i < x$1.issues.length; i++) if (x$1.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x$1, startIndex = 0) {
	if (x$1.aborted === true) return true;
	for (let i = startIndex; i < x$1.issues.length; i++) if (x$1.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a$2;
		(_a$2 = iss).path ?? (_a$2.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
/** The leading size checks of `defChecks` that set an upper bound, each paired with it. */
function sizeCaps(defChecks) {
	const caps = [];
	for (const ch of defChecks ?? []) {
		const d$1 = ch._zod.def;
		if (!/_(length|size)$|_equals$/.test(d$1.check)) break;
		const max = d$1.maximum ?? d$1.length ?? d$1.size;
		if (max >= 0) caps.push([max, ch]);
	}
	return caps;
}
function attachSchema(issues, start, inst) {
	var _a$2;
	for (let i = start; i < issues.length; i++) (_a$2 = issues[i]).schema ?? (_a$2.schema = inst);
}
function finalizeIssue(iss, ctx, config$1) {
	var _a$2;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) if (traits.has("$ZodCheck")) (_a$2 = iss).schema ?? (_a$2.schema = iss.inst);
	else iss.schema = iss.inst;
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config$1.customError?.(iss)) ?? unwrapMessage(config$1.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k$1 of Object.keys(iss)) {
		if (k$1 === "inst" || k$1 === "schema" || k$1 === "continue" || k$1 === "input" || k$1 === "__proto__") continue;
		full[k$1] = iss[k$1];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
const highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
	const units = str.length;
	if (!highSurrogate.test(str)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t$1 = typeof data;
	switch (t$1) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t$1;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
/** Adds members a table derives from the instance: each builds on first read and shadows as own data, and assignment shadows the same way, as when these were own properties. */
function derived(computes, table) {
	for (const key in computes) {
		const compute = computes[key];
		Object.defineProperty(table, key, {
			configurable: true,
			enumerable: true,
			get() {
				return own(this, key, compute(this));
			},
			set(value) {
				own(this, key, value);
			}
		});
	}
	return table;
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
let installing;
let broke = false;
const breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
/** Marks the thunk `_catch` synthesises for a constant catch value. `Function.length` cannot tell that thunk from a user callback — rest and defaulted parameters both report arity 0 — and a user callback reads `ctx.error`, whose issues only finalize correctly against the caller's per-parse error map. Provenance can say what arity cannot. A plain string key rather than `Symbol.for`, whose call at module scope no bundler can prove pure — the same shape that anchored `urlCanParse` into every build. */
const CONSTANT_CATCH = "~constantCatch";
/** Wraps a constant catch value in a thunk tagged with {@link CONSTANT_CATCH}. */
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var _a$1;
const _zodDesc = {
	value: void 0,
	enumerable: false
};
let _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
function $constructor(name, initializer$2, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _$1;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer$2(inst, def);
		if (initialized) {
			const own$1 = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own$1;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own$1;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto$1 = _$1.prototype;
		for (const k$1 in proto$1) {
			if (!Object.prototype.hasOwnProperty.call(proto$1, k$1)) continue;
			if (!(k$1 in inst)) inst[k$1] = proto$1[k$1].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _$1(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_$1, "init", { value: init });
	Object.defineProperty(_$1, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_$1, "name", { value: name });
	return _$1;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
const globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
const _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
const _issuesDesc = {
	value: void 0,
	enumerable: false
};
const _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
const initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
const $ZodError = $constructor("$ZodError", initializer$1);
const $ZodRealError = $constructor("$ZodError", initializer$1, void 0, { Parent: Error });
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) if (key === "__proto__") Object.defineProperty(obj, key, {
		value: make(),
		writable: true,
		enumerable: true,
		configurable: true
	});
	else obj[key] = make();
	return obj[key];
}
function flattenError(error$1, mapper = (issue$1) => issue$1.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error$1.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error$1, mapper = (issue$1) => issue$1.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error$2, path = []) => {
		for (const issue$1 of error$2.issues) if (issue$1.code === "invalid_union" && issue$1.errors.length) issue$1.errors.map((issues) => processError({ issues }, [...path, ...issue$1.path]));
		else if (issue$1.code === "invalid_key") processError({ issues: issue$1.issues }, [...path, ...issue$1.path]);
		else if (issue$1.code === "invalid_element") processError({ issues: issue$1.issues }, [...path, ...issue$1.path]);
		else {
			const fullpath = [...path, ...issue$1.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue$1));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue$1));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node$1 = curr[el];
					if (terminal) node$1._errors.push(mapper(issue$1));
					curr = node$1;
					i++;
				}
			}
		}
	};
	processError(error$1);
	return fieldErrors;
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
const _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e$1 = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e$1, _params?.callee ?? fn);
			throw e$1;
		}
		return result.value;
	};
	return fn;
};
const parse$1 = /* @__PURE__ */ _parse($ZodRealError);
const _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e$1 = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e$1, params?.callee ?? fn);
			throw e$1;
		}
		return result.value;
	};
	return fn;
};
const parseAsync$1 = /* @__PURE__ */ _parseAsync($ZodRealError);
const _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
const safeParse$2 = /* @__PURE__ */ _safeParse($ZodRealError);
function failure(Err, issues, ctx) {
	let error$1;
	return {
		success: false,
		get error() {
			if (!error$1) {
				error$1 = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error$1;
		},
		set error(e$1) {
			error$1 = e$1;
			issues = void 0;
			ctx = void 0;
		}
	};
}
const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
const safeParseAsync$1 = /* @__PURE__ */ _safeParseAsync($ZodRealError);
const COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
const COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
const validate = ((schema, value, _ctx) => {
	const validator = schema._zod.bag.validator;
	if (validator !== void 0) {
		if (validator(value) !== COMPILE_INVALID) return true;
		if (validator.definite === true && _ctx === void 0) return false;
	}
	return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
	const ctx = _ctx ? {
		..._ctx,
		async: false,
		abortEarly: true
	} : {
		async: false,
		abortEarly: true
	};
	const fallbackRun = schema._zod.bag.fallbackRun;
	let result;
	if (fallbackRun) {
		ctx[COMPILE_FALLBACK] = true;
		result = fallbackRun({
			value,
			issues: []
		}, ctx);
	} else result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length === 0;
}
const validateAsync = async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true,
		abortEarly: true
	} : {
		async: true,
		abortEarly: true
	};
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length === 0;
};
const _encode = (_Err) => {
	const parse$2 = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse$2(schema, value, _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" }, finalizeParams(fn, _params));
	};
	return fn;
};
const encode$1 = /* @__PURE__ */ _encode($ZodRealError);
const _decode = (_Err) => {
	const parse$2 = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse$2(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const decode$1 = /* @__PURE__ */ _decode($ZodRealError);
const _encodeAsync = (_Err) => {
	const parseAsync$2 = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync$2(schema, value, _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" }, finalizeParams(fn, _params));
	};
	return fn;
};
const encodeAsync$1 = /* @__PURE__ */ _encodeAsync($ZodRealError);
const _decodeAsync = (_Err) => {
	const parseAsync$2 = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync$2(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const decodeAsync$1 = /* @__PURE__ */ _decodeAsync($ZodRealError);
const _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
const safeEncode$1 = /* @__PURE__ */ _safeEncode($ZodRealError);
const _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
const safeDecode$1 = /* @__PURE__ */ _safeDecode($ZodRealError);
const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
const safeEncodeAsync$1 = /* @__PURE__ */ _safeEncodeAsync($ZodRealError);
const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};
const safeDecodeAsync$1 = /* @__PURE__ */ _safeDecodeAsync($ZodRealError);

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/regexes.js
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const cuid = /^[cC][0-9a-z]{6,}$/;
const cuid2 = /^[0-9a-z]+$/;
const ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
const xid = /^[0-9a-vA-V]{20}$/;
const ksuid = /^[A-Za-z0-9]{27}$/;
const nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return /* @__PURE__ */ new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
const duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
*
* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
const uuid = (version$1) => {
	if (!version$1) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return /* @__PURE__ */ new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version$1}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
const email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
const _emoji$1 = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
const base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
const httpProtocol = /^https?$/;
const e164 = /^\+[1-9]\d{6,14}$/;
const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
/** Anchors a pattern source. The interpolation lives here rather than at the call site because
* esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
* will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source) {
	return /* @__PURE__ */ new RegExp(`^${source}$`);
}
const date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return /* @__PURE__ */ new RegExp(`^${timeSource(args)}$`);
}
function datetime$1(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return /* @__PURE__ */ new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
const anyString = /^[\s\S]{0,}$/;
const integer = /^-?\d+$/;
const number$1 = /^-?\d+(?:\.\d+)?$/;
const boolean$1 = /^(?:true|false)$/i;
const _null$2 = /^null$/i;
const _undefined$2 = /^undefined$/i;
const lowercase = /^[^A-Z]*$/;
const uppercase = /^[^a-z]*$/;

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/checks.js
const $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
	var _a$2;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a$2 = inst._zod).onattach ?? (_a$2.onattach = []);
});
/** Default `when` for length-based checks: run only on non-nullish values with a `length`. */
const _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
const numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
const $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a$2, _b;
	$ZodCheck.init(inst, def);
	if (def.pattern) (_a$2 = inst._zod).check ?? (_a$2.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
const $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex(def.includes);
	def.pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = /* @__PURE__ */ new RegExp(`^${escapeRegex(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = /* @__PURE__ */ new RegExp(`.*${escapeRegex(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/doc.js
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		try {
			fn(this);
		} finally {
			this.indent -= 1;
		}
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x$1) => x$1);
		const minIndent = Math.min(...lines.map((x$1) => x$1.length - x$1.trimStart().length));
		const dedented = lines.map((x$1) => x$1.slice(minIndent)).map((x$1) => " ".repeat(this.indent * 2) + x$1);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F$1 = Function;
		const content = this?.content ?? [``];
		return new F$1(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/versions.js
const version = {
	major: 4,
	minor: 6,
	patch: 7
};

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/schemas.js
const $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
	var _a$2;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks$1, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks$1) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _$1 = ch._zod.check(payload);
				if (_$1 instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _$1 instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _$1;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult$1) => inst._zod.parse(checkResult$1, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary$1) => {
					return handleCanaryResult(canary$1, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result$1) => runChecks(result$1, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
const toStandardResult = (r$1, ctx) => r$1.issues.length ? { issues: r$1.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r$1.value };
async function validateAsync$1(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r$1 = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r$1 instanceof Promise)) return toStandardResult(r$1, ctx);
			} catch (_$1) {}
			return validateAsync$1(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
const $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _$1) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_$2) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
const $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
const $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
const $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v$1 = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v$1 === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid(v$1));
	} else def.pattern ?? (def.pattern = uuid());
	$ZodStringFormat.init(inst, def);
});
const $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email);
	$ZodStringFormat.init(inst, def);
});
/** The `://` guard rejected the input before the URL constructor saw it. */
const URL_BAD_FORMAT = 1;
/** The URL parser rejected the input. */
const URL_UNPARSEABLE = 2;
function canParseURL(input) {
	try {
		if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
		new URL(input);
		return true;
	} catch {
		return false;
	}
}
function validateURL(trimmed, def) {
	if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) return canParseURL(trimmed) || URL_UNPARSEABLE;
	return parseURLObject(trimmed, def);
}
/** Parses a URL while preserving the non-normalizing HTTP guard. */
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return URL_BAD_FORMAT;
	try {
		if (typeof URL !== "undefined") {
			const URLStatic = URL;
			if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
		}
		return new URL(trimmed);
	} catch {
		return URL_UNPARSEABLE;
	}
}
const asciiTabOrNewline = /[\t\n\r]/g;
/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
const $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = validateURL(trimmed, def);
			if (url === URL_BAD_FORMAT) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === URL_UNPARSEABLE) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === true) {
				payload.value = stripTabAndNewline(trimmed);
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_$1) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
const $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
const $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
const $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
const $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
const $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime$1(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
const $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
const $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
});
/** An IPv6 address is written with hex digits, colons and dots, and nothing else. The guard is what makes the check below an IPv6 check: `new URL("http://[...]")` parses an authority, not an address, so `@` and `\` re-delimit it and `"::@1\\"` validates against the host `0.0.0.1`. The URL parser also deletes ASCII tab, LF and CR rather than failing, which is how `"::1\n"` validated as `::1`. */
const ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	return canParseURL(`http://[${value}]`);
}
const $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
const $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
const base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
const $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64Charset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
	if (!base64urlCharset.test(data)) return false;
	const base64$1 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64$1.padEnd(Math.ceil(base64$1.length / 4) * 4, "="));
}
const $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64urlCharset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
const $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_$1) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
const $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
const $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = boolean$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Boolean(payload.value);
		} catch (_$1) {}
		const input = payload.value;
		if (typeof input === "boolean") return payload;
		payload.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodUndefined = /* @__PURE__ */ $constructor("$ZodUndefined", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = _undefined$2;
	inst._zod.values = new Set([void 0]);
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (typeof input === "undefined") return payload;
		payload.issues.push({
			expected: "undefined",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = _null$2;
	inst._zod.values = new Set([null]);
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (input === null) return payload;
		payload.issues.push({
			expected: "null",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodAny = /* @__PURE__ */ $constructor("$ZodAny", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
const $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
const $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function capSize(inst, size) {
	const caps = sizeCaps(inst._zod.def.checks);
	if (!caps.length) return;
	const cap = Math.min(...caps.map((c) => c[0]));
	const parse$2 = inst._zod.parse;
	inst._zod.parse = (payload, ctx) => {
		const n = size(payload.value);
		if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
			for (const [max, ch] of sizeCaps(inst._zod.def.checks)) if (n > max && ch._zod.def.when(payload)) {
				const start = payload.issues.length;
				ch._zod.check(payload);
				payload.issues[start].continue = false;
				attachSchema(payload.issues, start, inst);
				return payload;
			}
		}
		return parse$2(payload, ctx);
	};
}
const arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
const $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo$1 = globalConfig.memoizer;
	memo$1?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo$1 ? memo$1.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result$1) => handleArrayResult(result$1, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
	capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
const NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k$1 of allKeys) if (!def.shape?.[k$1]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k$1)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t$1 = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t$1 === "never") unrecognized.push(key);
			continue;
		}
		if (t$1 === "never") {
			unrecognized.push(key);
			continue;
		}
		const r$1 = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r$1 instanceof Promise) proms.push(r$1.then((r$2) => handlePropertyResult(r$2, payload, key, input, optin, optout)));
		else handlePropertyResult(r$1, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
const $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v$1 of field.values) propValues[key].add(v$1);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$1 = isObject;
	const catchall = def.catchall;
	let value;
	const memo$1 = globalConfig.memoizer;
	memo$1?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo$1 ? memo$1.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r$1 = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r$1 instanceof Promise) proms.push(r$1.then((r$2) => handlePropertyResult(r$2, payload, key, input, optin, optout)));
			else handlePropertyResult(r$1, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
const $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo$1 = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo: memo$1,
			syms
		});
		const parseStr = (k$1) => `shape[${k$1}]._zod.run({ value: input[${k$1}], issues: [] }, ctx)`;
		const prefixStr = (id, k$1) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k$1}, ...iss.path] : [${k$1}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo$1 ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k$1 = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k$1} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k$1)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k$1)}
          }

          if (${assign}) {
            newResult[${k$1}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k$1)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k$1}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k$1}] = ${id}.value;
        }

      `);
			else {
				doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k$1)}
        }
      `);
				if (optin === "defaulted") doc.write(`newResult[${k$1}] = ${id}.value;`);
				else doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k$1}] = ${id}.value;
        }
      `);
			}
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$1 = isObject;
	const jit = !globalConfig.jitless;
	const allowsEval$1 = allowsEval;
	const fastEnabled = jit && allowsEval$1.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r$1) => !aborted(r$1));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
const $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o$1) => o$1._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o$1) => o$1._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o$1) => o$1._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o$1) => o$1._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o$1) => o$1._zod.pattern)) {
			const patterns = zod.def.options.map((o$1) => o$1._zod.pattern);
			return /* @__PURE__ */ new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results$1) => {
			return handleUnionResults(results$1, payload, inst, ctx);
		});
	};
});
function discriminatorMap(def) {
	const map = /* @__PURE__ */ new Map();
	for (const option of def.options) {
		const values = option._zod.propValues?.[def.discriminator];
		if (!values || values.size === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
		for (const value of values) if (map.has(value)) {
			if (value !== void 0) throw new Error(`Duplicate discriminator value "${String(value)}"`);
			map.set(value, null);
		} else map.set(value, option);
	}
	return map;
}
const $ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
	def.inclusive = false;
	$ZodUnion.init(inst, def);
	const _super = inst._zod.parse;
	defineLazyInternal(inst, "propValues", (zod) => {
		const propValues = {};
		let undefinedCount = 0;
		for (const option of zod.def.options) {
			const pv = option._zod.propValues;
			if (!pv || Object.keys(pv).length === 0) throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
			if (pv[zod.def.discriminator]?.has(void 0)) undefinedCount++;
			for (const [k$1, v$1] of Object.entries(pv)) {
				if (!Object.prototype.hasOwnProperty.call(propValues, k$1)) assignProp(propValues, k$1, /* @__PURE__ */ new Set());
				for (const val of v$1) propValues[k$1].add(val);
			}
		}
		if (!zod.def.unionFallback && undefinedCount > 1) propValues[zod.def.discriminator]?.delete(void 0);
		return propValues;
	});
	def.options.forEach((option, i) => {
		const propShape = rawShape(option._zod.def);
		if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) throw new Error(`Invalid discriminated union option at index "${i}"`);
	});
	const disc = cached(() => discriminatorMap(def));
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isObject(input)) {
			payload.issues.push({
				code: "invalid_type",
				expected: "object",
				input,
				inst
			});
			return payload;
		}
		const value = input?.[def.discriminator];
		const opt = disc.value.get(value);
		if (opt && (value !== void 0 || ctx.direction !== "backward")) return opt._zod.run(payload, ctx);
		if (def.unionFallback || ctx.direction === "backward") return _super(payload, ctx);
		payload.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: def.discriminator,
			options: Array.from(disc.value.keys()).filter((value$1) => disc.value.get(value$1) !== null),
			input,
			path: [def.discriminator],
			inst
		});
		return payload;
	};
});
const $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left$1, right$1]) => {
			return handleIntersectionResults(payload, left$1, right$1);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues(a$1, b$1) {
	if (a$1 === b$1) return {
		valid: true,
		data: a$1
	};
	if (a$1 instanceof Date && b$1 instanceof Date && +a$1 === +b$1) return {
		valid: true,
		data: a$1
	};
	if (isPlainObject(a$1) && isPlainObject(b$1)) {
		const bKeys = Object.keys(b$1);
		const sharedKeys = Object.keys(a$1).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a$1,
			...b$1
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues(a$1[key], b$1[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a$1) && Array.isArray(b$1)) {
		if (a$1.length !== b$1.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a$1.length; index++) {
			const itemA = a$1[index];
			const itemB = b$1[index];
			const sharedValue = mergeValues(itemA, itemB);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k$1 = String(iss.path[0]);
			if (!keyIssues.has(k$1)) keyIssues.set(k$1, iss);
			keys = [k$1];
		} else return false;
		for (const k$1 of keys) {
			if (!unrecKeys.has(k$1)) unrecKeys.set(k$1, {});
			unrecKeys.get(k$1)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f$1]) => f$1.l && f$1.r).map(([k$1]) => k$1);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k$1) => unrecIssue.keys.includes(k$1)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k$1 of bothKeys) if (!aggregated.includes(k$1) && keyIssues.has(k$1)) result.issues.push(keyIssues.get(k$1));
	}
	const merged = mergeValues(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
const $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
	$ZodType.init(inst, def);
	const memo$1 = globalConfig.memoizer;
	memo$1?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isPlainObject(input)) {
			payload.issues.push({
				expected: "record",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		const proms = [];
		const values = def.keyType._zod.values;
		if (values && !def.partial) {
			payload.value = memo$1 ? memo$1.alloc(inst, payload, {}, ctx) : {};
			const recordKeys = /* @__PURE__ */ new Set();
			for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
				recordKeys.add(typeof key === "number" ? key.toString() : key);
				if (key === "__proto__") continue;
				const keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (keyResult.issues.length) {
					payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result$1) => {
					if (result$1.issues.length) payload.issues.push(...prefixIssues(key, result$1.issues));
					payload.value[outKey] = result$1.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			let unrecognized;
			for (const key in input) if (!recordKeys.has(key)) if (def.mode === "loose") {
				if (key === "__proto__") continue;
				payload.value[key] = input[key];
			} else {
				unrecognized = unrecognized ?? [];
				unrecognized.push(key);
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		} else {
			payload.value = memo$1 ? memo$1.alloc(inst, payload, {}, ctx) : {};
			let unrecognized;
			for (const key of Reflect.ownKeys(input)) {
				if (key === "__proto__") continue;
				if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
				let keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (typeof key === "string" && number$1.test(key) && keyResult.issues.length) {
					const retryResult = def.keyType._zod.run({
						value: Number(key),
						issues: []
					}, ctx);
					if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
					if (retryResult.issues.length === 0) keyResult = retryResult;
				}
				if (keyResult.issues.length) {
					if (def.mode === "loose") payload.value[key] = input[key];
					else if (values) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					} else payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result$1) => {
					if (result$1.issues.length) payload.issues.push(...prefixIssues(key, result$1.issues));
					payload.value[outKey] = result$1.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
const $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k$1) => propertyKeyTypes.has(typeof k$1));
		return /* @__PURE__ */ new RegExp(patternValues.length ? `^(${patternValues.map((o$1) => escapeRegex(o$1.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	defineLazyInternal(inst, "pattern", (zod) => {
		const vals = zod.def.values;
		return /* @__PURE__ */ new RegExp(vals.length ? `^(${vals.map((o$1) => typeof o$1 === "string" ? escapeRegex(o$1) : o$1 ? escapeRegex(o$1.toString()) : String(o$1)).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
const $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? /* @__PURE__ */ new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result$1) => handleOptionalResult(payload, result$1));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? /* @__PURE__ */ new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			/**
			* $ZodDefault returns the default value immediately in forward direction.
			* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleDefaultResult(result$1, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
const $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v$1 = zod.def.innerType._zod.values;
		return v$1 ? new Set([...v$1].filter((x$1) => x$1 !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleNonOptionalResult(result$1, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
const $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleCatchResult(payload, result$1, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
const $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right$1) => handlePipeResult(right$1, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left$1) => handlePipeResult(left$1, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
const $ZodPreprocess = /* @__PURE__ */ $constructor("$ZodPreprocess", (inst, def) => {
	$ZodPipe.init(inst, def);
});
const $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
const $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _$1) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r$1 = def.fn(input);
		if (r$1 instanceof Promise) return r$1.then((r$2) => handleRefineResult(r$2, payload, input, inst));
		handleRefineResult(r$1, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
/** Keyed off the context object every schema in one parse call already shares. */
const STATE = "~memo";
const NO_ISSUES = [];
function isRef(value) {
	return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
const recursive = /* @__PURE__ */ new WeakMap();
/** What the walk established, in order of certainty: ordered so the strongest answer among children wins. */
const NONE = 0;
const ASSUMED = 1;
const PROVEN = 2;
/** Whether this schema's subtree contains a cycle, so one parse can re-enter it. */
function isRecursive(inst, stack, resolve) {
	const cached$1 = recursive.get(inst);
	if (cached$1 !== void 0) return cached$1 ? PROVEN : NONE;
	if (stack.has(inst)) return PROVEN;
	stack.add(inst);
	let result = NONE;
	const check = (child) => {
		if (result !== PROVEN && child?._zod) {
			const answer = isRecursive(child, stack, resolve);
			if (answer > result) result = answer;
		}
	};
	const shape = (sh, spread) => {
		let answer = NONE;
		for (const key of Reflect.ownKeys(sh)) {
			const desc = Object.getOwnPropertyDescriptor(sh, key);
			if (spread && !desc.enumerable) continue;
			const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
			if (child > answer) answer = child;
		}
		return answer;
	};
	const merge$1 = (answer) => {
		if (answer > result) result = answer;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object": {
			const raw = rawShape(def);
			merge$1(raw ? shape(raw, true) : ASSUMED);
			check(def.catchall);
			break;
		}
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy": {
			const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
			merge$1(inner ? isRecursive(inner, stack, false) : ASSUMED);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	return settle(inst, result);
}
/** An assumed answer must not outlive the resolution that settles it, so only a certain one is cached. */
function settle(inst, answer) {
	if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
	return answer;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new WeakMap();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
let handoff;
const open = [];
const memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open.push(entry);
		return empty;
	},
	guard(inst) {
		var _a$2;
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a$2;
		let isRecursiveInst;
		let rechecked = false;
		let lastCtx;
		let lastBucket;
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
					if (walked === NONE) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
					if (walked === PROVEN || rechecked) isRecursiveInst = true;
					else rechecked = true;
				}
				const input = payload.value;
				if (!isRef(input)) return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new WeakMap(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open.length > depth ? open.pop() : void 0;
				if (result instanceof Promise) return result.then((r$1) => {
					if (entry) entry.issues = r$1.issues.length ? cloneIssues(r$1.issues) : NO_ISSUES;
					return r$1;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
/** The memoizer that gives containers cycle support. `zod` installs it by default; `zod/mini` opts in with `config({ memoizer: memoizer() })`. */
function memoizer() {
	return memo;
}
/** Whether this value is a node a back-edge resolved to before it finished. */
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/locales/en.js
const error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue$1) => {
		switch (issue$1.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue$1.expected)}, received ${getTypeName(parsedType(issue$1.input), issue$1.input)}`;
			case "invalid_value":
				if (issue$1.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue$1.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue$1.values, "|")}`;
			case "too_big": {
				const adj = issue$1.exact ? "exactly " : issue$1.inclusive ? "<=" : "<";
				const sizing = getSizing(issue$1.origin);
				if (sizing) return `Too big: expected ${issue$1.origin ?? "value"} to have ${adj}${issue$1.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue$1.origin ?? "value"} to be ${adj}${issue$1.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue$1.exact ? "exactly " : issue$1.inclusive ? ">=" : ">";
				const sizing = getSizing(issue$1.origin);
				if (sizing) return `Too small: expected ${issue$1.origin} to have ${adj}${issue$1.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue$1.origin} to be ${adj}${issue$1.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue$1;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue$1.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue$1.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue$1.keys.length > 1 ? "s" : ""}: ${joinValues(issue$1.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue$1.origin}`;
			case "invalid_union":
				if (issue$1.options && Array.isArray(issue$1.options) && issue$1.options.length > 0) return `Invalid discriminator value. Expected ${issue$1.options.map((o$1) => `'${o$1}'`).join(" | ")}`;
				if (issue$1.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue$1.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta$2 = _meta[0];
		this._map.set(schema, meta$2);
		if (meta$2 && typeof meta$2 === "object" && "id" in meta$2) this._idmap.set(meta$2.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta$2 = this._map.get(schema);
		if (meta$2 && typeof meta$2 === "object" && "id" in meta$2) this._idmap.delete(meta$2.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f$1 = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f$1).length ? f$1 : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
const globalRegistry = globalThis.__zod_globalRegistry;

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
/* @__NO_SIDE_EFFECTS__ */
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
/* @__NO_SIDE_EFFECTS__ */
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link _cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
/* @__NO_SIDE_EFFECTS__ */
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
/* @__NO_SIDE_EFFECTS__ */
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _boolean(Class, params) {
	return new Class({
		type: "boolean",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _undefined$1(Class, params) {
	return new Class({
		type: "undefined",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _null$1(Class, params) {
	return new Class({
		type: "null",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _any(Class) {
	return new Class({ type: "any" });
}
/* @__NO_SIDE_EFFECTS__ */
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
/* @__NO_SIDE_EFFECTS__ */
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
/* @__NO_SIDE_EFFECTS__ */
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
/* @__NO_SIDE_EFFECTS__ */
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
/* @__NO_SIDE_EFFECTS__ */
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
/* @__NO_SIDE_EFFECTS__ */
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
/* @__NO_SIDE_EFFECTS__ */
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _custom(Class, fn, _params) {
	const norm = normalizeParams(_params);
	norm.abort ?? (norm.abort = true);
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...norm
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, ch._zod.def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
/* @__NO_SIDE_EFFECTS__ */
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}
/* @__NO_SIDE_EFFECTS__ */
function describe$1(description) {
	const ch = new $ZodCheck({ check: "describe" });
	ch._zod.onattach = [(inst) => {
		const existing = globalRegistry.get(inst) ?? {};
		globalRegistry.add(inst, {
			...existing,
			description
		});
	}];
	ch._zod.check = () => {};
	return ch;
}
/* @__NO_SIDE_EFFECTS__ */
function meta$1(metadata) {
	const ch = new $ZodCheck({ check: "meta" });
	ch._zod.onattach = [(inst) => {
		const existing = globalRegistry.get(inst) ?? {};
		globalRegistry.add(inst, {
			...existing,
			...metadata
		});
	}];
	ch._zod.check = () => {};
	return ch;
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
/**
* Applies the `unrepresentable` setting at a site that has no JSON Schema equivalent. Throws
* `message` unless the setting (or the handler's return value) says otherwise. Returns `true` if a
* custom JSON Schema was written into `json`, in which case the caller must not write its own.
*/
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function processSchema(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a$2;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			processSchema(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta$2 = ctx.metadataRegistry.get(schema);
	if (meta$2) assignProps(result.schema, meta$2);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a$2 = result.schema).default ?? (_a$2.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id$1) => id$1);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema$1 = seen.schema;
		for (const key in schema$1) delete schema$1[key];
		schema$1.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") extractToDef(entry);
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
/** Rewrites `anyOf: [{type: "a"}, {type: "b"}]` to `type: ["a", "b"]`, which every JSON Schema draft treats as equivalent and most consumers render far better for the nullable case. Only branches that are a bare type assertion qualify — anything carrying a constraint, `$ref`, `const` or metadata is left alone. Runs after `flattenRef`, so a branch an override decorated or `$defs` extraction turned into a `$ref` is no longer bare and correctly stays in `anyOf`. `oneOf` is excluded: `integer` and `number` overlap, so "exactly one" and "at least one" are not the same there. OpenAPI 3.0 is excluded: its `type` must be a single string. */
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member of Array.isArray(type) ? type : [type]) {
			if (typeof member !== "string") return;
			if (!types.includes(member)) types.push(member);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
/** Keywords `foldIntersection` knows how to combine. Anything else — `$ref`, `patternProperties`,
* an annotation like `description` — makes a member unfoldable, so a constraint this does not
* understand leaves the `allOf` alone instead of being silently dropped or misattributed. */
const FOLDABLE_KEYS = new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
const UNION_KEYS = ["oneOf", "anyOf"];
/** A member's constraint on a key it does not declare itself. A `catchall` states one; `false`, an absent `additionalProperties`, and the empty schema a loose object emits state nothing. */
function undeclaredConstraint(member) {
	const extra = member.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
/** Combines object members into the single object they describe together, or returns `null` if any of them carries a keyword outside {@link FOLDABLE_KEYS}. */
function foldObjects(members$1) {
	const objects = [];
	for (const member of members$1) {
		if (typeof member !== "object" || member.type !== "object") return null;
		for (const key in member) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member);
	}
	const properties = {};
	const required$1 = /* @__PURE__ */ new Set();
	for (const object$1 of objects) {
		for (const key in object$1.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			assignProp(properties, key, parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts });
		}
		for (const key of object$1.required ?? []) required$1.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required$1.size) folded.required = [...required$1];
	if (objects.every((object$1) => object$1.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object$1 of objects) {
			const constraint = undeclaredConstraint(object$1);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
/** `additionalProperties` in an `allOf` member sees only that member's own `properties`, so two
* closed object members reject each other's keys and the schema validates nothing. Zod's parser
* pools the key sets instead — `handleIntersectionResults` reports a key as unrecognized only when
* *every* side rejects it — so the emitted schema has to pool them too, and folding the members
* into one object is the encoding that says so on every target.
*
* This runs from `finalize`, after `extractDefs`, which is what keeps it clear of the `$ref`
* machinery: a member extracted into `$defs` is already a `$ref` by now and declines to fold, so it
* keeps its reference and its own closedness rather than being inlined as a stale copy. */
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k$1) => Array.isArray(m[k$1])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union$1 = unions[0];
		const keyword = UNION_KEYS.find((k$1) => Array.isArray(union$1[k$1]));
		if (Object.keys(union$1).length !== 1) return;
		const rest = allOf.filter((m) => m !== union$1);
		const branches = union$1[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b$1) => !b$1)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema$1 = seen.def ?? seen.schema;
		const _cached = { ...schema$1 };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema$1.allOf = schema$1.allOf ?? [];
				schema$1.allOf.push(refSchema);
			} else assignProps(schema$1, refSchema);
			assignProps(schema$1, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema$1) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema$1[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema$1) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema$1[key]) === JSON.stringify(refSeen.def[key])) delete schema$1[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema$1.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema$1) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema$1[key]) === JSON.stringify(parentSeen.def[key])) delete schema$1[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema$1,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) if (ctx.target === "draft-2020-12") result.$defs = defs;
	else result.definitions = defs;
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
/**
* Creates a toJSONSchema method for a schema instance.
* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
*/
const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
const narrowMin = (agg, key, value) => {
	if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
const narrowMax = (agg, key, value) => {
	if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
const narrowBoth = (agg, value) => {
	narrowMin(agg, "minimum", value);
	narrowMax(agg, "maximum", value);
};
const addDivisor = (agg, value) => {
	agg.multipleOf ?? (agg.multipleOf = []);
	if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
const addPattern = (agg, pattern) => {
	agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
	agg.patterns.add(pattern);
};
const intersectMime = (agg, mime) => {
	agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
const setFormat = (agg, format$1) => {
	agg.format = format$1;
	if (format$1.includes("int")) agg.isInt = true;
};
const minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
const maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
const formatContributor = (ranges) => (agg, def) => {
	setFormat(agg, def.format);
	const [minimum, maximum] = ranges[def.format];
	narrowMin(agg, "minimum", minimum);
	narrowMax(agg, "maximum", maximum);
};
const contributors = {
	greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
	less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
	multiple_of: (agg, def) => addDivisor(agg, def.value),
	number_format: formatContributor(NUMBER_FORMAT_RANGES),
	bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
	min_length: minContributor,
	max_length: maxContributor,
	length_equals: (agg, def) => narrowBoth(agg, def.length),
	min_size: minContributor,
	max_size: maxContributor,
	size_equals: (agg, def) => narrowBoth(agg, def.size),
	string_format: (agg, def) => {
		setFormat(agg, def.format);
		if (def.pattern) addPattern(agg, def.pattern);
		if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
		if (def.local || def.precision === -1) agg.laxFormat = true;
	},
	mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
	const agg = {};
	const def = schema._zod.def;
	const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
	for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
	const bag = schema._zod.bag;
	if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
	if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
	if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
	if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
	if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
	if (bag.format !== void 0) {
		agg.format ?? (agg.format = bag.format);
		if (bag.format.includes("int")) agg.isInt = true;
	}
	if (bag.mime) intersectMime(agg, bag.mime);
	for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
	return agg;
}
const formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
const exactPatterns = new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
const exactPattern = (p) => exactPatterns.get(p) ?? p;
const stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format: format$1, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format$1) {
		json.format = formatMap[format$1] ?? format$1;
		if (json.format === "") delete json.format;
		if (format$1 === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns].map(exactPattern);
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
const numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
	json.type = isInt ? "integer" : "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) if (legacy) {
		json.minimum = exclusiveMinimum;
		json.exclusiveMinimum = true;
	} else json.exclusiveMinimum = exclusiveMinimum;
	else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) if (legacy) {
		json.maximum = exclusiveMaximum;
		json.exclusiveMaximum = true;
	} else json.exclusiveMaximum = exclusiveMaximum;
	else if (typeof maximum === "number") json.maximum = maximum;
	if (multipleOf) {
		const divisors = /* @__PURE__ */ new Set();
		for (const divisor of multipleOf) if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
		else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
		const [first, ...rest] = divisors;
		if (first !== void 0) json.multipleOf = first;
		if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
	}
};
const booleanProcessor = (_schema, _ctx, json, _params) => {
	json.type = "boolean";
};
const nullProcessor = (_schema, ctx, json, _params) => {
	if (ctx.target === "openapi-3.0") {
		json.type = "string";
		json.nullable = true;
		json.enum = [null];
	} else json.type = "null";
};
const undefinedProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Undefined cannot be represented in JSON Schema");
};
const neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
const anyProcessor = (_schema, _ctx, _json, _params) => {};
const unknownProcessor = (_schema, _ctx, _json, _params) => {};
const enumProcessor = (schema, _ctx, json, _params) => {
	const def = schema._zod.def;
	const values = getEnumValues(def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v$1) => typeof v$1 === "number")) json.type = "number";
	if (values.every((v$1) => typeof v$1 === "string")) json.type = "string";
	json.enum = values;
};
const literalProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	if (def.values.length === 0) {
		json.not = {};
		return;
	}
	const vals = [];
	for (const val of def.values) if (val === void 0) {
		if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof val === "bigint") {
		if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
		vals.push(Number(val));
	} else vals.push(val);
	if (vals.length === 0) {} else if (vals.length === 1) {
		const val = vals[0];
		json.type = val === null ? "null" : typeof val;
		if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
		else json.const = val;
	} else {
		if (vals.every((v$1) => typeof v$1 === "number")) json.type = "number";
		if (vals.every((v$1) => typeof v$1 === "string")) json.type = "string";
		if (vals.every((v$1) => typeof v$1 === "boolean")) json.type = "boolean";
		if (vals.every((v$1) => v$1 === null)) json.type = "null";
		json.enum = vals;
	}
};
const customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
const transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
const arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = processSchema(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
const objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, processSchema(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const requiredKeys = [];
	for (const key of Object.keys(shape)) {
		const field = def.shape[key];
		if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) requiredKeys.push(key);
	}
	if (requiredKeys.length > 0) json.required = requiredKeys;
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = processSchema(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
const unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x$1, i) => processSchema(x$1, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
const intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a$1 = processSchema(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b$1 = processSchema(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a$1) ? a$1.allOf : [a$1], ...isSimpleIntersection(b$1) ? b$1.allOf : [b$1]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
/** JSON object keys are always strings, so a numeric record key schema is re-expressed over the
* numeric-string form the record parser matches. Deferred to `finalize`, after the flatten: a key
* behind a wrapper only carries its own `type` before then, and a union key only has its branches.
*
* A numeric bound cannot apply to a property name, so `minimum` and its siblings are dropped rather
* than carried over: keeping them beside `type: "string"` reproduces the match-nothing schema this
* exists to fix. A key that carries one therefore emits wider than the record parses — `z.record(z.number().min(5), V)`
* accepts `"3"` — which is the deliberate trade, since throwing on it would reject an ordinary schema
* outright. */
function stringifyKeyNames(bySchema, json, visited) {
	if (json.$ref) {
		if (visited.has(json)) return json;
		visited.add(json);
		const def = bySchema.get(json)?.def;
		if (!def) return json;
		const inlined = stringifyKeyNames(bySchema, def, visited);
		return inlined === def ? json : inlined;
	}
	for (const keyword of ["anyOf", "oneOf"]) {
		const branches = json[keyword];
		if (!Array.isArray(branches)) continue;
		const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
		if (mapped.some((branch, i) => branch !== branches[i])) json = {
			...json,
			[keyword]: mapped
		};
	}
	const types = Array.isArray(json.type) ? json.type : [json.type];
	const numericType = !types.includes("string") && types.some((t$1) => t$1 === "number" || t$1 === "integer");
	const values = json.enum ?? (json.const !== void 0 ? [json.const] : void 0);
	if (!numericType && !values?.some((v$1) => typeof v$1 === "number")) return json;
	const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format: format$1, id,...rest } = json;
	if (rest.enum) rest.enum = rest.enum.map((v$1) => typeof v$1 === "number" ? String(v$1) : v$1);
	else if (typeof rest.const === "number") rest.const = String(rest.const);
	if (!numericType) return rest;
	rest.type = "string";
	if (!values) rest.pattern = (types.includes("number") ? number$1 : integer).source;
	return rest;
}
/** Every record of one conversion, so the carriers are found in a single pass rather than once per record. */
const pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
	const bySchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.values()) if (entry.def && !bySchema.has(entry.schema)) bySchema.set(entry.schema, entry);
	const rewrites = /* @__PURE__ */ new Map();
	for (const record$1 of pendingRecords.get(ctx) ?? []) {
		const seen = ctx.seen.get(record$1);
		const names = (seen?.def ?? seen?.schema)?.propertyNames;
		if (!names || names === true || rewrites.has(names)) continue;
		const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
		if (rewritten !== names) rewrites.set(names, rewritten);
	}
	if (!rewrites.size) return;
	for (const entry of ctx.seen.values()) for (const carrier of [entry.schema, entry.def]) {
		const rewritten = carrier && rewrites.get(carrier.propertyNames);
		if (rewritten) carrier.propertyNames = rewritten;
	}
}
const recordProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "object";
	const keyType = def.keyType;
	const patterns = aggregateChecks(keyType).patterns;
	if (def.mode === "loose" && patterns && patterns.size > 0) {
		const valueSchema = processSchema(def.valueType, ctx, {
			...params,
			path: [
				...params.path,
				"patternProperties",
				"*"
			]
		});
		json.patternProperties = {};
		for (const pattern of patterns) assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
	} else {
		if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
			json.propertyNames = processSchema(def.keyType, ctx, {
				...params,
				path: [...params.path, "propertyNames"]
			});
			let pending = pendingRecords.get(ctx);
			if (!pending) {
				pending = [];
				pendingRecords.set(ctx, pending);
				ctx.deferred.push(() => rewriteKeyNames(ctx));
			}
			pending.push(schema);
		}
		json.additionalProperties = processSchema(def.valueType, ctx, {
			...params,
			path: [...params.path, "additionalProperties"]
		});
	}
	const keyValues = keyType._zod.values;
	const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
	if (keyValues && !def.partial && !omittableOnInput) {
		const validKeyValues = [...keyValues].filter((v$1) => typeof v$1 === "string" || typeof v$1 === "number");
		if (validKeyValues.length > 0) json.required = validKeyValues.map(String);
	}
};
const nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
const nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
/** Round-trips a default value through JSON so the emitted schema is guaranteed to be valid JSON.
* A BigInt has no reliable encoding, so it goes through `unrepresentable` like any other
* unrepresentable value. Returns a sentinel when the caller must not write a default of its own. */
const UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_$1, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
const defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
const prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
const catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
const pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
const readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
const optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/errors.js
const _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
const initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue$1) => {
		self.issues.push(issue$1);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues$1) => {
		self.issues.push(...issues$1);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
const ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer, void 0, { Parent: Error });

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/parse.js
const parse = /* @__PURE__ */ _parse(ZodRealError);
const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
const safeParse$1 = /* @__PURE__ */ _safeParse(ZodRealError);
const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
const encode = /* @__PURE__ */ _encode(ZodRealError);
const decode = /* @__PURE__ */ _decode(ZodRealError);
const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
const ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta$2) {
		reg.add(this, meta$2);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(_overwrite(fn));
	},
	optional() {
		return optional(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d$1) {
		return _default(this, d$1);
	},
	prefault(d$1) {
		return prefault(this, d$1);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse$1(data, params) {
		return parse(this, data, params, { callee: _parse$1 });
	},
	parseAsync: async function _parseAsync$1(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync$1 });
	},
	safeParse(data, params) {
		return safeParse$1(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	validate(data, params) {
		return validate(this, data, params);
	},
	validateAsync(data, params) {
		return validateAsync(this, data, params);
	},
	encode: function _encode$1(data, params) {
		return encode(this, data, params, { callee: _encode$1 });
	},
	decode: function _decode$1(data, params) {
		return decode(this, data, params, { callee: _decode$1 });
	},
	encodeAsync: async function _encodeAsync$1(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync$1 });
	},
	decodeAsync: async function _decodeAsync$1(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync$1 });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
/** @internal */
const _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /* @__PURE__ */ derived({
	format: (inst) => aggregateChecks(inst).format ?? null,
	minLength: (inst) => aggregateChecks(inst).minimum ?? null,
	maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
	regex(...args) {
		return this.check(_regex(...args));
	},
	includes(...args) {
		return this.check(_includes(...args));
	},
	startsWith(...args) {
		return this.check(_startsWith(...args));
	},
	endsWith(...args) {
		return this.check(_endsWith(...args));
	},
	min(...args) {
		return this.check(_minLength(...args));
	},
	max(...args) {
		return this.check(_maxLength(...args));
	},
	length(...args) {
		return this.check(_length(...args));
	},
	nonempty(...args) {
		return this.check(_minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(_lowercase(params));
	},
	uppercase(params) {
		return this.check(_uppercase(params));
	},
	trim() {
		return this.check(_trim());
	},
	normalize(...args) {
		return this.check(_normalize(...args));
	},
	toLowerCase() {
		return this.check(_toLowerCase());
	},
	toUpperCase() {
		return this.check(_toUpperCase());
	},
	slugify() {
		return this.check(_slugify());
	}
}));
const ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(_email(ZodEmail, params));
	},
	url(params) {
		return this.check(_url(ZodURL, params));
	},
	jwt(params) {
		return this.check(_jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(_emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(_guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(_uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(_uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(_uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(_uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(_nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(_cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(_cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(_ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(_base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(_base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(_xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(_ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(_ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(_ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(_cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(_cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(_e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(_isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(_isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(_isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(_isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return _string(ZodString, params);
}
const ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
const ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	inst.isFinite = true;
}, /* @__PURE__ */ derived({
	minValue: (inst) => {
		const { minimum, exclusiveMinimum } = aggregateChecks(inst);
		return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
	},
	maxValue: (inst) => {
		const { maximum, exclusiveMaximum } = aggregateChecks(inst);
		return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
	},
	isInt: (inst) => {
		const { isInt, multipleOf } = aggregateChecks(inst);
		return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
	},
	format: (inst) => aggregateChecks(inst).format ?? null
}, {
	gt(value, params) {
		return this.check(_gt(value, params));
	},
	gte(value, params) {
		return this.check(_gte(value, params));
	},
	min(value, params) {
		return this.check(_gte(value, params));
	},
	lt(value, params) {
		return this.check(_lt(value, params));
	},
	lte(value, params) {
		return this.check(_lte(value, params));
	},
	max(value, params) {
		return this.check(_lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(_gt(0, params));
	},
	nonnegative(params) {
		return this.check(_gte(0, params));
	},
	negative(params) {
		return this.check(_lt(0, params));
	},
	nonpositive(params) {
		return this.check(_lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(_multipleOf(value, params));
	},
	step(value, params) {
		return this.check(_multipleOf(value, params));
	},
	finite() {
		return this;
	}
}));
function number(params) {
	return _number(ZodNumber, params);
}
const ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber.init(inst, def);
});
function int(params) {
	return _int(ZodNumberFormat, params);
}
const ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
	$ZodBoolean.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean(params) {
	return _boolean(ZodBoolean, params);
}
const ZodUndefined = /* @__PURE__ */ $constructor("ZodUndefined", (inst, def) => {
	$ZodUndefined.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => undefinedProcessor(inst, ctx, json, params);
});
function _undefined(params) {
	return _undefined$1(ZodUndefined, params);
}
const ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
	$ZodNull.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null(params) {
	return _null$1(ZodNull, params);
}
const ZodAny = /* @__PURE__ */ $constructor("ZodAny", (inst, def) => {
	$ZodAny.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => anyProcessor(inst, ctx, json, params);
});
function any() {
	return _any(ZodAny);
}
const ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
	return _unknown(ZodUnknown);
}
const ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return _never(ZodNever, params);
}
const ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(_minLength(n, params));
	},
	nonempty(params) {
		return this.check(_minLength(1, params));
	},
	max(n, params) {
		return this.check(_maxLength(n, params));
	},
	length(n, params) {
		return this.check(_length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return _array(ZodArray, element, params);
}
const ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone(mergeDefs(this._zod.def, { catchall }));
	},
	passthrough() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	loose() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	strict() {
		return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
	},
	strip() {
		return this.clone(mergeDefs(this._zod.def, { catchall: void 0 }));
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	return new ZodObject({
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	});
}
function looseObject(shape, params) {
	return new ZodObject({
		type: "object",
		shape,
		catchall: unknown(),
		...normalizeParams(params)
	});
}
const ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
const ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("ZodDiscriminatedUnion", (inst, def) => {
	ZodUnion.init(inst, def);
	$ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
	return new ZodDiscriminatedUnion({
		type: "union",
		options,
		discriminator,
		...normalizeParams(params)
	});
}
const ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection({
		type: "intersection",
		left,
		right
	});
}
const ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodRecord.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
	inst.keyType = def.keyType;
	inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
	if (!valueType || !valueType._zod) return new ZodRecord({
		type: "record",
		keyType: string(),
		valueType: keyType,
		...normalizeParams(valueType)
	});
	return new ZodRecord({
		type: "record",
		keyType,
		valueType,
		...normalizeParams(params)
	});
}
const ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = [...inst._zod.values];
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	return new ZodEnum({
		type: "enum",
		entries: Array.isArray(values) ? Object.fromEntries(values.map((v$1) => [v$1, v$1])) : values,
		...normalizeParams(params)
	});
}
const ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
	inst.values = new Set(def.values);
	Object.defineProperty(inst, "value", { get() {
		if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return def.values[0];
	} });
});
function literal(value, params) {
	return new ZodLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
const ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output$1) => {
			payload.value = output$1;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
const ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
	return new ZodOptional({
		type: "optional",
		innerType
	});
}
const ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
const ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable({
		type: "nullable",
		innerType
	});
}
const ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
const ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
const ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
const ZodPreprocess = /* @__PURE__ */ $constructor("ZodPreprocess", (inst, def) => {
	ZodPipe.init(inst, def);
	$ZodPreprocess.init(inst, def);
});
const ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly({
		type: "readonly",
		innerType
	});
}
const ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function custom(fn, _params) {
	return _custom(ZodCustom, fn ?? (() => true), _params);
}
function refine(fn, _params = {}) {
	return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return _superRefine(fn, params);
}
const describe = describe$1;
const meta = meta$1;
function preprocess(fn, schema) {
	return new ZodPreprocess({
		type: "pipe",
		in: transform(fn),
		out: schema
	});
}

//#endregion
//#region node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/iso.js
function datetime(params) {
	return _isoDateTime(ZodISODateTime, params);
}

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/types.js
const RELATED_TASK_META_KEY = "io.modelcontextprotocol/related-task";
const JSONRPC_VERSION = "2.0";
/**
* Assert 'object' type schema.
*
* @internal
*/
const AssertObjectSchema = custom((v$1) => v$1 !== null && (typeof v$1 === "object" || typeof v$1 === "function"));
/**
* A progress token, used to associate progress notifications with the original request.
*/
const ProgressTokenSchema = union([string(), number().int()]);
/**
* An opaque token used to represent a cursor for pagination.
*/
const CursorSchema = string();
/**
* Task creation parameters, used to ask that the server create a task to represent a request.
*/
const TaskCreationParamsSchema = looseObject({
	ttl: number().optional(),
	pollInterval: number().optional()
});
const TaskMetadataSchema = object({ ttl: number().optional() });
/**
* Metadata for associating messages with a task.
* Include this in the `_meta` field under the key `io.modelcontextprotocol/related-task`.
*/
const RelatedTaskMetadataSchema = object({ taskId: string() });
const RequestMetaSchema = looseObject({
	progressToken: ProgressTokenSchema.optional(),
	[RELATED_TASK_META_KEY]: RelatedTaskMetadataSchema.optional()
});
/**
* Common params for any request.
*/
const BaseRequestParamsSchema = object({ _meta: RequestMetaSchema.optional() });
/**
* Common params for any task-augmented request.
*/
const TaskAugmentedRequestParamsSchema = BaseRequestParamsSchema.extend({ task: TaskMetadataSchema.optional() });
/**
* Checks if a value is a valid TaskAugmentedRequestParams.
* @param value - The value to check.
*
* @returns True if the value is a valid TaskAugmentedRequestParams, false otherwise.
*/
const isTaskAugmentedRequestParams = (value) => TaskAugmentedRequestParamsSchema.safeParse(value).success;
const RequestSchema = object({
	method: string(),
	params: BaseRequestParamsSchema.loose().optional()
});
const NotificationsParamsSchema = object({ _meta: RequestMetaSchema.optional() });
const NotificationSchema = object({
	method: string(),
	params: NotificationsParamsSchema.loose().optional()
});
const ResultSchema = looseObject({ _meta: RequestMetaSchema.optional() });
/**
* A uniquely identifying ID for a request in JSON-RPC.
*/
const RequestIdSchema = union([string(), number().int()]);
/**
* A request that expects a response.
*/
const JSONRPCRequestSchema = object({
	jsonrpc: literal(JSONRPC_VERSION),
	id: RequestIdSchema,
	...RequestSchema.shape
}).strict();
const isJSONRPCRequest = (value) => JSONRPCRequestSchema.safeParse(value).success;
/**
* A notification which does not expect a response.
*/
const JSONRPCNotificationSchema = object({
	jsonrpc: literal(JSONRPC_VERSION),
	...NotificationSchema.shape
}).strict();
const isJSONRPCNotification = (value) => JSONRPCNotificationSchema.safeParse(value).success;
/**
* A successful (non-error) response to a request.
*/
const JSONRPCResultResponseSchema = object({
	jsonrpc: literal(JSONRPC_VERSION),
	id: RequestIdSchema,
	result: ResultSchema
}).strict();
/**
* Checks if a value is a valid JSONRPCResultResponse.
* @param value - The value to check.
*
* @returns True if the value is a valid JSONRPCResultResponse, false otherwise.
*/
const isJSONRPCResultResponse = (value) => JSONRPCResultResponseSchema.safeParse(value).success;
/**
* Error codes defined by the JSON-RPC specification.
*/
var ErrorCode;
(function(ErrorCode$1) {
	ErrorCode$1[ErrorCode$1["ConnectionClosed"] = -32e3] = "ConnectionClosed";
	ErrorCode$1[ErrorCode$1["RequestTimeout"] = -32001] = "RequestTimeout";
	ErrorCode$1[ErrorCode$1["ParseError"] = -32700] = "ParseError";
	ErrorCode$1[ErrorCode$1["InvalidRequest"] = -32600] = "InvalidRequest";
	ErrorCode$1[ErrorCode$1["MethodNotFound"] = -32601] = "MethodNotFound";
	ErrorCode$1[ErrorCode$1["InvalidParams"] = -32602] = "InvalidParams";
	ErrorCode$1[ErrorCode$1["InternalError"] = -32603] = "InternalError";
	ErrorCode$1[ErrorCode$1["UrlElicitationRequired"] = -32042] = "UrlElicitationRequired";
})(ErrorCode || (ErrorCode = {}));
/**
* A response to a request that indicates an error occurred.
*/
const JSONRPCErrorResponseSchema = object({
	jsonrpc: literal(JSONRPC_VERSION),
	id: RequestIdSchema.optional(),
	error: object({
		code: number().int(),
		message: string(),
		data: unknown().optional()
	})
}).strict();
/**
* Checks if a value is a valid JSONRPCErrorResponse.
* @param value - The value to check.
*
* @returns True if the value is a valid JSONRPCErrorResponse, false otherwise.
*/
const isJSONRPCErrorResponse = (value) => JSONRPCErrorResponseSchema.safeParse(value).success;
const JSONRPCMessageSchema = union([
	JSONRPCRequestSchema,
	JSONRPCNotificationSchema,
	JSONRPCResultResponseSchema,
	JSONRPCErrorResponseSchema
]);
const JSONRPCResponseSchema = union([JSONRPCResultResponseSchema, JSONRPCErrorResponseSchema]);
/**
* A response that indicates success but carries no data.
*/
const EmptyResultSchema = ResultSchema.strict();
const CancelledNotificationParamsSchema = NotificationsParamsSchema.extend({
	requestId: RequestIdSchema.optional(),
	reason: string().optional()
});
/**
* This notification can be sent by either side to indicate that it is cancelling a previously-issued request.
*
* The request SHOULD still be in-flight, but due to communication latency, it is always possible that this notification MAY arrive after the request has already finished.
*
* This notification indicates that the result will be unused, so any associated processing SHOULD cease.
*
* A client MUST NOT attempt to cancel its `initialize` request.
*/
const CancelledNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/cancelled"),
	params: CancelledNotificationParamsSchema
});
/**
* Icon schema for use in tools, prompts, resources, and implementations.
*/
const IconSchema = object({
	src: string(),
	mimeType: string().optional(),
	sizes: array(string()).optional(),
	theme: _enum(["light", "dark"]).optional()
});
/**
* Base schema to add `icons` property.
*
*/
const IconsSchema = object({ icons: array(IconSchema).optional() });
/**
* Base metadata interface for common properties across resources, tools, prompts, and implementations.
*/
const BaseMetadataSchema = object({
	name: string(),
	title: string().optional()
});
/**
* Describes the name and version of an MCP implementation.
*/
const ImplementationSchema = BaseMetadataSchema.extend({
	...BaseMetadataSchema.shape,
	...IconsSchema.shape,
	version: string(),
	websiteUrl: string().optional(),
	description: string().optional()
});
const FormElicitationCapabilitySchema = intersection(object({ applyDefaults: boolean().optional() }), record(string(), unknown()));
const ElicitationCapabilitySchema = preprocess((value) => {
	if (value && typeof value === "object" && !Array.isArray(value)) {
		if (Object.keys(value).length === 0) return { form: {} };
	}
	return value;
}, intersection(object({
	form: FormElicitationCapabilitySchema.optional(),
	url: AssertObjectSchema.optional()
}), record(string(), unknown()).optional()));
/**
* Task capabilities for clients, indicating which request types support task creation.
*/
const ClientTasksCapabilitySchema = looseObject({
	list: AssertObjectSchema.optional(),
	cancel: AssertObjectSchema.optional(),
	requests: looseObject({
		sampling: looseObject({ createMessage: AssertObjectSchema.optional() }).optional(),
		elicitation: looseObject({ create: AssertObjectSchema.optional() }).optional()
	}).optional()
});
/**
* Task capabilities for servers, indicating which request types support task creation.
*/
const ServerTasksCapabilitySchema = looseObject({
	list: AssertObjectSchema.optional(),
	cancel: AssertObjectSchema.optional(),
	requests: looseObject({ tools: looseObject({ call: AssertObjectSchema.optional() }).optional() }).optional()
});
/**
* Capabilities a client may support. Known capabilities are defined here, in this schema, but this is not a closed set: any client can define its own, additional capabilities.
*/
const ClientCapabilitiesSchema = object({
	experimental: record(string(), AssertObjectSchema).optional(),
	sampling: object({
		context: AssertObjectSchema.optional(),
		tools: AssertObjectSchema.optional()
	}).optional(),
	elicitation: ElicitationCapabilitySchema.optional(),
	roots: object({ listChanged: boolean().optional() }).optional(),
	tasks: ClientTasksCapabilitySchema.optional(),
	extensions: record(string(), AssertObjectSchema).optional()
});
const InitializeRequestParamsSchema = BaseRequestParamsSchema.extend({
	protocolVersion: string(),
	capabilities: ClientCapabilitiesSchema,
	clientInfo: ImplementationSchema
});
/**
* This request is sent from the client to the server when it first connects, asking it to begin initialization.
*/
const InitializeRequestSchema = RequestSchema.extend({
	method: literal("initialize"),
	params: InitializeRequestParamsSchema
});
/**
* Capabilities that a server may support. Known capabilities are defined here, in this schema, but this is not a closed set: any server can define its own, additional capabilities.
*/
const ServerCapabilitiesSchema = object({
	experimental: record(string(), AssertObjectSchema).optional(),
	logging: AssertObjectSchema.optional(),
	completions: AssertObjectSchema.optional(),
	prompts: object({ listChanged: boolean().optional() }).optional(),
	resources: object({
		subscribe: boolean().optional(),
		listChanged: boolean().optional()
	}).optional(),
	tools: object({ listChanged: boolean().optional() }).optional(),
	tasks: ServerTasksCapabilitySchema.optional(),
	extensions: record(string(), AssertObjectSchema).optional()
});
/**
* After receiving an initialize request from the client, the server sends this response.
*/
const InitializeResultSchema = ResultSchema.extend({
	protocolVersion: string(),
	capabilities: ServerCapabilitiesSchema,
	serverInfo: ImplementationSchema,
	instructions: string().optional()
});
/**
* This notification is sent from the client to the server after initialization has finished.
*/
const InitializedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/initialized"),
	params: NotificationsParamsSchema.optional()
});
/**
* A ping, issued by either the server or the client, to check that the other party is still alive. The receiver must promptly respond, or else may be disconnected.
*/
const PingRequestSchema = RequestSchema.extend({
	method: literal("ping"),
	params: BaseRequestParamsSchema.optional()
});
const ProgressSchema = object({
	progress: number(),
	total: optional(number()),
	message: optional(string())
});
const ProgressNotificationParamsSchema = object({
	...NotificationsParamsSchema.shape,
	...ProgressSchema.shape,
	progressToken: ProgressTokenSchema
});
/**
* An out-of-band notification used to inform the receiver of a progress update for a long-running request.
*
* @category notifications/progress
*/
const ProgressNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/progress"),
	params: ProgressNotificationParamsSchema
});
const PaginatedRequestParamsSchema = BaseRequestParamsSchema.extend({ cursor: CursorSchema.optional() });
const PaginatedRequestSchema = RequestSchema.extend({ params: PaginatedRequestParamsSchema.optional() });
const PaginatedResultSchema = ResultSchema.extend({ nextCursor: CursorSchema.optional() });
/**
* The status of a task.
* */
const TaskStatusSchema = _enum([
	"working",
	"input_required",
	"completed",
	"failed",
	"cancelled"
]);
/**
* A pollable state object associated with a request.
*/
const TaskSchema = object({
	taskId: string(),
	status: TaskStatusSchema,
	ttl: union([number(), _null()]),
	createdAt: string(),
	lastUpdatedAt: string(),
	pollInterval: optional(number()),
	statusMessage: optional(string())
});
/**
* Result returned when a task is created, containing the task data wrapped in a task field.
*/
const CreateTaskResultSchema = ResultSchema.extend({ task: TaskSchema });
/**
* Parameters for task status notification.
*/
const TaskStatusNotificationParamsSchema = NotificationsParamsSchema.merge(TaskSchema);
/**
* A notification sent when a task's status changes.
*/
const TaskStatusNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/tasks/status"),
	params: TaskStatusNotificationParamsSchema
});
/**
* A request to get the state of a specific task.
*/
const GetTaskRequestSchema = RequestSchema.extend({
	method: literal("tasks/get"),
	params: BaseRequestParamsSchema.extend({ taskId: string() })
});
/**
* The response to a tasks/get request.
*/
const GetTaskResultSchema = ResultSchema.merge(TaskSchema);
/**
* A request to get the result of a specific task.
*/
const GetTaskPayloadRequestSchema = RequestSchema.extend({
	method: literal("tasks/result"),
	params: BaseRequestParamsSchema.extend({ taskId: string() })
});
/**
* The response to a tasks/result request.
* The structure matches the result type of the original request.
* For example, a tools/call task would return the CallToolResult structure.
*
*/
const GetTaskPayloadResultSchema = ResultSchema.loose();
/**
* A request to list tasks.
*/
const ListTasksRequestSchema = PaginatedRequestSchema.extend({ method: literal("tasks/list") });
/**
* The response to a tasks/list request.
*/
const ListTasksResultSchema = PaginatedResultSchema.extend({ tasks: array(TaskSchema) });
/**
* A request to cancel a specific task.
*/
const CancelTaskRequestSchema = RequestSchema.extend({
	method: literal("tasks/cancel"),
	params: BaseRequestParamsSchema.extend({ taskId: string() })
});
/**
* The response to a tasks/cancel request.
*/
const CancelTaskResultSchema = ResultSchema.merge(TaskSchema);
/**
* The contents of a specific resource or sub-resource.
*/
const ResourceContentsSchema = object({
	uri: string(),
	mimeType: optional(string()),
	_meta: record(string(), unknown()).optional()
});
const TextResourceContentsSchema = ResourceContentsSchema.extend({ text: string() });
/**
* A Zod schema for validating Base64 strings that is more performant and
* robust for very large inputs than the default regex-based check. It avoids
* stack overflows by using the native `atob` function for validation.
*/
const Base64Schema = string().refine((val) => {
	try {
		atob(val);
		return true;
	} catch {
		return false;
	}
}, { message: "Invalid Base64 string" });
const BlobResourceContentsSchema = ResourceContentsSchema.extend({ blob: Base64Schema });
/**
* The sender or recipient of messages and data in a conversation.
*/
const RoleSchema = _enum(["user", "assistant"]);
/**
* Optional annotations providing clients additional context about a resource.
*/
const AnnotationsSchema = object({
	audience: array(RoleSchema).optional(),
	priority: number().min(0).max(1).optional(),
	lastModified: datetime({ offset: true }).optional()
});
/**
* A known resource that the server is capable of reading.
*/
const ResourceSchema = object({
	...BaseMetadataSchema.shape,
	...IconsSchema.shape,
	uri: string(),
	description: optional(string()),
	mimeType: optional(string()),
	size: optional(number()),
	annotations: AnnotationsSchema.optional(),
	_meta: optional(looseObject({}))
});
/**
* A template description for resources available on the server.
*/
const ResourceTemplateSchema = object({
	...BaseMetadataSchema.shape,
	...IconsSchema.shape,
	uriTemplate: string(),
	description: optional(string()),
	mimeType: optional(string()),
	annotations: AnnotationsSchema.optional(),
	_meta: optional(looseObject({}))
});
/**
* Sent from the client to request a list of resources the server has.
*/
const ListResourcesRequestSchema = PaginatedRequestSchema.extend({ method: literal("resources/list") });
/**
* The server's response to a resources/list request from the client.
*/
const ListResourcesResultSchema = PaginatedResultSchema.extend({ resources: array(ResourceSchema) });
/**
* Sent from the client to request a list of resource templates the server has.
*/
const ListResourceTemplatesRequestSchema = PaginatedRequestSchema.extend({ method: literal("resources/templates/list") });
/**
* The server's response to a resources/templates/list request from the client.
*/
const ListResourceTemplatesResultSchema = PaginatedResultSchema.extend({ resourceTemplates: array(ResourceTemplateSchema) });
const ResourceRequestParamsSchema = BaseRequestParamsSchema.extend({ uri: string() });
/**
* Parameters for a `resources/read` request.
*/
const ReadResourceRequestParamsSchema = ResourceRequestParamsSchema;
/**
* Sent from the client to the server, to read a specific resource URI.
*/
const ReadResourceRequestSchema = RequestSchema.extend({
	method: literal("resources/read"),
	params: ReadResourceRequestParamsSchema
});
/**
* The server's response to a resources/read request from the client.
*/
const ReadResourceResultSchema = ResultSchema.extend({ contents: array(union([TextResourceContentsSchema, BlobResourceContentsSchema])) });
/**
* An optional notification from the server to the client, informing it that the list of resources it can read from has changed. This may be issued by servers without any previous subscription from the client.
*/
const ResourceListChangedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/resources/list_changed"),
	params: NotificationsParamsSchema.optional()
});
const SubscribeRequestParamsSchema = ResourceRequestParamsSchema;
/**
* Sent from the client to request resources/updated notifications from the server whenever a particular resource changes.
*/
const SubscribeRequestSchema = RequestSchema.extend({
	method: literal("resources/subscribe"),
	params: SubscribeRequestParamsSchema
});
const UnsubscribeRequestParamsSchema = ResourceRequestParamsSchema;
/**
* Sent from the client to request cancellation of resources/updated notifications from the server. This should follow a previous resources/subscribe request.
*/
const UnsubscribeRequestSchema = RequestSchema.extend({
	method: literal("resources/unsubscribe"),
	params: UnsubscribeRequestParamsSchema
});
/**
* Parameters for a `notifications/resources/updated` notification.
*/
const ResourceUpdatedNotificationParamsSchema = NotificationsParamsSchema.extend({ uri: string() });
/**
* A notification from the server to the client, informing it that a resource has changed and may need to be read again. This should only be sent if the client previously sent a resources/subscribe request.
*/
const ResourceUpdatedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/resources/updated"),
	params: ResourceUpdatedNotificationParamsSchema
});
/**
* Describes an argument that a prompt can accept.
*/
const PromptArgumentSchema = object({
	name: string(),
	description: optional(string()),
	required: optional(boolean())
});
/**
* A prompt or prompt template that the server offers.
*/
const PromptSchema = object({
	...BaseMetadataSchema.shape,
	...IconsSchema.shape,
	description: optional(string()),
	arguments: optional(array(PromptArgumentSchema)),
	_meta: optional(looseObject({}))
});
/**
* Sent from the client to request a list of prompts and prompt templates the server has.
*/
const ListPromptsRequestSchema = PaginatedRequestSchema.extend({ method: literal("prompts/list") });
/**
* The server's response to a prompts/list request from the client.
*/
const ListPromptsResultSchema = PaginatedResultSchema.extend({ prompts: array(PromptSchema) });
/**
* Parameters for a `prompts/get` request.
*/
const GetPromptRequestParamsSchema = BaseRequestParamsSchema.extend({
	name: string(),
	arguments: record(string(), string()).optional()
});
/**
* Used by the client to get a prompt provided by the server.
*/
const GetPromptRequestSchema = RequestSchema.extend({
	method: literal("prompts/get"),
	params: GetPromptRequestParamsSchema
});
/**
* Text provided to or from an LLM.
*/
const TextContentSchema = object({
	type: literal("text"),
	text: string(),
	annotations: AnnotationsSchema.optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* An image provided to or from an LLM.
*/
const ImageContentSchema = object({
	type: literal("image"),
	data: Base64Schema,
	mimeType: string(),
	annotations: AnnotationsSchema.optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* An Audio provided to or from an LLM.
*/
const AudioContentSchema = object({
	type: literal("audio"),
	data: Base64Schema,
	mimeType: string(),
	annotations: AnnotationsSchema.optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* A tool call request from an assistant (LLM).
* Represents the assistant's request to use a tool.
*/
const ToolUseContentSchema = object({
	type: literal("tool_use"),
	name: string(),
	id: string(),
	input: record(string(), unknown()),
	_meta: record(string(), unknown()).optional()
});
/**
* The contents of a resource, embedded into a prompt or tool call result.
*/
const EmbeddedResourceSchema = object({
	type: literal("resource"),
	resource: union([TextResourceContentsSchema, BlobResourceContentsSchema]),
	annotations: AnnotationsSchema.optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* A resource that the server is capable of reading, included in a prompt or tool call result.
*
* Note: resource links returned by tools are not guaranteed to appear in the results of `resources/list` requests.
*/
const ResourceLinkSchema = ResourceSchema.extend({ type: literal("resource_link") });
/**
* A content block that can be used in prompts and tool results.
*/
const ContentBlockSchema = union([
	TextContentSchema,
	ImageContentSchema,
	AudioContentSchema,
	ResourceLinkSchema,
	EmbeddedResourceSchema
]);
/**
* Describes a message returned as part of a prompt.
*/
const PromptMessageSchema = object({
	role: RoleSchema,
	content: ContentBlockSchema
});
/**
* The server's response to a prompts/get request from the client.
*/
const GetPromptResultSchema = ResultSchema.extend({
	description: string().optional(),
	messages: array(PromptMessageSchema)
});
/**
* An optional notification from the server to the client, informing it that the list of prompts it offers has changed. This may be issued by servers without any previous subscription from the client.
*/
const PromptListChangedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/prompts/list_changed"),
	params: NotificationsParamsSchema.optional()
});
/**
* Additional properties describing a Tool to clients.
*
* NOTE: all properties in ToolAnnotations are **hints**.
* They are not guaranteed to provide a faithful description of
* tool behavior (including descriptive properties like `title`).
*
* Clients should never make tool use decisions based on ToolAnnotations
* received from untrusted servers.
*/
const ToolAnnotationsSchema = object({
	title: string().optional(),
	readOnlyHint: boolean().optional(),
	destructiveHint: boolean().optional(),
	idempotentHint: boolean().optional(),
	openWorldHint: boolean().optional()
});
/**
* Execution-related properties for a tool.
*/
const ToolExecutionSchema = object({ taskSupport: _enum([
	"required",
	"optional",
	"forbidden"
]).optional() });
/**
* Definition for a tool the client can call.
*/
const ToolSchema = object({
	...BaseMetadataSchema.shape,
	...IconsSchema.shape,
	description: string().optional(),
	inputSchema: object({
		type: literal("object"),
		properties: record(string(), AssertObjectSchema).optional(),
		required: array(string()).optional()
	}).catchall(unknown()),
	outputSchema: object({
		type: literal("object"),
		properties: record(string(), AssertObjectSchema).optional(),
		required: array(string()).optional()
	}).catchall(unknown()).optional(),
	annotations: ToolAnnotationsSchema.optional(),
	execution: ToolExecutionSchema.optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* Sent from the client to request a list of tools the server has.
*/
const ListToolsRequestSchema = PaginatedRequestSchema.extend({ method: literal("tools/list") });
/**
* The server's response to a tools/list request from the client.
*/
const ListToolsResultSchema = PaginatedResultSchema.extend({ tools: array(ToolSchema) });
/**
* The server's response to a tool call.
*/
const CallToolResultSchema = ResultSchema.extend({
	content: array(ContentBlockSchema).default([]),
	structuredContent: record(string(), unknown()).optional(),
	isError: boolean().optional()
});
/**
* CallToolResultSchema extended with backwards compatibility to protocol version 2024-10-07.
*/
const CompatibilityCallToolResultSchema = CallToolResultSchema.or(ResultSchema.extend({ toolResult: unknown() }));
/**
* Parameters for a `tools/call` request.
*/
const CallToolRequestParamsSchema = TaskAugmentedRequestParamsSchema.extend({
	name: string(),
	arguments: record(string(), unknown()).optional()
});
/**
* Used by the client to invoke a tool provided by the server.
*/
const CallToolRequestSchema = RequestSchema.extend({
	method: literal("tools/call"),
	params: CallToolRequestParamsSchema
});
/**
* An optional notification from the server to the client, informing it that the list of tools it offers has changed. This may be issued by servers without any previous subscription from the client.
*/
const ToolListChangedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/tools/list_changed"),
	params: NotificationsParamsSchema.optional()
});
/**
* Base schema for list changed subscription options (without callback).
* Used internally for Zod validation of autoRefresh and debounceMs.
*/
const ListChangedOptionsBaseSchema = object({
	autoRefresh: boolean().default(true),
	debounceMs: number().int().nonnegative().default(300)
});
/**
* The severity of a log message.
*/
const LoggingLevelSchema = _enum([
	"debug",
	"info",
	"notice",
	"warning",
	"error",
	"critical",
	"alert",
	"emergency"
]);
/**
* Parameters for a `logging/setLevel` request.
*/
const SetLevelRequestParamsSchema = BaseRequestParamsSchema.extend({ level: LoggingLevelSchema });
/**
* A request from the client to the server, to enable or adjust logging.
*/
const SetLevelRequestSchema = RequestSchema.extend({
	method: literal("logging/setLevel"),
	params: SetLevelRequestParamsSchema
});
/**
* Parameters for a `notifications/message` notification.
*/
const LoggingMessageNotificationParamsSchema = NotificationsParamsSchema.extend({
	level: LoggingLevelSchema,
	logger: string().optional(),
	data: unknown()
});
/**
* Notification of a log message passed from server to client. If no logging/setLevel request has been sent from the client, the server MAY decide which messages to send automatically.
*/
const LoggingMessageNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/message"),
	params: LoggingMessageNotificationParamsSchema
});
/**
* Hints to use for model selection.
*/
const ModelHintSchema = object({ name: string().optional() });
/**
* The server's preferences for model selection, requested of the client during sampling.
*/
const ModelPreferencesSchema = object({
	hints: array(ModelHintSchema).optional(),
	costPriority: number().min(0).max(1).optional(),
	speedPriority: number().min(0).max(1).optional(),
	intelligencePriority: number().min(0).max(1).optional()
});
/**
* Controls tool usage behavior in sampling requests.
*/
const ToolChoiceSchema = object({ mode: _enum([
	"auto",
	"required",
	"none"
]).optional() });
/**
* The result of a tool execution, provided by the user (server).
* Represents the outcome of invoking a tool requested via ToolUseContent.
*/
const ToolResultContentSchema = object({
	type: literal("tool_result"),
	toolUseId: string().describe("The unique identifier for the corresponding tool call."),
	content: array(ContentBlockSchema).default([]),
	structuredContent: object({}).loose().optional(),
	isError: boolean().optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* Basic content types for sampling responses (without tool use).
* Used for backwards-compatible CreateMessageResult when tools are not used.
*/
const SamplingContentSchema = discriminatedUnion("type", [
	TextContentSchema,
	ImageContentSchema,
	AudioContentSchema
]);
/**
* Content block types allowed in sampling messages.
* This includes text, image, audio, tool use requests, and tool results.
*/
const SamplingMessageContentBlockSchema = discriminatedUnion("type", [
	TextContentSchema,
	ImageContentSchema,
	AudioContentSchema,
	ToolUseContentSchema,
	ToolResultContentSchema
]);
/**
* Describes a message issued to or received from an LLM API.
*/
const SamplingMessageSchema = object({
	role: RoleSchema,
	content: union([SamplingMessageContentBlockSchema, array(SamplingMessageContentBlockSchema)]),
	_meta: record(string(), unknown()).optional()
});
/**
* Parameters for a `sampling/createMessage` request.
*/
const CreateMessageRequestParamsSchema = TaskAugmentedRequestParamsSchema.extend({
	messages: array(SamplingMessageSchema),
	modelPreferences: ModelPreferencesSchema.optional(),
	systemPrompt: string().optional(),
	includeContext: _enum([
		"none",
		"thisServer",
		"allServers"
	]).optional(),
	temperature: number().optional(),
	maxTokens: number().int(),
	stopSequences: array(string()).optional(),
	metadata: AssertObjectSchema.optional(),
	tools: array(ToolSchema).optional(),
	toolChoice: ToolChoiceSchema.optional()
});
/**
* A request from the server to sample an LLM via the client. The client has full discretion over which model to select. The client should also inform the user before beginning sampling, to allow them to inspect the request (human in the loop) and decide whether to approve it.
*/
const CreateMessageRequestSchema = RequestSchema.extend({
	method: literal("sampling/createMessage"),
	params: CreateMessageRequestParamsSchema
});
/**
* The client's response to a sampling/create_message request from the server.
* This is the backwards-compatible version that returns single content (no arrays).
* Used when the request does not include tools.
*/
const CreateMessageResultSchema = ResultSchema.extend({
	model: string(),
	stopReason: optional(_enum([
		"endTurn",
		"stopSequence",
		"maxTokens"
	]).or(string())),
	role: RoleSchema,
	content: SamplingContentSchema
});
/**
* The client's response to a sampling/create_message request when tools were provided.
* This version supports array content for tool use flows.
*/
const CreateMessageResultWithToolsSchema = ResultSchema.extend({
	model: string(),
	stopReason: optional(_enum([
		"endTurn",
		"stopSequence",
		"maxTokens",
		"toolUse"
	]).or(string())),
	role: RoleSchema,
	content: union([SamplingMessageContentBlockSchema, array(SamplingMessageContentBlockSchema)])
});
/**
* Primitive schema definition for boolean fields.
*/
const BooleanSchemaSchema = object({
	type: literal("boolean"),
	title: string().optional(),
	description: string().optional(),
	default: boolean().optional()
});
/**
* Primitive schema definition for string fields.
*/
const StringSchemaSchema = object({
	type: literal("string"),
	title: string().optional(),
	description: string().optional(),
	minLength: number().optional(),
	maxLength: number().optional(),
	format: _enum([
		"email",
		"uri",
		"date",
		"date-time"
	]).optional(),
	default: string().optional()
});
/**
* Primitive schema definition for number fields.
*/
const NumberSchemaSchema = object({
	type: _enum(["number", "integer"]),
	title: string().optional(),
	description: string().optional(),
	minimum: number().optional(),
	maximum: number().optional(),
	default: number().optional()
});
/**
* Schema for single-selection enumeration without display titles for options.
*/
const UntitledSingleSelectEnumSchemaSchema = object({
	type: literal("string"),
	title: string().optional(),
	description: string().optional(),
	enum: array(string()),
	default: string().optional()
});
/**
* Schema for single-selection enumeration with display titles for each option.
*/
const TitledSingleSelectEnumSchemaSchema = object({
	type: literal("string"),
	title: string().optional(),
	description: string().optional(),
	oneOf: array(object({
		const: string(),
		title: string()
	})),
	default: string().optional()
});
/**
* Use TitledSingleSelectEnumSchema instead.
* This interface will be removed in a future version.
*/
const LegacyTitledEnumSchemaSchema = object({
	type: literal("string"),
	title: string().optional(),
	description: string().optional(),
	enum: array(string()),
	enumNames: array(string()).optional(),
	default: string().optional()
});
const SingleSelectEnumSchemaSchema = union([UntitledSingleSelectEnumSchemaSchema, TitledSingleSelectEnumSchemaSchema]);
/**
* Schema for multiple-selection enumeration without display titles for options.
*/
const UntitledMultiSelectEnumSchemaSchema = object({
	type: literal("array"),
	title: string().optional(),
	description: string().optional(),
	minItems: number().optional(),
	maxItems: number().optional(),
	items: object({
		type: literal("string"),
		enum: array(string())
	}),
	default: array(string()).optional()
});
/**
* Schema for multiple-selection enumeration with display titles for each option.
*/
const TitledMultiSelectEnumSchemaSchema = object({
	type: literal("array"),
	title: string().optional(),
	description: string().optional(),
	minItems: number().optional(),
	maxItems: number().optional(),
	items: object({ anyOf: array(object({
		const: string(),
		title: string()
	})) }),
	default: array(string()).optional()
});
/**
* Combined schema for multiple-selection enumeration
*/
const MultiSelectEnumSchemaSchema = union([UntitledMultiSelectEnumSchemaSchema, TitledMultiSelectEnumSchemaSchema]);
/**
* Primitive schema definition for enum fields.
*/
const EnumSchemaSchema = union([
	LegacyTitledEnumSchemaSchema,
	SingleSelectEnumSchemaSchema,
	MultiSelectEnumSchemaSchema
]);
/**
* Union of all primitive schema definitions.
*/
const PrimitiveSchemaDefinitionSchema = union([
	EnumSchemaSchema,
	BooleanSchemaSchema,
	StringSchemaSchema,
	NumberSchemaSchema
]);
/**
* Parameters for an `elicitation/create` request for form-based elicitation.
*/
const ElicitRequestFormParamsSchema = TaskAugmentedRequestParamsSchema.extend({
	mode: literal("form").optional(),
	message: string(),
	requestedSchema: object({
		type: literal("object"),
		properties: record(string(), PrimitiveSchemaDefinitionSchema),
		required: array(string()).optional()
	})
});
/**
* Parameters for an `elicitation/create` request for URL-based elicitation.
*/
const ElicitRequestURLParamsSchema = TaskAugmentedRequestParamsSchema.extend({
	mode: literal("url"),
	message: string(),
	elicitationId: string(),
	url: string().url()
});
/**
* The parameters for a request to elicit additional information from the user via the client.
*/
const ElicitRequestParamsSchema = union([ElicitRequestFormParamsSchema, ElicitRequestURLParamsSchema]);
/**
* A request from the server to elicit user input via the client.
* The client should present the message and form fields to the user (form mode)
* or navigate to a URL (URL mode).
*/
const ElicitRequestSchema = RequestSchema.extend({
	method: literal("elicitation/create"),
	params: ElicitRequestParamsSchema
});
/**
* Parameters for a `notifications/elicitation/complete` notification.
*
* @category notifications/elicitation/complete
*/
const ElicitationCompleteNotificationParamsSchema = NotificationsParamsSchema.extend({ elicitationId: string() });
/**
* A notification from the server to the client, informing it of a completion of an out-of-band elicitation request.
*
* @category notifications/elicitation/complete
*/
const ElicitationCompleteNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/elicitation/complete"),
	params: ElicitationCompleteNotificationParamsSchema
});
/**
* The client's response to an elicitation/create request from the server.
*/
const ElicitResultSchema = ResultSchema.extend({
	action: _enum([
		"accept",
		"decline",
		"cancel"
	]),
	content: preprocess((val) => val === null ? void 0 : val, record(string(), union([
		string(),
		number(),
		boolean(),
		array(string())
	])).optional())
});
/**
* A reference to a resource or resource template definition.
*/
const ResourceTemplateReferenceSchema = object({
	type: literal("ref/resource"),
	uri: string()
});
/**
* Identifies a prompt.
*/
const PromptReferenceSchema = object({
	type: literal("ref/prompt"),
	name: string()
});
/**
* Parameters for a `completion/complete` request.
*/
const CompleteRequestParamsSchema = BaseRequestParamsSchema.extend({
	ref: union([PromptReferenceSchema, ResourceTemplateReferenceSchema]),
	argument: object({
		name: string(),
		value: string()
	}),
	context: object({ arguments: record(string(), string()).optional() }).optional()
});
/**
* A request from the client to the server, to ask for completion options.
*/
const CompleteRequestSchema = RequestSchema.extend({
	method: literal("completion/complete"),
	params: CompleteRequestParamsSchema
});
/**
* The server's response to a completion/complete request
*/
const CompleteResultSchema = ResultSchema.extend({ completion: looseObject({
	values: array(string()).max(100),
	total: optional(number().int()),
	hasMore: optional(boolean())
}) });
/**
* Represents a root directory or file that the server can operate on.
*/
const RootSchema = object({
	uri: string().startsWith("file://"),
	name: string().optional(),
	_meta: record(string(), unknown()).optional()
});
/**
* Sent from the server to request a list of root URIs from the client.
*/
const ListRootsRequestSchema = RequestSchema.extend({
	method: literal("roots/list"),
	params: BaseRequestParamsSchema.optional()
});
/**
* The client's response to a roots/list request from the server.
*/
const ListRootsResultSchema = ResultSchema.extend({ roots: array(RootSchema) });
/**
* A notification from the client to the server, informing it that the list of roots has changed.
*/
const RootsListChangedNotificationSchema = NotificationSchema.extend({
	method: literal("notifications/roots/list_changed"),
	params: NotificationsParamsSchema.optional()
});
const ClientRequestSchema = union([
	PingRequestSchema,
	InitializeRequestSchema,
	CompleteRequestSchema,
	SetLevelRequestSchema,
	GetPromptRequestSchema,
	ListPromptsRequestSchema,
	ListResourcesRequestSchema,
	ListResourceTemplatesRequestSchema,
	ReadResourceRequestSchema,
	SubscribeRequestSchema,
	UnsubscribeRequestSchema,
	CallToolRequestSchema,
	ListToolsRequestSchema,
	GetTaskRequestSchema,
	GetTaskPayloadRequestSchema,
	ListTasksRequestSchema,
	CancelTaskRequestSchema
]);
const ClientNotificationSchema = union([
	CancelledNotificationSchema,
	ProgressNotificationSchema,
	InitializedNotificationSchema,
	RootsListChangedNotificationSchema,
	TaskStatusNotificationSchema
]);
const ClientResultSchema = union([
	EmptyResultSchema,
	CreateMessageResultSchema,
	CreateMessageResultWithToolsSchema,
	ElicitResultSchema,
	ListRootsResultSchema,
	GetTaskResultSchema,
	ListTasksResultSchema,
	CreateTaskResultSchema
]);
const ServerRequestSchema = union([
	PingRequestSchema,
	CreateMessageRequestSchema,
	ElicitRequestSchema,
	ListRootsRequestSchema,
	GetTaskRequestSchema,
	GetTaskPayloadRequestSchema,
	ListTasksRequestSchema,
	CancelTaskRequestSchema
]);
const ServerNotificationSchema = union([
	CancelledNotificationSchema,
	ProgressNotificationSchema,
	LoggingMessageNotificationSchema,
	ResourceUpdatedNotificationSchema,
	ResourceListChangedNotificationSchema,
	ToolListChangedNotificationSchema,
	PromptListChangedNotificationSchema,
	TaskStatusNotificationSchema,
	ElicitationCompleteNotificationSchema
]);
const ServerResultSchema = union([
	EmptyResultSchema,
	InitializeResultSchema,
	CompleteResultSchema,
	GetPromptResultSchema,
	ListPromptsResultSchema,
	ListResourcesResultSchema,
	ListResourceTemplatesResultSchema,
	ReadResourceResultSchema,
	CallToolResultSchema,
	ListToolsResultSchema,
	GetTaskResultSchema,
	ListTasksResultSchema,
	CreateTaskResultSchema
]);
var McpError = class McpError extends Error {
	constructor(code, message, data) {
		super(`MCP error ${code}: ${message}`);
		this.code = code;
		this.data = data;
		this.name = "McpError";
	}
	/**
	* Factory method to create the appropriate error type based on the error code and data
	*/
	static fromError(code, message, data) {
		if (code === ErrorCode.UrlElicitationRequired && data) {
			const errorData = data;
			if (errorData.elicitations) return new UrlElicitationRequiredError(errorData.elicitations, message);
		}
		return new McpError(code, message, data);
	}
};
/**
* Specialized error type when a tool requires a URL mode elicitation.
* This makes it nicer for the client to handle since there is specific data to work with instead of just a code to check against.
*/
var UrlElicitationRequiredError = class extends McpError {
	constructor(elicitations, message = `URL elicitation${elicitations.length > 1 ? "s" : ""} required`) {
		super(ErrorCode.UrlElicitationRequired, message, { elicitations });
	}
	get elicitations() {
		return this.data?.elicitations ?? [];
	}
};

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/server/zod-compat.js
function isZ4Schema(s$1) {
	return !!s$1._zod;
}
function safeParse(schema, data) {
	if (isZ4Schema(schema)) return safeParse$2(schema, data);
	return schema.safeParse(data);
}
function getObjectShape(schema) {
	if (!schema) return void 0;
	let rawShape$1;
	if (isZ4Schema(schema)) rawShape$1 = schema._zod?.def?.shape;
	else rawShape$1 = schema.shape;
	if (!rawShape$1) return void 0;
	if (typeof rawShape$1 === "function") try {
		return rawShape$1();
	} catch {
		return;
	}
	return rawShape$1;
}
/**
* Gets the literal value from a schema, if it's a literal schema.
* Works with both Zod v3 and v4.
* Returns undefined if the schema is not a literal or the value cannot be determined.
*/
function getLiteralValue(schema) {
	if (isZ4Schema(schema)) {
		const def$1 = schema._zod?.def;
		if (def$1) {
			if (def$1.value !== void 0) return def$1.value;
			if (Array.isArray(def$1.values) && def$1.values.length > 0) return def$1.values[0];
		}
	}
	const def = schema._def;
	if (def) {
		if (def.value !== void 0) return def.value;
		if (Array.isArray(def.values) && def.values.length > 0) return def.values[0];
	}
	const directValue = schema.value;
	if (directValue !== void 0) return directValue;
}

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/experimental/tasks/interfaces.js
/**
* Experimental task interfaces for MCP SDK.
* WARNING: These APIs are experimental and may change without notice.
*/
/**
* Checks if a task status represents a terminal state.
* Terminal states are those where the task has finished and will not change.
*
* @param status - The task status to check
* @returns True if the status is terminal (completed, failed, or cancelled)
* @experimental
*/
function isTerminal(status) {
	return status === "completed" || status === "failed" || status === "cancelled";
}

//#endregion
//#region node_modules/.pnpm/zod-to-json-schema@3.25.2_zod@4.6.7/node_modules/zod-to-json-schema/dist/esm/Options.js
const ignoreOverride = Symbol("Let zodToJsonSchema decide on which parser to use");

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/server/zod-json-schema-compat.js
function getMethodLiteral(schema) {
	const methodSchema = getObjectShape(schema)?.method;
	if (!methodSchema) throw new Error("Schema is missing a method literal");
	const value = getLiteralValue(methodSchema);
	if (typeof value !== "string") throw new Error("Schema method literal must be a string");
	return value;
}
function parseWithCompat(schema, data) {
	const result = safeParse(schema, data);
	if (!result.success) throw result.error;
	return result.data;
}

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/shared/protocol.js
/**
* The default request timeout, in miliseconds.
*/
const DEFAULT_REQUEST_TIMEOUT_MSEC = 6e4;
/**
* Implements MCP protocol framing on top of a pluggable transport, including
* features like request/response linking, notifications, and progress.
*/
var Protocol = class {
	constructor(_options) {
		this._options = _options;
		this._requestMessageId = 0;
		this._requestHandlers = /* @__PURE__ */ new Map();
		this._requestHandlerAbortControllers = /* @__PURE__ */ new Map();
		this._notificationHandlers = /* @__PURE__ */ new Map();
		this._responseHandlers = /* @__PURE__ */ new Map();
		this._progressHandlers = /* @__PURE__ */ new Map();
		this._timeoutInfo = /* @__PURE__ */ new Map();
		this._pendingDebouncedNotifications = /* @__PURE__ */ new Set();
		this._taskProgressTokens = /* @__PURE__ */ new Map();
		this._requestResolvers = /* @__PURE__ */ new Map();
		this.setNotificationHandler(CancelledNotificationSchema, (notification) => {
			this._oncancel(notification);
		});
		this.setNotificationHandler(ProgressNotificationSchema, (notification) => {
			this._onprogress(notification);
		});
		this.setRequestHandler(PingRequestSchema, (_request) => ({}));
		this._taskStore = _options?.taskStore;
		this._taskMessageQueue = _options?.taskMessageQueue;
		if (this._taskStore) {
			this.setRequestHandler(GetTaskRequestSchema, async (request, extra) => {
				const task = await this._taskStore.getTask(request.params.taskId, extra.sessionId);
				if (!task) throw new McpError(ErrorCode.InvalidParams, "Failed to retrieve task: Task not found");
				return { ...task };
			});
			this.setRequestHandler(GetTaskPayloadRequestSchema, async (request, extra) => {
				const handleTaskResult = async () => {
					const taskId = request.params.taskId;
					if (!await this._taskStore.getTask(taskId, extra.sessionId)) throw new McpError(ErrorCode.InvalidParams, `Task not found: ${taskId}`);
					if (this._taskMessageQueue) {
						let queuedMessage;
						while (queuedMessage = await this._taskMessageQueue.dequeue(taskId, extra.sessionId)) {
							if (queuedMessage.type === "response" || queuedMessage.type === "error") {
								const message = queuedMessage.message;
								const requestId = message.id;
								const resolver = this._requestResolvers.get(requestId);
								if (resolver) {
									this._requestResolvers.delete(requestId);
									if (queuedMessage.type === "response") resolver(message);
									else {
										const errorMessage = message;
										resolver(new McpError(errorMessage.error.code, errorMessage.error.message, errorMessage.error.data));
									}
								} else {
									const messageType = queuedMessage.type === "response" ? "Response" : "Error";
									this._onerror(/* @__PURE__ */ new Error(`${messageType} handler missing for request ${requestId}`));
								}
								continue;
							}
							await this._transport?.send(queuedMessage.message, { relatedRequestId: extra.requestId });
						}
					}
					const task = await this._taskStore.getTask(taskId, extra.sessionId);
					if (!task) throw new McpError(ErrorCode.InvalidParams, `Task not found: ${taskId}`);
					if (!isTerminal(task.status)) {
						await this._waitForTaskUpdate(taskId, extra.signal, extra.sessionId);
						return await handleTaskResult();
					}
					if (isTerminal(task.status)) {
						const result = await this._taskStore.getTaskResult(taskId, extra.sessionId);
						this._clearTaskQueue(taskId, extra.sessionId);
						return {
							...result,
							_meta: {
								...result._meta,
								[RELATED_TASK_META_KEY]: { taskId }
							}
						};
					}
					return await handleTaskResult();
				};
				return await handleTaskResult();
			});
			this.setRequestHandler(ListTasksRequestSchema, async (request, extra) => {
				try {
					const { tasks, nextCursor } = await this._taskStore.listTasks(request.params?.cursor, extra.sessionId);
					return {
						tasks,
						nextCursor,
						_meta: {}
					};
				} catch (error$1) {
					throw new McpError(ErrorCode.InvalidParams, `Failed to list tasks: ${error$1 instanceof Error ? error$1.message : String(error$1)}`);
				}
			});
			this.setRequestHandler(CancelTaskRequestSchema, async (request, extra) => {
				try {
					const task = await this._taskStore.getTask(request.params.taskId, extra.sessionId);
					if (!task) throw new McpError(ErrorCode.InvalidParams, `Task not found: ${request.params.taskId}`);
					if (isTerminal(task.status)) throw new McpError(ErrorCode.InvalidParams, `Cannot cancel task in terminal status: ${task.status}`);
					await this._taskStore.updateTaskStatus(request.params.taskId, "cancelled", "Client cancelled task execution.", extra.sessionId);
					this._clearTaskQueue(request.params.taskId, extra.sessionId);
					const cancelledTask = await this._taskStore.getTask(request.params.taskId, extra.sessionId);
					if (!cancelledTask) throw new McpError(ErrorCode.InvalidParams, `Task not found after cancellation: ${request.params.taskId}`);
					return {
						_meta: {},
						...cancelledTask
					};
				} catch (error$1) {
					if (error$1 instanceof McpError) throw error$1;
					throw new McpError(ErrorCode.InvalidRequest, `Failed to cancel task: ${error$1 instanceof Error ? error$1.message : String(error$1)}`);
				}
			});
		}
	}
	async _oncancel(notification) {
		if (!notification.params.requestId) return;
		this._requestHandlerAbortControllers.get(notification.params.requestId)?.abort(notification.params.reason);
	}
	_setupTimeout(messageId, timeout, maxTotalTimeout, onTimeout, resetTimeoutOnProgress = false) {
		this._timeoutInfo.set(messageId, {
			timeoutId: setTimeout(onTimeout, timeout),
			startTime: Date.now(),
			timeout,
			maxTotalTimeout,
			resetTimeoutOnProgress,
			onTimeout
		});
	}
	_resetTimeout(messageId) {
		const info = this._timeoutInfo.get(messageId);
		if (!info) return false;
		const totalElapsed = Date.now() - info.startTime;
		if (info.maxTotalTimeout && totalElapsed >= info.maxTotalTimeout) {
			this._timeoutInfo.delete(messageId);
			throw McpError.fromError(ErrorCode.RequestTimeout, "Maximum total timeout exceeded", {
				maxTotalTimeout: info.maxTotalTimeout,
				totalElapsed
			});
		}
		clearTimeout(info.timeoutId);
		info.timeoutId = setTimeout(info.onTimeout, info.timeout);
		return true;
	}
	_cleanupTimeout(messageId) {
		const info = this._timeoutInfo.get(messageId);
		if (info) {
			clearTimeout(info.timeoutId);
			this._timeoutInfo.delete(messageId);
		}
	}
	/**
	* Attaches to the given transport, starts it, and starts listening for messages.
	*
	* The Protocol object assumes ownership of the Transport, replacing any callbacks that have already been set, and expects that it is the only user of the Transport instance going forward.
	*/
	async connect(transport) {
		if (this._transport) throw new Error("Already connected to a transport. Call close() before connecting to a new transport, or use a separate Protocol instance per connection.");
		this._transport = transport;
		const _onclose = this.transport?.onclose;
		this._transport.onclose = () => {
			_onclose?.();
			this._onclose();
		};
		const _onerror = this.transport?.onerror;
		this._transport.onerror = (error$1) => {
			_onerror?.(error$1);
			this._onerror(error$1);
		};
		const _onmessage = this._transport?.onmessage;
		this._transport.onmessage = (message, extra) => {
			_onmessage?.(message, extra);
			if (isJSONRPCResultResponse(message) || isJSONRPCErrorResponse(message)) this._onresponse(message);
			else if (isJSONRPCRequest(message)) this._onrequest(message, extra);
			else if (isJSONRPCNotification(message)) this._onnotification(message);
			else this._onerror(/* @__PURE__ */ new Error(`Unknown message type: ${JSON.stringify(message)}`));
		};
		await this._transport.start();
	}
	_onclose() {
		const responseHandlers = this._responseHandlers;
		this._responseHandlers = /* @__PURE__ */ new Map();
		this._progressHandlers.clear();
		this._taskProgressTokens.clear();
		this._pendingDebouncedNotifications.clear();
		for (const info of this._timeoutInfo.values()) clearTimeout(info.timeoutId);
		this._timeoutInfo.clear();
		for (const controller of this._requestHandlerAbortControllers.values()) controller.abort();
		this._requestHandlerAbortControllers.clear();
		const error$1 = McpError.fromError(ErrorCode.ConnectionClosed, "Connection closed");
		this._transport = void 0;
		this.onclose?.();
		for (const handler of responseHandlers.values()) handler(error$1);
	}
	_onerror(error$1) {
		this.onerror?.(error$1);
	}
	_onnotification(notification) {
		const handler = this._notificationHandlers.get(notification.method) ?? this.fallbackNotificationHandler;
		if (handler === void 0) return;
		Promise.resolve().then(() => handler(notification)).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Uncaught error in notification handler: ${error$1}`)));
	}
	_onrequest(request, extra) {
		const handler = this._requestHandlers.get(request.method) ?? this.fallbackRequestHandler;
		const capturedTransport = this._transport;
		const relatedTaskId = request.params?._meta?.[RELATED_TASK_META_KEY]?.taskId;
		const sessionId = capturedTransport?.sessionId;
		const store = this._taskStore;
		let relatedTaskFound = true;
		let relatedTaskLookup;
		if (relatedTaskId && store && this._taskMessageQueue && sessionId !== void 0) {
			relatedTaskFound = false;
			relatedTaskLookup = (async () => {
				if (!await store.getTask(relatedTaskId, sessionId)) throw new McpError(ErrorCode.InvalidParams, `Task not found: ${relatedTaskId}`);
				relatedTaskFound = true;
			})();
		}
		if (handler === void 0) {
			const errorResponse = {
				jsonrpc: "2.0",
				id: request.id,
				error: {
					code: ErrorCode.MethodNotFound,
					message: "Method not found"
				}
			};
			if (relatedTaskId && relatedTaskLookup) {
				const queuedError = {
					type: "error",
					message: errorResponse,
					timestamp: Date.now()
				};
				relatedTaskLookup.then(() => this._enqueueTaskMessage(relatedTaskId, queuedError, sessionId), () => capturedTransport?.send(errorResponse)).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Failed to send an error response: ${error$1}`)));
			} else if (relatedTaskId && this._taskMessageQueue) this._enqueueTaskMessage(relatedTaskId, {
				type: "error",
				message: errorResponse,
				timestamp: Date.now()
			}, capturedTransport?.sessionId).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Failed to enqueue error response: ${error$1}`)));
			else capturedTransport?.send(errorResponse).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Failed to send an error response: ${error$1}`)));
			return;
		}
		const abortController = new AbortController();
		this._requestHandlerAbortControllers.set(request.id, abortController);
		const taskCreationParams = isTaskAugmentedRequestParams(request.params) ? request.params.task : void 0;
		const taskStore = this._taskStore ? this.requestTaskStore(request, capturedTransport?.sessionId) : void 0;
		const fullExtra = {
			signal: abortController.signal,
			sessionId: capturedTransport?.sessionId,
			_meta: request.params?._meta,
			sendNotification: async (notification) => {
				if (abortController.signal.aborted) return;
				const notificationOptions = { relatedRequestId: request.id };
				if (relatedTaskId) notificationOptions.relatedTask = { taskId: relatedTaskId };
				await this.notification(notification, notificationOptions);
			},
			sendRequest: async (r$1, resultSchema, options) => {
				if (abortController.signal.aborted) throw new McpError(ErrorCode.ConnectionClosed, "Request was cancelled");
				const requestOptions = {
					...options,
					relatedRequestId: request.id
				};
				if (relatedTaskId && !requestOptions.relatedTask) requestOptions.relatedTask = { taskId: relatedTaskId };
				const effectiveTaskId = requestOptions.relatedTask?.taskId ?? relatedTaskId;
				if (effectiveTaskId && taskStore) await taskStore.updateTaskStatus(effectiveTaskId, "input_required");
				return await this.request(r$1, resultSchema, requestOptions);
			},
			authInfo: extra?.authInfo,
			requestId: request.id,
			requestInfo: extra?.requestInfo,
			taskId: relatedTaskId,
			taskStore,
			taskRequestedTtl: taskCreationParams?.ttl,
			closeSSEStream: extra?.closeSSEStream,
			closeStandaloneSSEStream: extra?.closeStandaloneSSEStream
		};
		(relatedTaskLookup ?? Promise.resolve()).then(() => {
			if (relatedTaskLookup && abortController.signal.aborted) throw new McpError(ErrorCode.ConnectionClosed, "Request was cancelled");
			if (taskCreationParams) this.assertTaskHandlerCapability(request.method);
		}).then(() => handler(request, fullExtra)).then(async (result) => {
			if (abortController.signal.aborted) return;
			const response = {
				result,
				jsonrpc: "2.0",
				id: request.id
			};
			if (relatedTaskId && this._taskMessageQueue) await this._enqueueTaskMessage(relatedTaskId, {
				type: "response",
				message: response,
				timestamp: Date.now()
			}, capturedTransport?.sessionId);
			else await capturedTransport?.send(response);
		}, async (error$1) => {
			if (abortController.signal.aborted) return;
			const errorResponse = {
				jsonrpc: "2.0",
				id: request.id,
				error: {
					code: Number.isSafeInteger(error$1["code"]) ? error$1["code"] : ErrorCode.InternalError,
					message: error$1.message ?? "Internal error",
					...error$1["data"] !== void 0 && { data: error$1["data"] }
				}
			};
			if (relatedTaskId && this._taskMessageQueue && relatedTaskFound) await this._enqueueTaskMessage(relatedTaskId, {
				type: "error",
				message: errorResponse,
				timestamp: Date.now()
			}, capturedTransport?.sessionId);
			else await capturedTransport?.send(errorResponse);
		}).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Failed to send response: ${error$1}`))).finally(() => {
			if (this._requestHandlerAbortControllers.get(request.id) === abortController) this._requestHandlerAbortControllers.delete(request.id);
		});
	}
	_onprogress(notification) {
		const { progressToken,...params } = notification.params;
		const messageId = Number(progressToken);
		const handler = this._progressHandlers.get(messageId);
		if (!handler) {
			this._onerror(/* @__PURE__ */ new Error(`Received a progress notification for an unknown token: ${JSON.stringify(notification)}`));
			return;
		}
		const responseHandler = this._responseHandlers.get(messageId);
		const timeoutInfo = this._timeoutInfo.get(messageId);
		if (timeoutInfo && responseHandler && timeoutInfo.resetTimeoutOnProgress) try {
			this._resetTimeout(messageId);
		} catch (error$1) {
			this._responseHandlers.delete(messageId);
			this._progressHandlers.delete(messageId);
			this._cleanupTimeout(messageId);
			responseHandler(error$1);
			return;
		}
		handler(params);
	}
	_onresponse(response) {
		const messageId = Number(response.id);
		const resolver = this._requestResolvers.get(messageId);
		if (resolver) {
			this._requestResolvers.delete(messageId);
			if (isJSONRPCResultResponse(response)) resolver(response);
			else resolver(new McpError(response.error.code, response.error.message, response.error.data));
			return;
		}
		const handler = this._responseHandlers.get(messageId);
		if (handler === void 0) {
			this._onerror(/* @__PURE__ */ new Error(`Received a response for an unknown message ID: ${JSON.stringify(response)}`));
			return;
		}
		this._responseHandlers.delete(messageId);
		this._cleanupTimeout(messageId);
		let isTaskResponse = false;
		if (isJSONRPCResultResponse(response) && response.result && typeof response.result === "object") {
			const result = response.result;
			if (result.task && typeof result.task === "object") {
				const task = result.task;
				if (typeof task.taskId === "string") {
					isTaskResponse = true;
					this._taskProgressTokens.set(task.taskId, messageId);
				}
			}
		}
		if (!isTaskResponse) this._progressHandlers.delete(messageId);
		if (isJSONRPCResultResponse(response)) handler(response);
		else handler(McpError.fromError(response.error.code, response.error.message, response.error.data));
	}
	get transport() {
		return this._transport;
	}
	/**
	* Closes the connection.
	*/
	async close() {
		await this._transport?.close();
	}
	/**
	* Sends a request and returns an AsyncGenerator that yields response messages.
	* The generator is guaranteed to end with either a 'result' or 'error' message.
	*
	* @example
	* ```typescript
	* const stream = protocol.requestStream(request, resultSchema, options);
	* for await (const message of stream) {
	*   switch (message.type) {
	*     case 'taskCreated':
	*       console.log('Task created:', message.task.taskId);
	*       break;
	*     case 'taskStatus':
	*       console.log('Task status:', message.task.status);
	*       break;
	*     case 'result':
	*       console.log('Final result:', message.result);
	*       break;
	*     case 'error':
	*       console.error('Error:', message.error);
	*       break;
	*   }
	* }
	* ```
	*
	* @experimental Use `client.experimental.tasks.requestStream()` to access this method.
	*/
	async *requestStream(request, resultSchema, options) {
		const { task } = options ?? {};
		if (!task) {
			try {
				yield {
					type: "result",
					result: await this.request(request, resultSchema, options)
				};
			} catch (error$1) {
				yield {
					type: "error",
					error: error$1 instanceof McpError ? error$1 : new McpError(ErrorCode.InternalError, String(error$1))
				};
			}
			return;
		}
		let taskId;
		try {
			const createResult = await this.request(request, CreateTaskResultSchema, options);
			if (createResult.task) {
				taskId = createResult.task.taskId;
				yield {
					type: "taskCreated",
					task: createResult.task
				};
			} else throw new McpError(ErrorCode.InternalError, "Task creation did not return a task");
			while (true) {
				const task$1 = await this.getTask({ taskId }, options);
				yield {
					type: "taskStatus",
					task: task$1
				};
				if (isTerminal(task$1.status)) {
					if (task$1.status === "completed") yield {
						type: "result",
						result: await this.getTaskResult({ taskId }, resultSchema, options)
					};
					else if (task$1.status === "failed") yield {
						type: "error",
						error: new McpError(ErrorCode.InternalError, `Task ${taskId} failed`)
					};
					else if (task$1.status === "cancelled") yield {
						type: "error",
						error: new McpError(ErrorCode.InternalError, `Task ${taskId} was cancelled`)
					};
					return;
				}
				if (task$1.status === "input_required") {
					yield {
						type: "result",
						result: await this.getTaskResult({ taskId }, resultSchema, options)
					};
					return;
				}
				const pollInterval = task$1.pollInterval ?? this._options?.defaultTaskPollInterval ?? 1e3;
				await new Promise((resolve) => setTimeout(resolve, pollInterval));
				options?.signal?.throwIfAborted();
			}
		} catch (error$1) {
			yield {
				type: "error",
				error: error$1 instanceof McpError ? error$1 : new McpError(ErrorCode.InternalError, String(error$1))
			};
		}
	}
	/**
	* Sends a request and waits for a response.
	*
	* Do not use this method to emit notifications! Use notification() instead.
	*/
	request(request, resultSchema, options) {
		const { relatedRequestId, resumptionToken, onresumptiontoken, task, relatedTask } = options ?? {};
		return new Promise((resolve, reject) => {
			const earlyReject = (error$1) => {
				reject(error$1);
			};
			if (!this._transport) {
				earlyReject(/* @__PURE__ */ new Error("Not connected"));
				return;
			}
			if (this._options?.enforceStrictCapabilities === true) try {
				this.assertCapabilityForMethod(request.method);
				if (task) this.assertTaskCapability(request.method);
			} catch (e$1) {
				earlyReject(e$1);
				return;
			}
			options?.signal?.throwIfAborted();
			const messageId = this._requestMessageId++;
			const jsonrpcRequest = {
				...request,
				jsonrpc: "2.0",
				id: messageId
			};
			if (options?.onprogress) {
				this._progressHandlers.set(messageId, options.onprogress);
				jsonrpcRequest.params = {
					...request.params,
					_meta: {
						...request.params?._meta || {},
						progressToken: messageId
					}
				};
			}
			if (task) jsonrpcRequest.params = {
				...jsonrpcRequest.params,
				task
			};
			if (relatedTask) jsonrpcRequest.params = {
				...jsonrpcRequest.params,
				_meta: {
					...jsonrpcRequest.params?._meta || {},
					[RELATED_TASK_META_KEY]: relatedTask
				}
			};
			const cancel = (reason) => {
				this._responseHandlers.delete(messageId);
				this._progressHandlers.delete(messageId);
				this._cleanupTimeout(messageId);
				this._transport?.send({
					jsonrpc: "2.0",
					method: "notifications/cancelled",
					params: {
						requestId: messageId,
						reason: String(reason)
					}
				}, {
					relatedRequestId,
					resumptionToken,
					onresumptiontoken
				}).catch((error$1) => this._onerror(/* @__PURE__ */ new Error(`Failed to send cancellation: ${error$1}`)));
				reject(reason instanceof McpError ? reason : new McpError(ErrorCode.RequestTimeout, String(reason)));
			};
			this._responseHandlers.set(messageId, (response) => {
				if (options?.signal?.aborted) return;
				if (response instanceof Error) return reject(response);
				try {
					const parseResult = safeParse(resultSchema, response.result);
					if (!parseResult.success) reject(parseResult.error);
					else resolve(parseResult.data);
				} catch (error$1) {
					reject(error$1);
				}
			});
			options?.signal?.addEventListener("abort", () => {
				cancel(options?.signal?.reason);
			});
			const timeout = options?.timeout ?? DEFAULT_REQUEST_TIMEOUT_MSEC;
			const timeoutHandler = () => cancel(McpError.fromError(ErrorCode.RequestTimeout, "Request timed out", { timeout }));
			this._setupTimeout(messageId, timeout, options?.maxTotalTimeout, timeoutHandler, options?.resetTimeoutOnProgress ?? false);
			const relatedTaskId = relatedTask?.taskId;
			if (relatedTaskId) {
				const responseResolver = (response) => {
					const handler = this._responseHandlers.get(messageId);
					if (handler) handler(response);
					else this._onerror(/* @__PURE__ */ new Error(`Response handler missing for side-channeled request ${messageId}`));
				};
				this._requestResolvers.set(messageId, responseResolver);
				this._enqueueTaskMessage(relatedTaskId, {
					type: "request",
					message: jsonrpcRequest,
					timestamp: Date.now()
				}).catch((error$1) => {
					this._cleanupTimeout(messageId);
					reject(error$1);
				});
			} else this._transport.send(jsonrpcRequest, {
				relatedRequestId,
				resumptionToken,
				onresumptiontoken
			}).catch((error$1) => {
				this._cleanupTimeout(messageId);
				reject(error$1);
			});
		});
	}
	/**
	* Gets the current status of a task.
	*
	* @experimental Use `client.experimental.tasks.getTask()` to access this method.
	*/
	async getTask(params, options) {
		return this.request({
			method: "tasks/get",
			params
		}, GetTaskResultSchema, options);
	}
	/**
	* Retrieves the result of a completed task.
	*
	* @experimental Use `client.experimental.tasks.getTaskResult()` to access this method.
	*/
	async getTaskResult(params, resultSchema, options) {
		return this.request({
			method: "tasks/result",
			params
		}, resultSchema, options);
	}
	/**
	* Lists tasks, optionally starting from a pagination cursor.
	*
	* @experimental Use `client.experimental.tasks.listTasks()` to access this method.
	*/
	async listTasks(params, options) {
		return this.request({
			method: "tasks/list",
			params
		}, ListTasksResultSchema, options);
	}
	/**
	* Cancels a specific task.
	*
	* @experimental Use `client.experimental.tasks.cancelTask()` to access this method.
	*/
	async cancelTask(params, options) {
		return this.request({
			method: "tasks/cancel",
			params
		}, CancelTaskResultSchema, options);
	}
	/**
	* Emits a notification, which is a one-way message that does not expect a response.
	*/
	async notification(notification, options) {
		if (!this._transport) throw new Error("Not connected");
		this.assertNotificationCapability(notification.method);
		const relatedTaskId = options?.relatedTask?.taskId;
		if (relatedTaskId) {
			const jsonrpcNotification$1 = {
				...notification,
				jsonrpc: "2.0",
				params: {
					...notification.params,
					_meta: {
						...notification.params?._meta || {},
						[RELATED_TASK_META_KEY]: options.relatedTask
					}
				}
			};
			await this._enqueueTaskMessage(relatedTaskId, {
				type: "notification",
				message: jsonrpcNotification$1,
				timestamp: Date.now()
			});
			return;
		}
		if ((this._options?.debouncedNotificationMethods ?? []).includes(notification.method) && !notification.params && !options?.relatedRequestId && !options?.relatedTask) {
			if (this._pendingDebouncedNotifications.has(notification.method)) return;
			this._pendingDebouncedNotifications.add(notification.method);
			Promise.resolve().then(() => {
				this._pendingDebouncedNotifications.delete(notification.method);
				if (!this._transport) return;
				let jsonrpcNotification$1 = {
					...notification,
					jsonrpc: "2.0"
				};
				if (options?.relatedTask) jsonrpcNotification$1 = {
					...jsonrpcNotification$1,
					params: {
						...jsonrpcNotification$1.params,
						_meta: {
							...jsonrpcNotification$1.params?._meta || {},
							[RELATED_TASK_META_KEY]: options.relatedTask
						}
					}
				};
				this._transport?.send(jsonrpcNotification$1, options).catch((error$1) => this._onerror(error$1));
			});
			return;
		}
		let jsonrpcNotification = {
			...notification,
			jsonrpc: "2.0"
		};
		if (options?.relatedTask) jsonrpcNotification = {
			...jsonrpcNotification,
			params: {
				...jsonrpcNotification.params,
				_meta: {
					...jsonrpcNotification.params?._meta || {},
					[RELATED_TASK_META_KEY]: options.relatedTask
				}
			}
		};
		await this._transport.send(jsonrpcNotification, options);
	}
	/**
	* Registers a handler to invoke when this protocol object receives a request with the given method.
	*
	* Note that this will replace any previous request handler for the same method.
	*/
	setRequestHandler(requestSchema, handler) {
		const method = getMethodLiteral(requestSchema);
		this.assertRequestHandlerCapability(method);
		this._requestHandlers.set(method, (request, extra) => {
			const parsed = parseWithCompat(requestSchema, request);
			return Promise.resolve(handler(parsed, extra));
		});
	}
	/**
	* Removes the request handler for the given method.
	*/
	removeRequestHandler(method) {
		this._requestHandlers.delete(method);
	}
	/**
	* Asserts that a request handler has not already been set for the given method, in preparation for a new one being automatically installed.
	*/
	assertCanSetRequestHandler(method) {
		if (this._requestHandlers.has(method)) throw new Error(`A request handler for ${method} already exists, which would be overridden`);
	}
	/**
	* Registers a handler to invoke when this protocol object receives a notification with the given method.
	*
	* Note that this will replace any previous notification handler for the same method.
	*/
	setNotificationHandler(notificationSchema, handler) {
		const method = getMethodLiteral(notificationSchema);
		this._notificationHandlers.set(method, (notification) => {
			const parsed = parseWithCompat(notificationSchema, notification);
			return Promise.resolve(handler(parsed));
		});
	}
	/**
	* Removes the notification handler for the given method.
	*/
	removeNotificationHandler(method) {
		this._notificationHandlers.delete(method);
	}
	/**
	* Cleans up the progress handler associated with a task.
	* This should be called when a task reaches a terminal status.
	*/
	_cleanupTaskProgressHandler(taskId) {
		const progressToken = this._taskProgressTokens.get(taskId);
		if (progressToken !== void 0) {
			this._progressHandlers.delete(progressToken);
			this._taskProgressTokens.delete(taskId);
		}
	}
	/**
	* Enqueues a task-related message for side-channel delivery via tasks/result.
	* @param taskId The task ID to associate the message with
	* @param message The message to enqueue
	* @param sessionId Optional session ID for binding the operation to a specific session
	* @throws Error if taskStore is not configured or if enqueue fails (e.g., queue overflow)
	*
	* Note: If enqueue fails, it's the TaskMessageQueue implementation's responsibility to handle
	* the error appropriately (e.g., by failing the task, logging, etc.). The Protocol layer
	* simply propagates the error.
	*/
	async _enqueueTaskMessage(taskId, message, sessionId) {
		if (!this._taskStore || !this._taskMessageQueue) throw new Error("Cannot enqueue task message: taskStore and taskMessageQueue are not configured");
		const maxQueueSize = this._options?.maxTaskQueueSize;
		await this._taskMessageQueue.enqueue(taskId, message, sessionId ?? this._transport?.sessionId, maxQueueSize);
	}
	/**
	* Clears the message queue for a task and rejects any pending request resolvers.
	* @param taskId The task ID whose queue should be cleared
	* @param sessionId Optional session ID for binding the operation to a specific session
	*/
	async _clearTaskQueue(taskId, sessionId) {
		if (this._taskMessageQueue) {
			const messages = await this._taskMessageQueue.dequeueAll(taskId, sessionId);
			for (const message of messages) if (message.type === "request" && isJSONRPCRequest(message.message)) {
				const requestId = message.message.id;
				const resolver = this._requestResolvers.get(requestId);
				if (resolver) {
					resolver(new McpError(ErrorCode.InternalError, "Task cancelled or completed"));
					this._requestResolvers.delete(requestId);
				} else this._onerror(/* @__PURE__ */ new Error(`Resolver missing for request ${requestId} during task ${taskId} cleanup`));
			}
		}
	}
	/**
	* Waits for a task update (new messages or status change) with abort signal support.
	* Uses polling to check for updates at the task's configured poll interval.
	* @param taskId The task ID to wait for
	* @param signal Abort signal to cancel the wait
	* @param sessionId Session of the request that waits, passed to the task store
	* @returns Promise that resolves when an update occurs or rejects if aborted
	*/
	async _waitForTaskUpdate(taskId, signal, sessionId) {
		let interval = this._options?.defaultTaskPollInterval ?? 1e3;
		try {
			const task = await this._taskStore?.getTask(taskId, sessionId);
			if (task?.pollInterval) interval = task.pollInterval;
		} catch {}
		return new Promise((resolve, reject) => {
			if (signal.aborted) {
				reject(new McpError(ErrorCode.InvalidRequest, "Request cancelled"));
				return;
			}
			const timeoutId = setTimeout(resolve, interval);
			signal.addEventListener("abort", () => {
				clearTimeout(timeoutId);
				reject(new McpError(ErrorCode.InvalidRequest, "Request cancelled"));
			}, { once: true });
		});
	}
	requestTaskStore(request, sessionId) {
		const taskStore = this._taskStore;
		if (!taskStore) throw new Error("No task store configured");
		return {
			createTask: async (taskParams) => {
				if (!request) throw new Error("No request provided");
				return await taskStore.createTask(taskParams, request.id, {
					method: request.method,
					params: request.params
				}, sessionId);
			},
			getTask: async (taskId) => {
				const task = await taskStore.getTask(taskId, sessionId);
				if (!task) throw new McpError(ErrorCode.InvalidParams, "Failed to retrieve task: Task not found");
				return task;
			},
			storeTaskResult: async (taskId, status, result) => {
				await taskStore.storeTaskResult(taskId, status, result, sessionId);
				const task = await taskStore.getTask(taskId, sessionId);
				if (task) {
					const notification = TaskStatusNotificationSchema.parse({
						method: "notifications/tasks/status",
						params: task
					});
					await this.notification(notification);
					if (isTerminal(task.status)) this._cleanupTaskProgressHandler(taskId);
				}
			},
			getTaskResult: (taskId) => {
				return taskStore.getTaskResult(taskId, sessionId);
			},
			updateTaskStatus: async (taskId, status, statusMessage) => {
				const task = await taskStore.getTask(taskId, sessionId);
				if (!task) throw new McpError(ErrorCode.InvalidParams, `Task "${taskId}" not found - it may have been cleaned up`);
				if (isTerminal(task.status)) throw new McpError(ErrorCode.InvalidParams, `Cannot update task "${taskId}" from terminal status "${task.status}" to "${status}". Terminal states (completed, failed, cancelled) cannot transition to other states.`);
				await taskStore.updateTaskStatus(taskId, status, statusMessage, sessionId);
				const updatedTask = await taskStore.getTask(taskId, sessionId);
				if (updatedTask) {
					const notification = TaskStatusNotificationSchema.parse({
						method: "notifications/tasks/status",
						params: updatedTask
					});
					await this.notification(notification);
					if (isTerminal(updatedTask.status)) this._cleanupTaskProgressHandler(taskId);
				}
			},
			listTasks: (cursor) => {
				return taskStore.listTasks(cursor, sessionId);
			}
		};
	}
};

//#endregion
//#region node_modules/.pnpm/@modelcontextprotocol+ext-apps@1.7.5_@modelcontextprotocol+sdk@1.32.2_zod@4.6.7__react-_aa47506489abf8dc9ab0acdff469545b/node_modules/@modelcontextprotocol/ext-apps/dist/src/app-bridge.js
((X) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(X, { get: (Y, Z) => (typeof require < "u" ? require : Y)[Z] }) : X)(function(X) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Dynamic require of \"" + X + "\" is not supported");
});
var _ = class extends Protocol {
	_registeredMethods = /* @__PURE__ */ new Set();
	_eventSlots = /* @__PURE__ */ new Map();
	onEventDispatch(X, Y) {}
	_ensureEventSlot(X) {
		let Y = this._eventSlots.get(X);
		if (!Y) {
			let Z = this.eventSchemas[X];
			if (!Z) throw Error(`Unknown event: ${String(X)}`);
			Y = { listeners: [] }, this._eventSlots.set(X, Y);
			let $ = Z.shape.method.value;
			this._registeredMethods.add($);
			let J = Y;
			super.setNotificationHandler(Z, (K) => {
				let D = K.params;
				this.onEventDispatch(X, D), J.onHandler?.(D);
				for (let G of [...J.listeners]) G(D);
			});
		}
		return Y;
	}
	setEventHandler(X, Y) {
		let Z = this._ensureEventSlot(X);
		if (Z.onHandler && Y) console.warn(`[MCP Apps] on${String(X)} handler replaced. Use addEventListener("${String(X)}", …) to add multiple listeners without replacing.`);
		Z.onHandler = Y;
	}
	getEventHandler(X) {
		return this._eventSlots.get(X)?.onHandler;
	}
	addEventListener(X, Y) {
		this._ensureEventSlot(X).listeners.push(Y);
	}
	removeEventListener(X, Y) {
		let Z = this._eventSlots.get(X);
		if (!Z) return;
		let $ = Z.listeners.indexOf(Y);
		if ($ !== -1) Z.listeners.splice($, 1);
	}
	setRequestHandler = (X, Y) => {
		this._assertMethodNotRegistered(X, "setRequestHandler"), super.setRequestHandler(X, Y);
	};
	setNotificationHandler = (X, Y) => {
		this._assertMethodNotRegistered(X, "setNotificationHandler"), super.setNotificationHandler(X, Y);
	};
	warnIfRequestHandlerReplaced(X, Y, Z) {
		if (Y && Z) console.warn(`[MCP Apps] ${X} handler replaced. Previous handler will no longer be called.`);
	}
	replaceRequestHandler = (X, Y) => {
		let Z = X.shape.method.value;
		this._registeredMethods.add(Z), super.setRequestHandler(X, Y);
	};
	_assertMethodNotRegistered(X, Y) {
		let Z = X.shape.method.value;
		if (this._registeredMethods.has(Z)) throw Error(`Handler for "${Z}" already registered (via ${Y}). Use addEventListener() to attach multiple listeners, or the on* setter for replace semantics.`);
		this._registeredMethods.add(Z);
	}
};
var j = "2026-01-26", JQ = "ui/open-link", KQ = "ui/download-file", DQ = "ui/message", GQ = "ui/notifications/sandbox-proxy-ready", NQ = "ui/notifications/sandbox-resource-ready", WQ = "ui/notifications/size-changed", jQ = "ui/notifications/tool-input", V = "ui/notifications/tool-input-partial", BQ = "ui/notifications/tool-result", _Q = "ui/notifications/tool-cancelled", EQ = "ui/notifications/host-context-changed", OQ = "ui/notifications/request-teardown", zQ = "ui/resource-teardown", IQ = "ui/initialize", VQ = "ui/notifications/initialized", FQ = "ui/request-display-mode";
var r = union([literal("light"), literal("dark")]).describe("Color theme preference for the host environment."), B = union([
	literal("inline"),
	literal("fullscreen"),
	literal("pip")
]).describe("Display mode for UI presentation."), HQ = union([
	literal("--color-background-primary"),
	literal("--color-background-secondary"),
	literal("--color-background-tertiary"),
	literal("--color-background-inverse"),
	literal("--color-background-ghost"),
	literal("--color-background-info"),
	literal("--color-background-danger"),
	literal("--color-background-success"),
	literal("--color-background-warning"),
	literal("--color-background-disabled"),
	literal("--color-text-primary"),
	literal("--color-text-secondary"),
	literal("--color-text-tertiary"),
	literal("--color-text-inverse"),
	literal("--color-text-ghost"),
	literal("--color-text-info"),
	literal("--color-text-danger"),
	literal("--color-text-success"),
	literal("--color-text-warning"),
	literal("--color-text-disabled"),
	literal("--color-border-primary"),
	literal("--color-border-secondary"),
	literal("--color-border-tertiary"),
	literal("--color-border-inverse"),
	literal("--color-border-ghost"),
	literal("--color-border-info"),
	literal("--color-border-danger"),
	literal("--color-border-success"),
	literal("--color-border-warning"),
	literal("--color-border-disabled"),
	literal("--color-ring-primary"),
	literal("--color-ring-secondary"),
	literal("--color-ring-inverse"),
	literal("--color-ring-info"),
	literal("--color-ring-danger"),
	literal("--color-ring-success"),
	literal("--color-ring-warning"),
	literal("--font-sans"),
	literal("--font-mono"),
	literal("--font-weight-normal"),
	literal("--font-weight-medium"),
	literal("--font-weight-semibold"),
	literal("--font-weight-bold"),
	literal("--font-text-xs-size"),
	literal("--font-text-sm-size"),
	literal("--font-text-md-size"),
	literal("--font-text-lg-size"),
	literal("--font-heading-xs-size"),
	literal("--font-heading-sm-size"),
	literal("--font-heading-md-size"),
	literal("--font-heading-lg-size"),
	literal("--font-heading-xl-size"),
	literal("--font-heading-2xl-size"),
	literal("--font-heading-3xl-size"),
	literal("--font-text-xs-line-height"),
	literal("--font-text-sm-line-height"),
	literal("--font-text-md-line-height"),
	literal("--font-text-lg-line-height"),
	literal("--font-heading-xs-line-height"),
	literal("--font-heading-sm-line-height"),
	literal("--font-heading-md-line-height"),
	literal("--font-heading-lg-line-height"),
	literal("--font-heading-xl-line-height"),
	literal("--font-heading-2xl-line-height"),
	literal("--font-heading-3xl-line-height"),
	literal("--border-radius-xs"),
	literal("--border-radius-sm"),
	literal("--border-radius-md"),
	literal("--border-radius-lg"),
	literal("--border-radius-xl"),
	literal("--border-radius-full"),
	literal("--border-width-regular"),
	literal("--shadow-hairline"),
	literal("--shadow-sm"),
	literal("--shadow-md"),
	literal("--shadow-lg")
]).describe("CSS variable keys available to MCP apps for theming."), RQ = record(HQ.describe(`Style variables for theming MCP apps.

Individual style keys are optional - hosts may provide any subset of these values.
Values are strings containing CSS values (colors, sizes, font stacks, etc.).

Note: This type uses \`Record<K, string | undefined>\` rather than \`Partial<Record<K, string>>\`
for compatibility with Zod schema generation. Both are functionally equivalent for validation.`), union([string(), _undefined()]).describe(`Style variables for theming MCP apps.

Individual style keys are optional - hosts may provide any subset of these values.
Values are strings containing CSS values (colors, sizes, font stacks, etc.).

Note: This type uses \`Record<K, string | undefined>\` rather than \`Partial<Record<K, string>>\`
for compatibility with Zod schema generation. Both are functionally equivalent for validation.`)).describe(`Style variables for theming MCP apps.

Individual style keys are optional - hosts may provide any subset of these values.
Values are strings containing CSS values (colors, sizes, font stacks, etc.).

Note: This type uses \`Record<K, string | undefined>\` rather than \`Partial<Record<K, string>>\`
for compatibility with Zod schema generation. Both are functionally equivalent for validation.`), L = object({
	method: literal("ui/open-link"),
	params: object({ url: string().describe("URL to open in the host's browser") })
}), P = object({ isError: boolean().optional().describe("True if the host failed to open the URL (e.g., due to security policy).") }).passthrough(), A = object({ isError: boolean().optional().describe("True if the download failed (e.g., user cancelled or host denied).") }).passthrough(), U = object({ isError: boolean().optional().describe("True if the host rejected or failed to deliver the message.") }).passthrough(), w = object({
	method: literal("ui/notifications/sandbox-proxy-ready"),
	params: object({})
}), O = object({
	connectDomains: array(string()).optional().describe(`Origins for network requests (fetch/XHR/WebSocket).

- Maps to CSP \`connect-src\` directive
- Empty or omitted → no network connections (secure default)`),
	resourceDomains: array(string()).optional().describe("Origins for static resources (images, scripts, stylesheets, fonts, media).\n\n- Maps to CSP `img-src`, `script-src`, `style-src`, `font-src`, `media-src` directives\n- Wildcard subdomains supported: `https://*.example.com`\n- Empty or omitted → no network resources (secure default)"),
	frameDomains: array(string()).optional().describe("Origins for nested iframes.\n\n- Maps to CSP `frame-src` directive\n- Empty or omitted → no nested iframes allowed (`frame-src 'none'`)"),
	baseUriDomains: array(string()).optional().describe("Allowed base URIs for the document.\n\n- Maps to CSP `base-uri` directive\n- Empty or omitted → only same origin allowed (`base-uri 'self'`)")
}), z = object({
	camera: object({}).optional().describe("Request camera access.\n\nMaps to Permission Policy `camera` feature."),
	microphone: object({}).optional().describe("Request microphone access.\n\nMaps to Permission Policy `microphone` feature."),
	geolocation: object({}).optional().describe("Request geolocation access.\n\nMaps to Permission Policy `geolocation` feature."),
	clipboardWrite: object({}).optional().describe("Request clipboard write access.\n\nMaps to Permission Policy `clipboard-write` feature.")
}), H = object({
	method: literal("ui/notifications/size-changed"),
	params: object({
		width: number().optional().describe("New width in pixels."),
		height: number().optional().describe("New height in pixels.")
	})
}), R = object({
	method: literal("ui/notifications/tool-input"),
	params: object({ arguments: record(string(), unknown().describe("Complete tool call arguments as key-value pairs.")).optional().describe("Complete tool call arguments as key-value pairs.") })
}), T = object({
	method: literal("ui/notifications/tool-input-partial"),
	params: object({ arguments: record(string(), unknown().describe("Partial tool call arguments (incomplete, may change).")).optional().describe("Partial tool call arguments (incomplete, may change).") })
}), M = object({
	method: literal("ui/notifications/tool-cancelled"),
	params: object({ reason: string().optional().describe("Optional reason for the cancellation (e.g., \"user action\", \"timeout\").") })
}), o = object({ fonts: string().optional() }), s = object({
	variables: RQ.optional().describe("CSS variables for theming the app."),
	css: o.optional().describe("CSS blocks that apps can inject.")
}), C = object({
	method: literal("ui/resource-teardown"),
	params: object({})
}), S = record(string(), unknown()), F = object({
	text: object({}).optional().describe("Host supports text content blocks."),
	image: object({}).optional().describe("Host supports image content blocks."),
	audio: object({}).optional().describe("Host supports audio content blocks."),
	resource: object({}).optional().describe("Host supports resource content blocks."),
	resourceLink: object({}).optional().describe("Host supports resource link content blocks."),
	structuredContent: object({}).optional().describe("Host supports structured content.")
}), q = object({
	method: literal("ui/notifications/request-teardown"),
	params: object({}).optional()
}), t = object({
	experimental: record(string(), record(string(), any()).describe("Experimental features keyed by identifier.")).optional().describe("Experimental features keyed by identifier."),
	openLinks: object({}).optional().describe("Host supports opening external URLs."),
	downloadFile: object({}).optional().describe("Host supports file downloads via ui/download-file."),
	serverTools: object({ listChanged: boolean().optional().describe("Host supports tools/list_changed notifications.") }).optional().describe("Host can proxy tool calls to the MCP server."),
	serverResources: object({ listChanged: boolean().optional().describe("Host supports resources/list_changed notifications.") }).optional().describe("Host can proxy resource reads to the MCP server."),
	logging: object({}).optional().describe("Host accepts log messages."),
	sandbox: object({
		permissions: z.optional().describe("Permissions granted by the host (camera, microphone, geolocation)."),
		csp: O.optional().describe("CSP domains approved by the host.")
	}).optional().describe("Sandbox configuration applied by the host."),
	updateModelContext: F.optional().describe("Host accepts context updates (ui/update-model-context) to be included in the model's context for future turns."),
	message: F.optional().describe("Host supports receiving content messages (ui/message) from the view."),
	sampling: object({ tools: object({}).optional().describe("Host supports tool use via `tools` and `toolChoice` parameters.") }).optional().describe("Host supports LLM sampling (sampling/createMessage) from the view.\nMirrors the MCP `ClientCapabilities.sampling` shape so hosts can pass it through.")
}), a = object({
	experimental: record(string(), record(string(), any()).describe("Experimental features keyed by identifier.")).optional().describe("Experimental features keyed by identifier."),
	tools: object({ listChanged: boolean().optional().describe("App supports tools/list_changed notifications.") }).optional().describe("App exposes MCP-style tools that the host can call."),
	availableDisplayModes: array(B).optional().describe("Display modes the app supports.")
}), y = object({
	method: literal("ui/notifications/initialized"),
	params: object({}).optional()
}), TQ = object({
	csp: O.optional().describe("Content Security Policy configuration for UI resources."),
	permissions: z.optional().describe("Sandbox permissions requested by the UI resource."),
	domain: string().optional().describe(`Dedicated origin for view sandbox.

Useful when views need stable, dedicated origins for OAuth callbacks, CORS policies, or API key allowlists.

**Host-dependent:** The format and validation rules for this field are determined by each host. Servers MUST consult host-specific documentation for the expected domain format. Common patterns include:
- Hash-based subdomains (e.g., \`{hash}.claudemcpcontent.com\`)
- URL-derived subdomains (e.g., \`www-example-com.oaiusercontent.com\`)

If omitted, host uses default sandbox origin (typically per-conversation).`),
	prefersBorder: boolean().optional().describe(`Visual boundary preference - true if view prefers a visible border.

Boolean requesting whether a visible border and background is provided by the host. Specifying an explicit value for this is recommended because hosts' defaults may vary.

- \`true\`: request visible border + background
- \`false\`: request no visible border + background
- omitted: host decides border`)
}), I = object({
	method: literal("ui/request-display-mode"),
	params: object({ mode: B.describe("The display mode being requested.") })
}), g = object({ mode: B.describe("The display mode that was actually set. May differ from requested if not supported.") }).passthrough(), e = union([literal("model"), literal("app")]).describe("Tool visibility scope - who can access the tool."), MQ = object({
	resourceUri: string().optional(),
	visibility: array(e).optional().describe(`Who can access this tool. Default: ["model", "app"]
- "model": Tool visible to and callable by the agent
- "app": Tool callable by the app from this server only`),
	csp: never().optional(),
	permissions: never().optional()
});
object({ mimeTypes: array(string()).optional().describe("Array of supported MIME types for UI resources.\nMust include `\"text/html;profile=mcp-app\"` for MCP Apps support.") });
var f = object({
	method: literal("ui/download-file"),
	params: object({ contents: array(union([EmbeddedResourceSchema, ResourceLinkSchema])).describe("Resource contents to download — embedded (inline data) or linked (host fetches). Uses standard MCP resource types.") })
}), k = object({
	method: literal("ui/message"),
	params: object({
		role: literal("user").describe("Message role, currently only \"user\" is supported."),
		content: array(ContentBlockSchema).describe("Message content blocks (text, image, etc.).")
	})
}), CQ = object({
	method: literal("ui/notifications/sandbox-resource-ready"),
	params: object({
		html: string().describe("HTML content to load into the inner iframe."),
		sandbox: string().optional().describe("Optional override for the inner iframe's sandbox attribute."),
		csp: O.optional().describe("CSP configuration from resource metadata."),
		permissions: z.optional().describe("Sandbox permissions from resource metadata.")
	})
}), v = object({
	method: literal("ui/notifications/tool-result"),
	params: CallToolResultSchema.describe("Standard MCP tool execution result.")
}), x = object({
	toolInfo: object({
		id: RequestIdSchema.optional().describe("JSON-RPC id of the tools/call request."),
		tool: ToolSchema.describe("Tool definition including name, inputSchema, etc.")
	}).optional().describe("Metadata of the tool call that instantiated this App."),
	theme: r.optional().describe("Current color theme preference."),
	styles: s.optional().describe("Style configuration for theming the app."),
	displayMode: B.optional().describe("How the UI is currently displayed."),
	availableDisplayModes: array(B).optional().describe("Display modes the host supports."),
	containerDimensions: union([object({ height: number().describe("Fixed container height in pixels.") }), object({ maxHeight: union([number(), _undefined()]).optional().describe("Maximum container height in pixels.") })]).and(union([object({ width: number().describe("Fixed container width in pixels.") }), object({ maxWidth: union([number(), _undefined()]).optional().describe("Maximum container width in pixels.") })])).optional().describe(`Container dimensions. Represents the dimensions of the iframe or other
container holding the app. Specify either width or maxWidth, and either height or maxHeight.`),
	locale: string().optional().describe("User's language and region preference in BCP 47 format."),
	timeZone: string().optional().describe("User's timezone in IANA format."),
	userAgent: string().optional().describe("Host application identifier."),
	platform: union([
		literal("web"),
		literal("desktop"),
		literal("mobile")
	]).optional().describe("Platform type for responsive design decisions."),
	deviceCapabilities: object({
		touch: boolean().optional().describe("Whether the device supports touch input."),
		hover: boolean().optional().describe("Whether the device supports hover interactions.")
	}).optional().describe("Device input capabilities."),
	safeAreaInsets: object({
		top: number().describe("Top safe area inset in pixels."),
		right: number().describe("Right safe area inset in pixels."),
		bottom: number().describe("Bottom safe area inset in pixels."),
		left: number().describe("Left safe area inset in pixels.")
	}).optional().describe("Mobile safe area boundaries in pixels.")
}).passthrough(), b = object({
	method: literal("ui/notifications/host-context-changed"),
	params: x.describe("Partial context update containing only changed fields.")
}), d = object({
	method: literal("ui/update-model-context"),
	params: object({
		content: array(ContentBlockSchema).optional().describe("Context content blocks (text, image, etc.)."),
		structuredContent: record(string(), unknown().describe("Structured content for machine-readable context data.")).optional().describe("Structured content for machine-readable context data.")
	})
}), u = object({
	method: literal("ui/initialize"),
	params: object({
		appInfo: ImplementationSchema.describe("App identification (name and version)."),
		appCapabilities: a.describe("Features and capabilities this app provides."),
		protocolVersion: string().describe("Protocol version this app supports.")
	})
}), h = object({
	protocolVersion: string().describe("Negotiated protocol version string (e.g., \"2025-11-21\")."),
	hostInfo: ImplementationSchema.describe("Host application identification and version."),
	hostCapabilities: t.describe("Features and capabilities provided by the host."),
	hostContext: x.describe("Rich context about the host environment.")
}).passthrough();
function AZ(X) {
	if (!X) return "";
	let Y = [];
	if (X.camera) Y.push("camera");
	if (X.microphone) Y.push("microphone");
	if (X.geolocation) Y.push("geolocation");
	if (X.clipboardWrite) Y.push("clipboard-write");
	return Y.join("; ");
}
var KX = [j];
var DX = class extends _ {
	_client;
	_hostInfo;
	_capabilities;
	_appCapabilities;
	_hostContext = {};
	_appInfo;
	_initializedReceived = !1;
	_baseReplaceRequestHandler = this.replaceRequestHandler;
	replaceRequestHandler = (X, Y) => {
		this._baseReplaceRequestHandler(X, (Z, $) => {
			if (!this._initializedReceived) console.warn(`[ext-apps] AppBridge received '${Z.method}' before ui/notifications/initialized. The View is calling host methods before completing the handshake; it should await app.connect() first.`);
			return Y(Z, $);
		});
	};
	eventSchemas = {
		sizechange: H,
		sandboxready: w,
		initialized: y,
		requestteardown: q,
		loggingmessage: LoggingMessageNotificationSchema
	};
	constructor(X, Y, Z, $) {
		super($);
		this._client = X;
		this._hostInfo = Y;
		this._capabilities = Z;
		this.addEventListener("initialized", () => {
			this._initializedReceived = !0;
		}), this._hostContext = $?.hostContext || {}, this.setRequestHandler(u, (J) => this._oninitialize(J)), this.setRequestHandler(PingRequestSchema, (J, K) => {
			return this.onping?.(J.params, K), {};
		}), this.replaceRequestHandler(I, (J) => {
			return { mode: this._hostContext.displayMode ?? "inline" };
		});
	}
	getAppCapabilities() {
		return this._appCapabilities;
	}
	getAppVersion() {
		return this._appInfo;
	}
	onping;
	get onsizechange() {
		return this.getEventHandler("sizechange");
	}
	set onsizechange(X) {
		this.setEventHandler("sizechange", X);
	}
	get onsandboxready() {
		return this.getEventHandler("sandboxready");
	}
	set onsandboxready(X) {
		this.setEventHandler("sandboxready", X);
	}
	get oninitialized() {
		return this.getEventHandler("initialized");
	}
	set oninitialized(X) {
		this.setEventHandler("initialized", X);
	}
	_onmessage;
	get onmessage() {
		return this._onmessage;
	}
	set onmessage(X) {
		this.warnIfRequestHandlerReplaced("onmessage", this._onmessage, X), this._onmessage = X, this.replaceRequestHandler(k, async (Y, Z) => {
			if (!this._onmessage) throw Error("No onmessage handler set");
			return this._onmessage(Y.params, Z);
		});
	}
	_onopenlink;
	get onopenlink() {
		return this._onopenlink;
	}
	set onopenlink(X) {
		this.warnIfRequestHandlerReplaced("onopenlink", this._onopenlink, X), this._onopenlink = X, this.replaceRequestHandler(L, async (Y, Z) => {
			if (!this._onopenlink) throw Error("No onopenlink handler set");
			return this._onopenlink(Y.params, Z);
		});
	}
	_ondownloadfile;
	get ondownloadfile() {
		return this._ondownloadfile;
	}
	set ondownloadfile(X) {
		this.warnIfRequestHandlerReplaced("ondownloadfile", this._ondownloadfile, X), this._ondownloadfile = X, this.replaceRequestHandler(f, async (Y, Z) => {
			if (!this._ondownloadfile) throw Error("No ondownloadfile handler set");
			return this._ondownloadfile(Y.params, Z);
		});
	}
	get onrequestteardown() {
		return this.getEventHandler("requestteardown");
	}
	set onrequestteardown(X) {
		this.setEventHandler("requestteardown", X);
	}
	_onrequestdisplaymode;
	get onrequestdisplaymode() {
		return this._onrequestdisplaymode;
	}
	set onrequestdisplaymode(X) {
		this.warnIfRequestHandlerReplaced("onrequestdisplaymode", this._onrequestdisplaymode, X), this._onrequestdisplaymode = X, this.replaceRequestHandler(I, async (Y, Z) => {
			if (!this._onrequestdisplaymode) throw Error("No onrequestdisplaymode handler set");
			return this._onrequestdisplaymode(Y.params, Z);
		});
	}
	get onloggingmessage() {
		return this.getEventHandler("loggingmessage");
	}
	set onloggingmessage(X) {
		this.setEventHandler("loggingmessage", X);
	}
	_onupdatemodelcontext;
	get onupdatemodelcontext() {
		return this._onupdatemodelcontext;
	}
	set onupdatemodelcontext(X) {
		this.warnIfRequestHandlerReplaced("onupdatemodelcontext", this._onupdatemodelcontext, X), this._onupdatemodelcontext = X, this.replaceRequestHandler(d, async (Y, Z) => {
			if (!this._onupdatemodelcontext) throw Error("No onupdatemodelcontext handler set");
			return this._onupdatemodelcontext(Y.params, Z);
		});
	}
	_oncalltool;
	get oncalltool() {
		return this._oncalltool;
	}
	set oncalltool(X) {
		this.warnIfRequestHandlerReplaced("oncalltool", this._oncalltool, X), this._oncalltool = X, this.replaceRequestHandler(CallToolRequestSchema, async (Y, Z) => {
			if (!this._oncalltool) throw Error("No oncalltool handler set");
			return this._oncalltool(Y.params, Z);
		});
	}
	set oncreatesamplingmessage(X) {
		this.setRequestHandler(CreateMessageRequestSchema, async (Y, Z) => {
			return X(Y.params, Z);
		});
	}
	sendToolListChanged(X = {}) {
		return this.notification({
			method: "notifications/tools/list_changed",
			params: X
		});
	}
	_onlistresources;
	get onlistresources() {
		return this._onlistresources;
	}
	set onlistresources(X) {
		this.warnIfRequestHandlerReplaced("onlistresources", this._onlistresources, X), this._onlistresources = X, this.replaceRequestHandler(ListResourcesRequestSchema, async (Y, Z) => {
			if (!this._onlistresources) throw Error("No onlistresources handler set");
			return this._onlistresources(Y.params, Z);
		});
	}
	_onlistresourcetemplates;
	get onlistresourcetemplates() {
		return this._onlistresourcetemplates;
	}
	set onlistresourcetemplates(X) {
		this.warnIfRequestHandlerReplaced("onlistresourcetemplates", this._onlistresourcetemplates, X), this._onlistresourcetemplates = X, this.replaceRequestHandler(ListResourceTemplatesRequestSchema, async (Y, Z) => {
			if (!this._onlistresourcetemplates) throw Error("No onlistresourcetemplates handler set");
			return this._onlistresourcetemplates(Y.params, Z);
		});
	}
	_onreadresource;
	get onreadresource() {
		return this._onreadresource;
	}
	set onreadresource(X) {
		this.warnIfRequestHandlerReplaced("onreadresource", this._onreadresource, X), this._onreadresource = X, this.replaceRequestHandler(ReadResourceRequestSchema, async (Y, Z) => {
			if (!this._onreadresource) throw Error("No onreadresource handler set");
			return this._onreadresource(Y.params, Z);
		});
	}
	sendResourceListChanged(X = {}) {
		return this.notification({
			method: "notifications/resources/list_changed",
			params: X
		});
	}
	_onlistprompts;
	get onlistprompts() {
		return this._onlistprompts;
	}
	set onlistprompts(X) {
		this.warnIfRequestHandlerReplaced("onlistprompts", this._onlistprompts, X), this._onlistprompts = X, this.replaceRequestHandler(ListPromptsRequestSchema, async (Y, Z) => {
			if (!this._onlistprompts) throw Error("No onlistprompts handler set");
			return this._onlistprompts(Y.params, Z);
		});
	}
	sendPromptListChanged(X = {}) {
		return this.notification({
			method: "notifications/prompts/list_changed",
			params: X
		});
	}
	assertCapabilityForMethod(X) {}
	assertRequestHandlerCapability(X) {}
	assertNotificationCapability(X) {}
	assertTaskCapability(X) {
		throw Error("Tasks are not supported in MCP Apps");
	}
	assertTaskHandlerCapability(X) {
		throw Error("Task handlers are not supported in MCP Apps");
	}
	getCapabilities() {
		return this._capabilities;
	}
	async _oninitialize(X) {
		let Y = X.params.protocolVersion;
		if (this._appInfo !== void 0) console.warn("[ext-apps] AppBridge received a second ui/initialize. The View may be double-mounting (e.g. React StrictMode in dev) without closing the previous App instance. Responding normally; the latest appInfo/appCapabilities replace the previous values.");
		return this._appCapabilities = X.params.appCapabilities, this._appInfo = X.params.appInfo, {
			protocolVersion: KX.includes(Y) ? Y : j,
			hostCapabilities: this.getCapabilities(),
			hostInfo: this._hostInfo,
			hostContext: this._hostContext
		};
	}
	setHostContext(X) {
		let Y = {}, Z = !1;
		for (let $ of Object.keys(X)) {
			let J = this._hostContext[$], K = X[$];
			if (GX(J, K)) continue;
			Y[$] = K, Z = !0;
		}
		if (Z) this._hostContext = X, this.sendHostContextChange(Y);
	}
	sendHostContextChange(X) {
		return this.notification({
			method: "ui/notifications/host-context-changed",
			params: X
		});
	}
	sendToolInput(X) {
		return this.notification({
			method: "ui/notifications/tool-input",
			params: X
		});
	}
	sendToolInputPartial(X) {
		return this.notification({
			method: "ui/notifications/tool-input-partial",
			params: X
		});
	}
	sendToolResult(X) {
		return this.notification({
			method: "ui/notifications/tool-result",
			params: X
		});
	}
	sendToolCancelled(X) {
		return this.notification({
			method: "ui/notifications/tool-cancelled",
			params: X
		});
	}
	sendSandboxResourceReady(X) {
		return this.notification({
			method: "ui/notifications/sandbox-resource-ready",
			params: X
		});
	}
	teardownResource(X, Y) {
		return this.request({
			method: "ui/resource-teardown",
			params: X
		}, S, Y);
	}
	sendResourceTeardown = this.teardownResource;
	callTool(X, Y) {
		return this.request({
			method: "tools/call",
			params: X
		}, CallToolResultSchema, Y);
	}
	listTools(X, Y) {
		return this.request({
			method: "tools/list",
			params: X
		}, ListToolsResultSchema, Y);
	}
	async connect(X) {
		if (this.transport) throw Error("AppBridge is already connected. Call close() before connecting again.");
		if (this._initializedReceived = !1, this._client) {
			let Y = this._client.getServerCapabilities();
			if (!Y) throw Error("Client server capabilities not available");
			if (Y.tools) {
				if (this.oncalltool = async (Z, $) => {
					return this._client.request({
						method: "tools/call",
						params: Z
					}, CallToolResultSchema, { signal: $.signal });
				}, Y.tools.listChanged) this._client.setNotificationHandler(ToolListChangedNotificationSchema, (Z) => this.sendToolListChanged(Z.params));
			}
			if (Y.resources) {
				if (this.onlistresources = async (Z, $) => {
					return this._client.request({
						method: "resources/list",
						params: Z
					}, ListResourcesResultSchema, { signal: $.signal });
				}, this.onlistresourcetemplates = async (Z, $) => {
					return this._client.request({
						method: "resources/templates/list",
						params: Z
					}, ListResourceTemplatesResultSchema, { signal: $.signal });
				}, this.onreadresource = async (Z, $) => {
					return this._client.request({
						method: "resources/read",
						params: Z
					}, ReadResourceResultSchema, { signal: $.signal });
				}, Y.resources.listChanged) this._client.setNotificationHandler(ResourceListChangedNotificationSchema, (Z) => this.sendResourceListChanged(Z.params));
			}
			if (Y.prompts) {
				if (this.onlistprompts = async (Z, $) => {
					return this._client.request({
						method: "prompts/list",
						params: Z
					}, ListPromptsResultSchema, { signal: $.signal });
				}, Y.prompts.listChanged) this._client.setNotificationHandler(PromptListChangedNotificationSchema, (Z) => this.sendPromptListChanged(Z.params));
			}
		}
		return super.connect(X);
	}
};
function GX(X, Y) {
	return JSON.stringify(X) === JSON.stringify(Y);
}

//#endregion
//#region src/client/csp.ts
/** True for the loopback hosts a local dev server binds to (`127.0.0.0/8`, `localhost`, `::1`). */
function isLoopbackHost(host) {
	const cleanHost = host.toLowerCase().replace(/^\[|\]$/g, "");
	if (cleanHost === "localhost" || cleanHost === "::1") return true;
	const ipv4Match = cleanHost.match(/^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	return !!ipv4Match && ipv4Match.slice(1).every((octet) => Number(octet) <= 255);
}
function isPrivateOrLoopbackHost(host) {
	const cleanHost = host.toLowerCase().replace(/^\[|\]$/g, "");
	if (isLoopbackHost(cleanHost) || cleanHost === "0.0.0.0") return true;
	if (cleanHost.startsWith("fe80:")) return true;
	const ipv4Match = cleanHost.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	if (ipv4Match) {
		const [, o1, o2, o3, o4] = ipv4Match.map(Number);
		if (o1 > 255 || o2 > 255 || o3 > 255 || o4 > 255) return true;
		if (o1 === 10) return true;
		if (o1 === 172 && o2 >= 16 && o2 <= 31) return true;
		if (o1 === 192 && o2 === 168) return true;
		if (o1 === 169 && o2 === 254) return true;
		if (o1 === 0) return true;
	}
	return false;
}
const DOMAIN_PATTERN = /^([a-zA-Z0-9][-a-zA-Z0-9]*\.)+[a-zA-Z]{2,}$/;
const PUBLIC_IPV4_PATTERN = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
/**
* Sanitizes the `_meta.ui.csp` / permission declarations of an MCP App into
* CSP sources.
*
* Plain `http:`/`ws:` sources are allowed only for loopback hosts, because a local
* dev server (Vite, for example) serves its module graph over plain HTTP while
* the app itself has to stay under the host-injected CSP. Loopback is exempt
* from mixed-content blocking, so this cannot downgrade a public origin;
* every other private/link-local host is still rejected. Nothing else about
* the policy changes: no wildcards, no schemes other than http(s)/ws(s), no
* paths, no injection-shaped input.
*/
function sanitizeDomains(rawDomains) {
	if (!Array.isArray(rawDomains)) return [];
	return rawDomains.filter((d$1) => typeof d$1 === "string").map((d$1) => d$1.trim()).filter((d$1) => {
		if (d$1 === "*" || d$1.includes(";") || d$1.includes(" ") || d$1.includes("<!--") || d$1.includes("-->")) return false;
		const schemeMatch = /^(http|https|wss|ws):\/\//i.exec(d$1);
		const scheme = schemeMatch?.[1]?.toLowerCase();
		const hostWithPort = schemeMatch ? d$1.slice(schemeMatch[0].length) : d$1;
		if (hostWithPort.includes("://")) return false;
		if (hostWithPort.includes("/")) return false;
		let host;
		if (hostWithPort.startsWith("[")) {
			const close = hostWithPort.indexOf("]");
			if (close < 0) return false;
			host = hostWithPort.slice(0, close + 1);
			const rest = hostWithPort.slice(close + 1);
			if (rest !== "" && !/^:\d{1,5}$/.test(rest)) return false;
		} else {
			const parts = hostWithPort.split(":");
			if (parts.length > 2) return false;
			if (parts.length === 2 && !/^\d{1,5}$/.test(parts[1])) return false;
			host = parts[0];
		}
		if (scheme === "http" || scheme === "ws") return isLoopbackHost(host);
		if (isPrivateOrLoopbackHost(host)) return false;
		const hostToCheck = host.startsWith("*.") ? host.slice(2) : host;
		return DOMAIN_PATTERN.test(hostToCheck) || PUBLIC_IPV4_PATTERN.test(hostToCheck);
	});
}
function buildDynamicCsp(csp, permissions) {
	const resourceDomains = [...sanitizeDomains(csp?.resourceDomains), ...sanitizeDomains(permissions?.resourceDomains)];
	const connectDomains = [...sanitizeDomains(csp?.connectDomains), ...sanitizeDomains(permissions?.connectDomains)];
	const frameDomains = [...sanitizeDomains(csp?.frameDomains), ...sanitizeDomains(permissions?.frameDomains)];
	const resourceStr = resourceDomains.length > 0 ? ` ${resourceDomains.join(" ")}` : "";
	const connectStr = connectDomains.length > 0 ? ` 'self' data: blob: ${connectDomains.join(" ")}` : " 'self' data: blob:";
	const frameStr = frameDomains.length > 0 ? ` ${frameDomains.join(" ")}` : " 'none'";
	return [
		"default-src 'none'",
		`script-src 'unsafe-inline' 'unsafe-eval' blob: data:${resourceStr}`.trim(),
		`style-src 'unsafe-inline' blob: data:${resourceStr}`.trim(),
		`img-src data: blob:${resourceStr}`.trim(),
		`font-src data: blob:${resourceStr}`.trim(),
		`media-src data: blob:${resourceStr}`.trim(),
		`connect-src${connectStr}`.trim(),
		`frame-src${frameStr}`.trim(),
		`worker-src blob: data:`,
		"base-uri 'none'",
		"form-action 'none'"
	].join("; ");
}
/** Id and rules of the host stylesheet injected into every app document. */
const HOST_STYLE_ID = "mcp-apps-host-styles";
/**
* The card's height is carried by the iframe, so scrollbars inside the app are
* chrome without a purpose: the wheel and trackpad still scroll the content.
*/
const HOST_STYLE_CSS = "html,body,*{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{width:0;height:0}";
function withContentSecurityPolicy(html, csp, permissions) {
	const policy = buildDynamicCsp(csp, permissions);
	const metaTag = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">`;
	const styleTag = `<style id="${HOST_STYLE_ID}">${HOST_STYLE_CSS}</style>`;
	if (typeof DOMParser !== "undefined") {
		const doc = new DOMParser().parseFromString(html, "text/html");
		const meta$2 = doc.createElement("meta");
		meta$2.httpEquiv = "Content-Security-Policy";
		meta$2.content = policy;
		const style = doc.createElement("style");
		style.id = HOST_STYLE_ID;
		style.textContent = HOST_STYLE_CSS;
		if (doc.head.firstChild) {
			doc.head.insertBefore(meta$2, doc.head.firstChild);
			doc.head.insertBefore(style, meta$2.nextSibling);
		} else {
			doc.head.appendChild(meta$2);
			doc.head.appendChild(style);
		}
		return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
	}
	const prefix = metaTag + styleTag;
	const doctypeMatch = html.match(/^\s*<!doctype[^>]*>/i);
	if (doctypeMatch) {
		const [doctype] = doctypeMatch;
		return html.slice(0, doctype.length) + prefix + html.slice(doctype.length);
	}
	return prefix + html;
}
function escapeAttribute(value) {
	return value.replaceAll("&", "&amp;").replaceAll("\"", "&quot;");
}

//#endregion
//#region src/client/open-link.ts
const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);
const MAX_URL_LENGTH = 4096;
/**
* Validates a URL an MCP App asked the host to open (`ui/open-link`).
*
* Only `http`/`https` reach the OS browser: `javascript:`, `data:`, `file:`,
* and custom application schemes are refused, as are URLs carrying embedded
* credentials (the app must not smuggle a login URL that looks like another
* site). Returns `null` when the URL must not be opened.
*/
function toSafeExternalUrl(raw) {
	if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_URL_LENGTH) return null;
	let url;
	try {
		url = new URL(raw);
	} catch {
		return null;
	}
	if (!ALLOWED_PROTOCOLS.has(url.protocol)) return null;
	if (url.username !== "" || url.password !== "") return null;
	return url.toString();
}
/**
* Default opener.
*
* Opens the actual URL rather than `about:blank`: DSH Desktop's Electron main
* process intercepts http(s) window-open requests and hands them to the OS
* browser, while denying an in-app window (the renderer therefore receives
* `null`). Opening `about:blank` is ignored by that handler, which made every
* View link look blocked on Desktop. In a normal browser a successful open
* returns the new window, whose `opener` we sever immediately.
*/
function openInNewWindow(url) {
	const handle = window.open(url, "_blank");
	if (!handle) return null;
	try {
		handle.opener = null;
	} catch {}
	return handle;
}
/** DSH Desktop runs in Electron, where the main-process window-open handler opens http(s) URLs externally. */
function isDesktopRenderer() {
	try {
		if (typeof window !== "undefined" && "dshDesktop" in window) return true;
		return typeof navigator !== "undefined" && /\bElectron\//i.test(navigator.userAgent);
	} catch {
		return false;
	}
}
/**
* Opens an already-validated URL in a new browser tab and reports whether the
* browser accepted it. A `null`/`undefined` return from the opener means a
* popup blocker refused the open — except in DSH Desktop, where the handler
* always denies the in-app window after opening the URL externally. The caller
* reports `isError` on failure so the host can offer a manual fallback link.
*/
function openExternalUrl(url, open$1 = openInNewWindow, desktop = isDesktopRenderer()) {
	try {
		const handle = open$1(url);
		if (handle !== null && handle !== void 0) return true;
		return desktop;
	} catch {
		return false;
	}
}

//#endregion
//#region src/client/locales/en.ts
/**
* UI dictionaries for the MCP Apps host bundle.
*
* `en` is the source of truth: every other locale is typed against it, so a
* missing key is a compile error instead of a silent fallback.
*/
const en = {
	"connectors.pageLabel": "MCP Servers",
	"connectors.tableLabel": "MCP servers",
	"connectors.search.placeholder": "Search MCP servers…",
	"connectors.search.label": "Search MCP servers",
	"connectors.filter.group": "Filter by connection status",
	"connectors.filter.all": "All",
	"connectors.filter.connected": "Connected",
	"connectors.filter.attention": "Needs attention",
	"connectors.add": "+ Add",
	"connectors.importJson": "Import JSON",
	"connectors.importJson.hint": "Drop an mcp.json file on this page, or click Import JSON.",
	"connectors.importJson.dropTitle": "Drop mcp.json to import",
	"connectors.importJson.dropBody": "Remote servers only (streamableHttp / sse). Local stdio servers stay in cordis.patch.yml.",
	"connectors.importJson.importing": "Importing…",
	"connectors.importJson.summary": "Imported {created} server(s), updated {updated}, skipped {skipped}.",
	"connectors.importJson.dismiss": "Dismiss",
	"connectors.importJson.fileTooLarge": "The JSON file is too large (maximum 1 MB).",
	"connectors.importJson.singleFile": "Drop a single JSON file.",
	"connectors.importJson.fileReadError": "Could not read the file.",
	"connectors.importJson.invalidJson": "The file is not valid JSON.",
	"connectors.importJson.missingServers": "The JSON must contain a non-empty \"mcpServers\" object.",
	"connectors.importJson.error.invalidEntry": "{name}: entry must be a JSON object",
	"connectors.importJson.error.invalidName": "{name}: invalid name (use letters, digits, \"-\" or \"_\"; no \"__\" or trailing \"_\")",
	"connectors.importJson.error.duplicateName": "{name}: duplicate server name",
	"connectors.importJson.error.stdioNotSupported": "{name}: local stdio servers are not supported here; configure them in cordis.patch.yml",
	"connectors.importJson.error.unsupportedType": "{name}: unsupported server type \"{detail}\"",
	"connectors.importJson.error.missingUrl": "{name}: url is required",
	"connectors.importJson.error.invalidHeaders": "{name}: headers must be an object of string values",
	"connectors.importJson.error.invalidField": "{name}: invalid field \"{detail}\"",
	"connectors.importJson.error.invalidOAuth": "{name}: oauth must be true or an object",
	"connectors.importJson.error.importFailed": "{name}: {detail}",
	"connectors.loading": "Loading MCP servers…",
	"connectors.col.connector": "Connector",
	"connectors.col.type": "Type",
	"connectors.col.authorization": "Authorization",
	"connectors.col.status": "Status",
	"connectors.empty.none": "No MCP servers configured yet.",
	"connectors.emptyFiltered": "No MCP servers match your search or filter.",
	"connectors.auth.oauth": "OAuth",
	"connectors.auth.m2m": "M2M",
	"connectors.auth.header": "Header",
	"connectors.auth.none": "—",
	"connectors.row.toggleTools": "Toggle tools for {name}",
	"connectors.row.actions": "Actions for {name}",
	"connectors.row.running": "{count} running",
	"connectors.unnamed": "Unnamed connector",
	"connectors.type.web": "Web",
	"connectors.type.local": "Local",
	"connectors.type.custom": "Custom",
	"connectors.type.yamlAdvanced": "YAML (advanced)",
	"connectors.type.yaml": "YAML",
	"connectors.connect": "Connect",
	"connectors.connecting": "Connecting…",
	"connectors.reconnect": "Reconnect",
	"connectors.reconnecting": "Reconnecting…",
	"connectors.disconnect": "Disconnect",
	"connectors.disconnecting": "Disconnecting…",
	"connectors.viewTools": "View tools",
	"connectors.hideTools": "Hide tools",
	"connectors.edit": "Edit",
	"connectors.import": "Import to UI",
	"connectors.remove": "Remove",
	"connectors.removeBlocked": "Remove (YAML entry first)",
	"connectors.removeBlockedTitle": "Defined in cordis.patch.yml — delete that entry before removing it here",
	"connectors.remove.title": "Remove connector “{name}”?",
	"connectors.remove.body": "This will disconnect the server, remove its saved configuration, and clear any stored OAuth tokens.",
	"connectors.remove.yamlBody": "This connector is also defined in cordis.patch.yml, so it cannot be removed here: deleting only the UI copy would bring it back as a YAML server on the next start. Delete its cordis.patch.yml entry, then remove it.",
	"connectors.remove.yamlTitle": "Delete the cordis.patch.yml entry first",
	"connectors.removing": "Removing…",
	"connectors.cancel": "Cancel",
	"connectors.cancelling": "Cancelling…",
	"connectors.activeTasks": "Active tasks ({count})",
	"connectors.toolCount.one": "{count} tool",
	"connectors.toolCount.other": "{count} tools",
	"connectors.uiToolCount": " ({count} UI)",
	"connectors.invalidAuthorize": "Host returned an invalid authorize response",
	"tools.empty": "No tools exposed by this server.",
	"tools.filter.placeholder": "Filter tools…",
	"tools.filter.clear": "Clear tool filter",
	"tools.filter.group": "Filter tools by type",
	"tools.expandAll": "Expand all",
	"tools.collapseAll": "Collapse all",
	"tools.emptyFiltered": "No matching tools.",
	"tools.appPill": "App",
	"tools.namespace.general": "General",
	"tools.filter.model": "Model",
	"tools.filter.app": "App-only",
	"tools.filter.both": "Both",
	"tools.copy": "{name} — click to copy",
	"tools.showing": "Showing {shown} of {total}",
	"tools.showingAnnouncement": "Showing {shown} of {total} tools",
	"tools.copied": "Copied",
	"tools.copiedAnnouncement": "{name} copied to clipboard",
	"status.loading": "Loading MCP server status…",
	"status.empty": "No MCP servers configured.",
	"status.requiresAuth": "Requires Auth",
	"status.connectAccount": "Connect Account",
	"status.retry": "Retry",
	"status.retrying": "Retrying…",
	"status.connected": "Connected",
	"status.disconnected": "Disconnected",
	"status.m2mBadge": "M2M",
	"status.m2mUnauthed": "Authenticates with the OAuth client_credentials grant; no browser sign-in",
	"status.m2mAuthed": "Authenticated with the OAuth client_credentials grant",
	"status.expandTools": "Click to expand or collapse tool list",
	"status.cancelTask": "Cancel {name}",
	"status.taskFinished": "This task has already finished",
	"status.retryServer": "Retry connecting to {name}",
	"elicitation.title.url": "Authorization requested",
	"elicitation.title.form": "Server needs input",
	"elicitation.openLink": "Open link",
	"elicitation.openLinkContinue": "Open link & continue",
	"elicitation.finished": "I've finished",
	"elicitation.submit": "Submit",
	"elicitation.sending": "Sending…",
	"elicitation.newTab": "This link will open in a new tab:",
	"elicitation.confirmation": "The server requests confirmation.",
	"elicitation.select": "Select an option…",
	"elicitation.stepOfN": "{current} of {total}",
	"elicitation.origin": "Origin: {origin}",
	"elicitation.decline": "Decline",
	"elicitation.cancel": "Cancel",
	"addConnector.add": "Add custom connector",
	"addConnector.edit": "Edit {name}",
	"addConnector.close": "Close modal",
	"addConnector.name": "Name",
	"addConnector.nameHint": "Used as the unique connector identifier in tool names.",
	"addConnector.namePlaceholder": "e.g. Linear",
	"addConnector.displayNamePlaceholder": "e.g. 宏景测试",
	"addConnector.displayNameHint": "Shown in the connector list and dialog. Leave blank to show “Unnamed connector”.",
	"addConnector.url": "MCP server URL",
	"addConnector.urlPlaceholder": "https://mcp.example.com/mcp",
	"addConnector.urlHint": "Use https:// (http://localhost is allowed for a local server).",
	"addConnector.authentication": "Authentication",
	"addConnector.auth.none": "None",
	"addConnector.auth.header": "Bearer token / Custom headers",
	"addConnector.auth.oauthDcr": "OAuth (Dynamic registration)",
	"addConnector.auth.oauthStatic": "OAuth (Static client)",
	"addConnector.auth.oauthM2m": "OAuth (Client credentials / M2M)",
	"addConnector.originChanged": "URL origin changed — saving will clear the existing credentials.",
	"addConnector.headers.label": "Request headers",
	"addConnector.headers.labelOauth": "Request headers (sent to the MCP server; also used by its OAuth flow)",
	"addConnector.headers.add": "+ Add header",
	"addConnector.headers.namePlaceholder": "Authorization",
	"addConnector.headers.valuePlaceholder": "Bearer …",
	"addConnector.headers.name": "Header name",
	"addConnector.headers.value": "Header value",
	"addConnector.headers.masked": "•••••••• (unchanged)",
	"addConnector.headers.showValue": "Show value for header {name}",
	"addConnector.headers.hideValue": "Hide value for header {name}",
	"addConnector.headers.remove": "Remove header {name}",
	"addConnector.forward": "Send these headers to the authorization server too — only needed when it runs on a different origin than the MCP server (for example a shared SSO host).",
	"addConnector.clientId": "Client ID",
	"addConnector.clientSecret": "Client Secret",
	"addConnector.optional": " (optional)",
	"addConnector.scopes": "Scopes (optional)",
	"addConnector.scopesPlaceholder": "read write",
	"addConnector.transport": "Transport",
	"addConnector.transport.streamable": "Streamable HTTP",
	"addConnector.transport.sse": "SSE (legacy)",
	"addConnector.timeout": "Tool call timeout (ms)",
	"addConnector.timeoutPlaceholder": "30000 (default)",
	"addConnector.appCalls": "App tool calls",
	"addConnector.appCalls.deny": "Deny (blocked)",
	"addConnector.appCalls.approve": "Approve (prompt per call)",
	"addConnector.appCalls.allow": "Allow (no prompt)",
	"addConnector.appMessages": "App messages to the agent",
	"addConnector.appMessages.approve": "Approve (ask first)",
	"addConnector.appMessages.allow": "Allow (no prompt)",
	"addConnector.appMessages.deny": "Deny (block)",
	"addConnector.elicitation": "Server questions (elicitation)",
	"addConnector.elicitation.form": "Form (shown in DSH)",
	"addConnector.elicitation.deny": "Deny (block)",
	"addConnector.retries": "Reconnect attempts",
	"addConnector.retriesPlaceholder": "5 (default)",
	"addConnector.enableTasks": "Enable MCP Tasks",
	"addConnector.checking": "Checking…",
	"addConnector.advanced": "Advanced",
	"addConnector.continue": "Continue",
	"addConnector.back": "Back",
	"addConnector.cancel": "Cancel",
	"addConnector.save": "Save",
	"addConnector.saving": "Saving…",
	"addConnector.submitAdd": "Add",
	"addConnector.error.name": "Enter a valid connector name (letters, digits, \"-\" or \"_\", no \"__\" or trailing \"_\")",
	"addConnector.error.url": "MCP server URL is required",
	"addConnector.error.timeout": "Tool call timeout must be a positive number of milliseconds",
	"addConnector.error.retries": "Reconnect attempts must be zero or a positive number",
	"addConnector.error.headers": "Enter at least one header or Bearer token",
	"addConnector.error.clientId": "OAuth Client ID is required",
	"addConnector.error.clientSecret": "OAuth Client Secret is required for machine-to-machine (client_credentials)",
	"addConnector.probeFailed": "Could not auto-detect server configuration. You can configure transport and authentication manually.",
	"view.expand": "Click to expand or collapse MCP App",
	"view.collapse": "Collapse ▲",
	"view.expandLabel": "Expand ▼",
	"view.openLinkBlocked": "Could not open the link automatically.",
	"view.openLinkManual": "Open link",
	"view.navigationDisabled": "Navigation inside the MCP App iframe is disabled",
	"view.waitingResult": "Waiting for MCP App result…",
	"view.loadingApp": "Loading MCP App…"
};

//#endregion
//#region src/client/locales/zh.ts
/** 简体中文 */
const zh = {
	"connectors.pageLabel": "MCP 服务器",
	"connectors.tableLabel": "MCP 服务器",
	"connectors.search.placeholder": "搜索 MCP 服务器…",
	"connectors.search.label": "搜索 MCP 服务器",
	"connectors.filter.group": "按连接状态筛选",
	"connectors.filter.all": "全部",
	"connectors.filter.connected": "已连接",
	"connectors.filter.attention": "需要处理",
	"connectors.add": "+ 添加",
	"connectors.importJson": "导入 JSON",
	"connectors.importJson.hint": "把 mcp.json 拖到此页面，或点击“导入 JSON”。",
	"connectors.importJson.dropTitle": "松开导入 mcp.json",
	"connectors.importJson.dropBody": "仅导入远程服务器（streamableHttp / sse）；本地 stdio 服务器请继续在 cordis.patch.yml 中配置。",
	"connectors.importJson.importing": "正在导入…",
	"connectors.importJson.summary": "新增 {created} 个服务器，更新 {updated} 个，跳过 {skipped} 个。",
	"connectors.importJson.dismiss": "关闭",
	"connectors.importJson.fileTooLarge": "JSON 文件太大（最大 1 MB）。",
	"connectors.importJson.singleFile": "请只拖入一个 JSON 文件。",
	"connectors.importJson.fileReadError": "无法读取文件。",
	"connectors.importJson.invalidJson": "文件不是有效的 JSON。",
	"connectors.importJson.missingServers": "JSON 必须包含非空的 \"mcpServers\" 对象。",
	"connectors.importJson.error.invalidEntry": "{name}：条目必须是 JSON 对象",
	"connectors.importJson.error.invalidName": "{name}：名称无效（只能使用字母、数字、\"-\" 或 \"_\"；不能包含 \"__\" 或以 \"_\" 结尾）",
	"connectors.importJson.error.duplicateName": "{name}：文件内服务器名称重复",
	"connectors.importJson.error.stdioNotSupported": "{name}：此处不支持本地 stdio 服务器，请在 cordis.patch.yml 中配置",
	"connectors.importJson.error.unsupportedType": "{name}：不支持的服务器类型 \"{detail}\"",
	"connectors.importJson.error.missingUrl": "{name}：缺少 url",
	"connectors.importJson.error.invalidHeaders": "{name}：headers 必须是字符串键值对象",
	"connectors.importJson.error.invalidField": "{name}：字段 \"{detail}\" 无效",
	"connectors.importJson.error.invalidOAuth": "{name}：oauth 必须为 true 或对象",
	"connectors.importJson.error.importFailed": "{name}：{detail}",
	"connectors.loading": "正在加载 MCP 服务器…",
	"connectors.col.connector": "连接器",
	"connectors.col.type": "类型",
	"connectors.col.authorization": "授权",
	"connectors.col.status": "状态",
	"connectors.empty.none": "尚未配置 MCP 服务器。",
	"connectors.emptyFiltered": "没有符合搜索或筛选条件的 MCP 服务器。",
	"connectors.auth.oauth": "OAuth",
	"connectors.auth.m2m": "M2M",
	"connectors.auth.header": "请求头",
	"connectors.auth.none": "—",
	"connectors.row.toggleTools": "展开 {name} 的工具",
	"connectors.row.actions": "{name} 的操作",
	"connectors.row.running": "{count} 个运行中",
	"connectors.unnamed": "未命名连接器",
	"connectors.type.web": "远程",
	"connectors.type.local": "本地",
	"connectors.type.custom": "自定义",
	"connectors.type.yamlAdvanced": "YAML（高级）",
	"connectors.type.yaml": "YAML",
	"connectors.connect": "连接",
	"connectors.connecting": "正在连接…",
	"connectors.reconnect": "重新连接",
	"connectors.reconnecting": "正在重新连接…",
	"connectors.disconnect": "断开连接",
	"connectors.disconnecting": "正在断开…",
	"connectors.viewTools": "查看工具",
	"connectors.hideTools": "隐藏工具",
	"connectors.edit": "编辑",
	"connectors.import": "导入到 UI",
	"connectors.remove": "移除",
	"connectors.removeBlocked": "移除（需先删 YAML 条目）",
	"connectors.removeBlockedTitle": "已在 cordis.patch.yml 中定义——请先删除该条目再在此移除",
	"connectors.remove.title": "移除连接器“{name}”？",
	"connectors.remove.body": "将断开该服务器的连接、删除其保存的配置，并清除已存储的 OAuth 令牌。",
	"connectors.remove.yamlBody": "该连接器同时定义在 cordis.patch.yml 中，因此无法在此移除：只删 UI 副本的话，下次启动会作为 YAML 服务器重新出现。请先删除它的 cordis.patch.yml 条目，再移除。",
	"connectors.remove.yamlTitle": "请先删除 cordis.patch.yml 中的条目",
	"connectors.removing": "正在移除…",
	"connectors.cancel": "取消",
	"connectors.cancelling": "正在取消…",
	"connectors.activeTasks": "进行中的任务（{count}）",
	"connectors.toolCount.one": "{count} 个工具",
	"connectors.toolCount.other": "{count} 个工具",
	"connectors.uiToolCount": "（{count} 个 UI）",
	"connectors.invalidAuthorize": "宿主返回了无效的授权响应",
	"tools.empty": "该服务器未暴露任何工具。",
	"tools.filter.placeholder": "筛选工具…",
	"tools.filter.clear": "清除工具筛选",
	"tools.filter.group": "按类型筛选工具",
	"tools.expandAll": "全部展开",
	"tools.collapseAll": "全部折叠",
	"tools.emptyFiltered": "没有匹配的工具。",
	"tools.appPill": "App",
	"tools.namespace.general": "通用",
	"tools.filter.model": "模型",
	"tools.filter.app": "仅 App",
	"tools.filter.both": "两者",
	"tools.copy": "{name} — 点击复制",
	"tools.showing": "显示 {shown} / {total}",
	"tools.showingAnnouncement": "显示 {shown} / {total} 个工具",
	"tools.copied": "已复制",
	"tools.copiedAnnouncement": "{name} 已复制到剪贴板",
	"status.loading": "正在加载 MCP 服务器状态…",
	"status.empty": "尚未配置 MCP 服务器。",
	"status.requiresAuth": "需要授权",
	"status.connectAccount": "连接账号",
	"status.retry": "重试",
	"status.retrying": "正在重试…",
	"status.connected": "已连接",
	"status.disconnected": "未连接",
	"status.m2mBadge": "M2M",
	"status.m2mUnauthed": "使用 OAuth client_credentials 授权，无需浏览器登录",
	"status.m2mAuthed": "已使用 OAuth client_credentials 授权",
	"status.expandTools": "点击展开或折叠工具列表",
	"status.cancelTask": "取消 {name}",
	"status.taskFinished": "该任务已结束",
	"status.retryServer": "重新连接 {name}",
	"elicitation.title.url": "请求授权",
	"elicitation.title.form": "服务器需要输入",
	"elicitation.openLink": "打开链接",
	"elicitation.openLinkContinue": "打开链接并继续",
	"elicitation.finished": "我已经完成",
	"elicitation.submit": "提交",
	"elicitation.sending": "正在发送…",
	"elicitation.newTab": "该链接将在新标签页中打开：",
	"elicitation.confirmation": "该服务器请求确认。",
	"elicitation.select": "请选择…",
	"elicitation.stepOfN": "第 {current} 个，共 {total} 个",
	"elicitation.origin": "来源：{origin}",
	"elicitation.decline": "拒绝",
	"elicitation.cancel": "取消",
	"addConnector.add": "添加自定义连接器",
	"addConnector.edit": "编辑 {name}",
	"addConnector.close": "关闭弹窗",
	"addConnector.name": "名称",
	"addConnector.nameHint": "用作工具名中的唯一连接器标识。",
	"addConnector.namePlaceholder": "例如 Linear",
	"addConnector.displayNamePlaceholder": "例如：宏景测试",
	"addConnector.displayNameHint": "用于在连接器和弹窗中显示；留空则显示“未命名连接器”。",
	"addConnector.url": "MCP 服务器地址",
	"addConnector.urlPlaceholder": "https://mcp.example.com/mcp",
	"addConnector.urlHint": "请使用 https://（本地服务器可用 http://localhost）。",
	"addConnector.authentication": "认证方式",
	"addConnector.auth.none": "无",
	"addConnector.auth.header": "Bearer 令牌 / 自定义请求头",
	"addConnector.auth.oauthDcr": "OAuth（动态注册）",
	"addConnector.auth.oauthStatic": "OAuth（静态客户端）",
	"addConnector.auth.oauthM2m": "OAuth（客户端凭据 / M2M）",
	"addConnector.originChanged": "URL 源已变更——保存时将清除现有凭据。",
	"addConnector.headers.label": "请求头",
	"addConnector.headers.labelOauth": "请求头（发送到 MCP 服务器，其 OAuth 流程也会使用）",
	"addConnector.headers.add": "+ 添加请求头",
	"addConnector.headers.namePlaceholder": "Authorization",
	"addConnector.headers.valuePlaceholder": "Bearer …",
	"addConnector.headers.name": "请求头名称",
	"addConnector.headers.value": "请求头值",
	"addConnector.headers.masked": "••••••••（保持不变）",
	"addConnector.headers.showValue": "显示请求头 {name} 的值",
	"addConnector.headers.hideValue": "隐藏请求头 {name} 的值",
	"addConnector.headers.remove": "移除请求头 {name}",
	"addConnector.forward": "同时把这些请求头发送给授权服务器——仅当授权服务器与 MCP 服务器不同源时（例如共享的 SSO 主机）才需要。",
	"addConnector.clientId": "Client ID",
	"addConnector.clientSecret": "Client Secret",
	"addConnector.optional": "（可选）",
	"addConnector.scopes": "Scopes（可选）",
	"addConnector.scopesPlaceholder": "read write",
	"addConnector.transport": "传输方式",
	"addConnector.transport.streamable": "Streamable HTTP",
	"addConnector.transport.sse": "SSE（旧版）",
	"addConnector.timeout": "工具调用超时（毫秒）",
	"addConnector.timeoutPlaceholder": "30000（默认）",
	"addConnector.appCalls": "App 工具调用",
	"addConnector.appCalls.deny": "拒绝（阻止）",
	"addConnector.appCalls.approve": "批准（每次调用都询问）",
	"addConnector.appCalls.allow": "允许（不再询问）",
	"addConnector.appMessages": "App 发送给智能体的消息",
	"addConnector.appMessages.approve": "批准（先询问）",
	"addConnector.appMessages.allow": "允许（不再询问）",
	"addConnector.appMessages.deny": "拒绝（阻止）",
	"addConnector.elicitation": "服务器提问（elicitation）",
	"addConnector.elicitation.form": "表单（在 DSH 内显示）",
	"addConnector.elicitation.deny": "拒绝（阻止）",
	"addConnector.retries": "重连尝试次数",
	"addConnector.retriesPlaceholder": "5（默认）",
	"addConnector.enableTasks": "启用 MCP Tasks",
	"addConnector.checking": "正在检查…",
	"addConnector.advanced": "高级",
	"addConnector.continue": "继续",
	"addConnector.back": "返回",
	"addConnector.cancel": "取消",
	"addConnector.save": "保存",
	"addConnector.saving": "正在保存…",
	"addConnector.submitAdd": "添加",
	"addConnector.error.name": "请输入有效的连接器名称（字母、数字、\"-\" 或 \"_\"，不能包含 \"__\" 或以 \"_\" 结尾）",
	"addConnector.error.url": "MCP 服务器地址不能为空",
	"addConnector.error.timeout": "工具调用超时必须是正整数毫秒数",
	"addConnector.error.retries": "重连次数必须是 0 或正整数",
	"addConnector.error.headers": "请至少填写一个请求头或 Bearer 令牌",
	"addConnector.error.clientId": "OAuth Client ID 不能为空",
	"addConnector.error.clientSecret": "机器对机器（client_credentials）模式必须填写 OAuth Client Secret",
	"addConnector.probeFailed": "无法自动识别服务器配置，你可以手动设置传输方式和认证方式。",
	"view.expand": "点击展开或折叠 MCP App",
	"view.collapse": "收起 ▲",
	"view.expandLabel": "展开 ▼",
	"view.openLinkBlocked": "无法自动打开链接。",
	"view.openLinkManual": "手动打开链接",
	"view.navigationDisabled": "MCP App iframe 内的页面跳转已被禁用",
	"view.waitingResult": "等待 MCP App 结果…",
	"view.loadingApp": "正在加载 MCP App…"
};

//#endregion
//#region src/client/locales/zh-TW.ts
/** 繁體中文（台灣用語） */
const zhTW = {
	"connectors.pageLabel": "MCP 伺服器",
	"connectors.tableLabel": "MCP 伺服器",
	"connectors.search.placeholder": "搜尋 MCP 伺服器…",
	"connectors.search.label": "搜尋 MCP 伺服器",
	"connectors.filter.group": "依連線狀態篩選",
	"connectors.filter.all": "全部",
	"connectors.filter.connected": "已連線",
	"connectors.filter.attention": "需要處理",
	"connectors.add": "+ 新增",
	"connectors.importJson": "匯入 JSON",
	"connectors.importJson.hint": "把 mcp.json 拖到此頁面，或點擊「匯入 JSON」。",
	"connectors.importJson.dropTitle": "鬆開匯入 mcp.json",
	"connectors.importJson.dropBody": "僅匯入遠端伺服器（streamableHttp / sse）；本機 stdio 伺服器請繼續在 cordis.patch.yml 中設定。",
	"connectors.importJson.importing": "正在匯入…",
	"connectors.importJson.summary": "新增 {created} 個伺服器，更新 {updated} 個，略過 {skipped} 個。",
	"connectors.importJson.dismiss": "關閉",
	"connectors.importJson.fileTooLarge": "JSON 檔案太大（最大 1 MB）。",
	"connectors.importJson.singleFile": "請只拖入一個 JSON 檔案。",
	"connectors.importJson.fileReadError": "無法讀取檔案。",
	"connectors.importJson.invalidJson": "檔案不是有效的 JSON。",
	"connectors.importJson.missingServers": "JSON 必須包含非空的 \"mcpServers\" 物件。",
	"connectors.importJson.error.invalidEntry": "{name}：項目必須是 JSON 物件",
	"connectors.importJson.error.invalidName": "{name}：名稱無效（只能使用字母、數字、\"-\" 或 \"_\"；不能包含 \"__\" 或以 \"_\" 結尾）",
	"connectors.importJson.error.duplicateName": "{name}：檔案內伺服器名稱重複",
	"connectors.importJson.error.stdioNotSupported": "{name}：此處不支援本機 stdio 伺服器，請在 cordis.patch.yml 中設定",
	"connectors.importJson.error.unsupportedType": "{name}：不支援的伺服器類型 \"{detail}\"",
	"connectors.importJson.error.missingUrl": "{name}：缺少 url",
	"connectors.importJson.error.invalidHeaders": "{name}：headers 必須是字串鍵值物件",
	"connectors.importJson.error.invalidField": "{name}：欄位 \"{detail}\" 無效",
	"connectors.importJson.error.invalidOAuth": "{name}：oauth 必須為 true 或物件",
	"connectors.importJson.error.importFailed": "{name}：{detail}",
	"connectors.loading": "正在載入 MCP 伺服器…",
	"connectors.col.connector": "連接器",
	"connectors.col.type": "類型",
	"connectors.col.authorization": "授權",
	"connectors.col.status": "狀態",
	"connectors.empty.none": "尚未設定 MCP 伺服器。",
	"connectors.emptyFiltered": "沒有符合搜尋或篩選條件的 MCP 伺服器。",
	"connectors.auth.oauth": "OAuth",
	"connectors.auth.m2m": "M2M",
	"connectors.auth.header": "請求標頭",
	"connectors.auth.none": "—",
	"connectors.row.toggleTools": "展開 {name} 的工具",
	"connectors.row.actions": "{name} 的操作",
	"connectors.row.running": "{count} 個執行中",
	"connectors.unnamed": "未命名連接器",
	"connectors.type.web": "遠端",
	"connectors.type.local": "本機",
	"connectors.type.custom": "自訂",
	"connectors.type.yamlAdvanced": "YAML（進階）",
	"connectors.type.yaml": "YAML",
	"connectors.connect": "連線",
	"connectors.connecting": "正在連線…",
	"connectors.reconnect": "重新連線",
	"connectors.reconnecting": "正在重新連線…",
	"connectors.disconnect": "中斷連線",
	"connectors.disconnecting": "正在中斷…",
	"connectors.viewTools": "檢視工具",
	"connectors.hideTools": "隱藏工具",
	"connectors.edit": "編輯",
	"connectors.import": "匯入至 UI",
	"connectors.remove": "移除",
	"connectors.removeBlocked": "移除（需先刪 YAML 項目）",
	"connectors.removeBlockedTitle": "已在 cordis.patch.yml 中定義——請先刪除該項目再在此移除",
	"connectors.remove.title": "移除連接器「{name}」？",
	"connectors.remove.body": "將中斷此伺服器的連線、刪除已儲存的設定，並清除已儲存的 OAuth 權杖。",
	"connectors.remove.yamlBody": "此連接器同時定義在 cordis.patch.yml 中，因此無法在此移除：只刪除 UI 副本的話，下次啟動會以 YAML 伺服器重新出現。請先刪除它的 cordis.patch.yml 項目，再移除。",
	"connectors.remove.yamlTitle": "請先刪除 cordis.patch.yml 中的項目",
	"connectors.removing": "正在移除…",
	"connectors.cancel": "取消",
	"connectors.cancelling": "正在取消…",
	"connectors.activeTasks": "進行中的任務（{count}）",
	"connectors.toolCount.one": "{count} 個工具",
	"connectors.toolCount.other": "{count} 個工具",
	"connectors.uiToolCount": "（{count} 個 UI）",
	"connectors.invalidAuthorize": "宿主傳回了無效的授權回應",
	"tools.empty": "此伺服器未公開任何工具。",
	"tools.filter.placeholder": "篩選工具…",
	"tools.filter.clear": "清除工具篩選",
	"tools.filter.group": "依類型篩選工具",
	"tools.expandAll": "全部展開",
	"tools.collapseAll": "全部摺疊",
	"tools.emptyFiltered": "沒有符合的工具。",
	"tools.appPill": "App",
	"tools.namespace.general": "一般",
	"tools.filter.model": "模型",
	"tools.filter.app": "僅 App",
	"tools.filter.both": "兩者",
	"tools.copy": "{name} — 點擊複製",
	"tools.showing": "顯示 {shown} / {total}",
	"tools.showingAnnouncement": "顯示 {shown} / {total} 個工具",
	"tools.copied": "已複製",
	"tools.copiedAnnouncement": "{name} 已複製到剪貼簿",
	"status.loading": "正在載入 MCP 伺服器狀態…",
	"status.empty": "尚未設定 MCP 伺服器。",
	"status.requiresAuth": "需要授權",
	"status.connectAccount": "連結帳號",
	"status.retry": "重試",
	"status.retrying": "正在重試…",
	"status.connected": "已連線",
	"status.disconnected": "未連線",
	"status.m2mBadge": "M2M",
	"status.m2mUnauthed": "使用 OAuth client_credentials 授權，無需瀏覽器登入",
	"status.m2mAuthed": "已使用 OAuth client_credentials 授權",
	"status.expandTools": "點擊展開或摺疊工具清單",
	"status.cancelTask": "取消 {name}",
	"status.taskFinished": "此任務已結束",
	"status.retryServer": "重新連線 {name}",
	"elicitation.title.url": "請求授權",
	"elicitation.title.form": "伺服器需要輸入",
	"elicitation.openLink": "開啟連結",
	"elicitation.openLinkContinue": "開啟連結並繼續",
	"elicitation.finished": "我已經完成",
	"elicitation.submit": "送出",
	"elicitation.sending": "正在傳送…",
	"elicitation.newTab": "此連結將在新分頁中開啟：",
	"elicitation.confirmation": "此伺服器要求確認。",
	"elicitation.select": "請選擇…",
	"elicitation.stepOfN": "第 {current} 個，共 {total} 個",
	"elicitation.origin": "來源：{origin}",
	"elicitation.decline": "拒絕",
	"elicitation.cancel": "取消",
	"addConnector.add": "新增自訂連接器",
	"addConnector.edit": "編輯 {name}",
	"addConnector.close": "關閉彈窗",
	"addConnector.name": "名稱",
	"addConnector.nameHint": "做為工具名稱中的唯一連接器識別。",
	"addConnector.namePlaceholder": "例如 Linear",
	"addConnector.displayNamePlaceholder": "例如：宏景測試",
	"addConnector.displayNameHint": "用於在連接器與對話框中顯示；留空則顯示「未命名連接器」。",
	"addConnector.url": "MCP 伺服器網址",
	"addConnector.urlPlaceholder": "https://mcp.example.com/mcp",
	"addConnector.urlHint": "請使用 https://（本機伺服器可用 http://localhost）。",
	"addConnector.authentication": "驗證方式",
	"addConnector.auth.none": "無",
	"addConnector.auth.header": "Bearer 權杖 / 自訂請求標頭",
	"addConnector.auth.oauthDcr": "OAuth（動態註冊）",
	"addConnector.auth.oauthStatic": "OAuth（靜態用戶端）",
	"addConnector.auth.oauthM2m": "OAuth（用戶端憑證 / M2M）",
	"addConnector.originChanged": "網址來源已變更——儲存時將清除現有憑證。",
	"addConnector.headers.label": "請求標頭",
	"addConnector.headers.labelOauth": "請求標頭（傳送至 MCP 伺服器，其 OAuth 流程也會使用）",
	"addConnector.headers.add": "+ 新增請求標頭",
	"addConnector.headers.namePlaceholder": "Authorization",
	"addConnector.headers.valuePlaceholder": "Bearer …",
	"addConnector.headers.name": "請求標頭名稱",
	"addConnector.headers.value": "請求標頭值",
	"addConnector.headers.masked": "••••••••（維持不變）",
	"addConnector.headers.showValue": "顯示請求標頭 {name} 的值",
	"addConnector.headers.hideValue": "隱藏請求標頭 {name} 的值",
	"addConnector.headers.remove": "移除請求標頭 {name}",
	"addConnector.forward": "同時將這些請求標頭傳送給授權伺服器——僅當授權伺服器與 MCP 伺服器不同來源時（例如共用的 SSO 主機）才需要。",
	"addConnector.clientId": "Client ID",
	"addConnector.clientSecret": "Client Secret",
	"addConnector.optional": "（選填）",
	"addConnector.scopes": "Scopes（選填）",
	"addConnector.scopesPlaceholder": "read write",
	"addConnector.transport": "傳輸方式",
	"addConnector.transport.streamable": "Streamable HTTP",
	"addConnector.transport.sse": "SSE（舊版）",
	"addConnector.timeout": "工具呼叫逾時（毫秒）",
	"addConnector.timeoutPlaceholder": "30000（預設）",
	"addConnector.appCalls": "App 工具呼叫",
	"addConnector.appCalls.deny": "拒絕（封鎖）",
	"addConnector.appCalls.approve": "核准（每次呼叫都詢問）",
	"addConnector.appCalls.allow": "允許（不再詢問）",
	"addConnector.appMessages": "App 傳送給代理的訊息",
	"addConnector.appMessages.approve": "核准（先詢問）",
	"addConnector.appMessages.allow": "允許（不再詢問）",
	"addConnector.appMessages.deny": "拒絕（封鎖）",
	"addConnector.elicitation": "伺服器提問（elicitation）",
	"addConnector.elicitation.form": "表單（在 DSH 內顯示）",
	"addConnector.elicitation.deny": "拒絕（封鎖）",
	"addConnector.retries": "重新連線次數",
	"addConnector.retriesPlaceholder": "5（預設）",
	"addConnector.enableTasks": "啟用 MCP Tasks",
	"addConnector.checking": "正在檢查…",
	"addConnector.advanced": "進階",
	"addConnector.continue": "繼續",
	"addConnector.back": "返回",
	"addConnector.cancel": "取消",
	"addConnector.save": "儲存",
	"addConnector.saving": "正在儲存…",
	"addConnector.submitAdd": "新增",
	"addConnector.error.name": "請輸入有效的連接器名稱（字母、數字、\"-\" 或 \"_\"，不能包含 \"__\" 或以 \"_\" 結尾）",
	"addConnector.error.url": "MCP 伺服器網址不能為空",
	"addConnector.error.timeout": "工具呼叫逾時必須是正整數毫秒",
	"addConnector.error.retries": "重新連線次數必須是 0 或正整數",
	"addConnector.error.headers": "請至少填寫一個請求標頭或 Bearer 權杖",
	"addConnector.error.clientId": "OAuth Client ID 不能為空",
	"addConnector.error.clientSecret": "機器對機器（client_credentials）模式必須填寫 OAuth Client Secret",
	"addConnector.probeFailed": "無法自動辨識伺服器設定，你可以手動設定傳輸方式與驗證方式。",
	"view.expand": "點擊展開或摺疊 MCP App",
	"view.collapse": "收合 ▲",
	"view.expandLabel": "展開 ▼",
	"view.openLinkBlocked": "無法自動開啟連結。",
	"view.openLinkManual": "手動開啟連結",
	"view.navigationDisabled": "MCP App iframe 內的頁面跳轉已被停用",
	"view.waitingResult": "等待 MCP App 結果…",
	"view.loadingApp": "正在載入 MCP App…"
};

//#endregion
//#region src/client/i18n.ts
/**
* UI translations for this plugin's bundle.
*
* The host owns language selection (`ctx.locale`), but a slot component is a
* plain React tree: it does not re-render when the host locale changes unless
* something tells it to. So the bundle keeps a tiny store of its own, seeded
* from the host locale and updated by `connectHostLocale`.
*
* Lookup walks the locale's fallback chain (`zh-TW` → `zh` → `en`), then falls
* back to `en`, then to the key itself — so a missing translation degrades to
* English instead of blank UI.
*/
const FALLBACK_LOCALE = "en";
/** Traditional Chinese is not built into the host, so the bundle registers it. */
const TRADITIONAL_CHINESE_LOCALE = "zh-TW";
const DICTIONARIES = {
	en,
	zh,
	"zh-TW": zhTW
};
const FALLBACK_CHAIN = {
	en: [],
	zh: ["en"],
	"zh-TW": ["zh", "en"]
};
/** Renders `{name}` placeholders; unknown placeholders stay verbatim. */
function format(template, vars) {
	if (!vars) return template;
	return template.replace(/\{(\w+)\}/g, (whole, name) => Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole);
}
/**
* Collapses a host locale id to one we ship: `zh-CN`/`zh-Hans`/`zh-SG` → `zh`,
* `zh-TW`/`zh-Hant`/`zh-HK` → `zh-TW`, and anything unknown to `en`.
*/
function resolveLocale(locale) {
	if (!locale) return FALLBACK_LOCALE;
	const normalized = locale.trim().toLowerCase().replace("_", "-");
	if (normalized.startsWith("zh")) {
		if (normalized.includes("hant") || /-(tw|hk|mo)\b/.test(normalized)) return TRADITIONAL_CHINESE_LOCALE;
		return "zh";
	}
	return normalized.startsWith("en") ? "en" : FALLBACK_LOCALE;
}
function translateIn(locale, key, vars) {
	const chain = [locale, ...FALLBACK_CHAIN[locale] ?? [FALLBACK_LOCALE]];
	for (const candidate of chain) {
		const value = DICTIONARIES[candidate]?.[key];
		if (typeof value === "string") return format(value, vars);
	}
	return format(en[key] ?? key, vars);
}
let activeLocale = "en";
const listeners = /* @__PURE__ */ new Set();
function getActiveLocale() {
	return activeLocale;
}
/** Switches the rendered language; no-op when it would not change anything. */
function setActiveLocale(locale) {
	const next = resolveLocale(locale);
	if (next === activeLocale) return;
	activeLocale = next;
	for (const listener of listeners) listener();
}
function subscribeToLocale(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
/** Hook returning a stable `t` that re-renders on language changes. */
function useTranslate() {
	(0, react.useSyncExternalStore)(subscribeToLocale, getActiveLocale, getActiveLocale);
	return (0, react.useCallback)((key, vars) => translateIn(getActiveLocale(), key, vars), []);
}
/**
* Registers Traditional Chinese with the host (so it appears in
* Settings → General → Language) and mirrors the host's active locale into the
* store. Returns a disposer that removes both.
*/
function connectHostLocale(locale) {
	const disposers = [];
	try {
		const disposeLanguage = locale.addLanguage?.({
			id: TRADITIONAL_CHINESE_LOCALE,
			label: "繁體中文",
			fallback: "zh"
		});
		if (typeof disposeLanguage === "function") disposers.push(disposeLanguage);
	} catch {}
	try {
		const current = locale.getLocale?.();
		if (current) setActiveLocale(current.active);
	} catch {}
	try {
		const unsubscribe = locale.on?.("locale/change", () => {
			try {
				const current = locale.getLocale?.();
				if (current) setActiveLocale(current.active);
			} catch {}
		});
		if (typeof unsubscribe === "function") disposers.push(unsubscribe);
	} catch {}
	return () => {
		for (const dispose of disposers) dispose();
	};
}

//#endregion
//#region src/client/McpAppToolView.tsx
/**
* HCM (and others) attach a UI resource to every model-facing tool and let the
* result decide: when the call produced no view, the generic App has nothing to
* render and the host should keep its plain tool output instead.
*/
function resultHasViews(result) {
	if (typeof result !== "object" || result === null) return false;
	const payload = result;
	const structured = payload.structuredContent;
	for (const candidate of [structured, payload]) {
		if (typeof candidate !== "object" || candidate === null) continue;
		const views = candidate.views;
		if (Array.isArray(views) && views.length > 0) return true;
		const ids = candidate.viewResourceIds;
		if (Array.isArray(ids) && ids.length > 0) return true;
	}
	return false;
}
/**
* Custom transport for AppBridge that attaches window.addEventListener('message')
* immediately and buffers incoming messages from the target iframe until
* bridge.connect() completes and onmessage is ready.
*/
var ResilientPostMessageTransport = class {
	targetWindow = null;
	messageListener;
	earlyQueue = [];
	isStarted = false;
	onmessage;
	onerror;
	onclose;
	sessionId;
	constructor(targetWindow) {
		this.targetWindow = targetWindow;
		this.messageListener = (event) => {
			if (this.targetWindow && event.source !== this.targetWindow) return;
			const data = event.data;
			if (typeof data !== "object" || data === null || data.jsonrpc !== "2.0") return;
			if (this.isStarted && this.onmessage) this.onmessage(data);
			else this.earlyQueue.push(data);
		};
		window.addEventListener("message", this.messageListener);
	}
	setTarget(target) {
		this.targetWindow = target;
	}
	async start() {
		this.isStarted = true;
		while (this.earlyQueue.length > 0) {
			const msg = this.earlyQueue.shift();
			if (this.onmessage) this.onmessage(msg);
		}
	}
	async send(message) {
		if (!this.targetWindow) {
			console.warn("mcp-apps: Cannot postMessage - target window is not available");
			return;
		}
		this.targetWindow.postMessage(message, "*");
	}
	async close() {
		this.isStarted = false;
		this.earlyQueue = [];
		window.removeEventListener("message", this.messageListener);
		this.onclose?.();
	}
};
const PROCESS_ROOT_SELECTOR = "[data-step-process], [data-turn-process]";
/**
* Finds the DSH process-disclosure root that owns `element`.
* DSH 0.4 uses `[data-step-process]`; older releases used `[data-turn-process]`.
*/
function processRootFor(element) {
	const root = element.parentElement?.closest?.(PROCESS_ROOT_SELECTOR);
	return root instanceof HTMLElement ? root : null;
}
/** Returns the header button that expands/collapses a DSH process group. */
function processToggleFor(root) {
	if (root.matches("[data-turn-process]")) return root.querySelector("button[data-turn-process]");
	return root.querySelector(":scope > div:first-child button[aria-controls][aria-expanded]");
}
/** Whether a DSH process group (or its inner collapsible body) is currently folded. */
function isProcessCollapsed(root) {
	const hidden = root.hasAttribute("hidden") || root.getAttribute("data-chat-motion") === "collapse";
	const toggle = processToggleFor(root);
	if (root.matches("[data-turn-process]")) return hidden || toggle === null || !toggle.hasAttribute("data-open");
	return hidden || toggle?.getAttribute("aria-expanded") === "false";
}
/**
* Creates a transport + `AppBridge` pair wired to forward MCP calls through
* `rpcCall`, and connects it. Extracted from `McpAppToolView`'s bridge
* `useLayoutEffect` so the creation/disposal lifecycle — the part
* responsible for a past bug where a React StrictMode dev-mode remount
* (mount → cleanup → mount) left the first bridge instance undisposed while
* only its transport was closed — can be exercised directly in a test
* without needing a full DOM/React render.
*/
function createBridgeLifecycle(options) {
	const { contentWindow, sessionToken, serverName, rpcCall } = options;
	const hostInfo = options.hostInfo ?? {
		name: "DeepSeek Harness",
		version: "0.3.26"
	};
	const transport = new ResilientPostMessageTransport(contentWindow);
	const bridge = new DX(null, hostInfo, {
		serverTools: {},
		serverResources: {},
		openLinks: {},
		message: { text: {} }
	});
	bridge.onopenlink = async ({ url }) => {
		const target = toSafeExternalUrl(url);
		if (!target) return { isError: true };
		if (openExternalUrl(target)) return {};
		options.onOpenLinkBlocked?.(target);
		return { isError: true };
	};
	bridge.oncalltool = async (params, extra) => {
		const res = await rpcCall("/api", "mcp-apps/tools/call", {
			sessionToken,
			server: serverName,
			name: params.name,
			arguments: params.arguments ?? {}
		}, extra?.signal);
		if (!res.ok) throw new Error(res.error.message);
		return res.value;
	};
	bridge.onlistresources = async (_params, extra) => {
		const res = await rpcCall("/api", "mcp-apps/resources/list", {
			server: serverName,
			sessionToken
		}, extra?.signal);
		if (!res.ok) throw new Error(res.error.message);
		return res.value;
	};
	bridge.onreadresource = async (params, extra) => {
		const res = await rpcCall("/api", "mcp-apps/resources/read-raw", {
			server: serverName,
			uri: params.uri,
			sessionToken
		}, extra?.signal);
		if (!res.ok) throw new Error(res.error.message);
		return res.value;
	};
	bridge.onmessage = async (params, extra) => {
		const res = await rpcCall("/api", "mcp-apps/messages", {
			sessionToken,
			server: serverName,
			role: params.role,
			content: params.content
		}, extra?.signal);
		if (!res.ok) throw new Error(res.error.message);
		return res.value;
	};
	bridge.connect(transport).catch((err) => {
		console.error("mcp-apps: bridge.connect failed", err);
	});
	let disposed = false;
	return {
		bridge,
		transport,
		dispose(notifyView) {
			if (disposed) return;
			disposed = true;
			const run = async () => {
				if (notifyView) await bridge.teardownResource({}).catch(() => void 0);
				await bridge.close().catch(() => void 0);
			};
			run();
		}
	};
}
function McpAppToolView({ tool, connection, block, requiresResultViews = false }) {
	const t$1 = useTranslate();
	const call = (0, react.useMemo)(() => resolveSettledAppCall(block, tool), [block, tool]);
	const sessionToken = call?.sessionToken;
	const resourceUri = call?.resourceUri;
	const argsRaw = block.call?.argsRaw ?? block.argsRaw;
	const serverName = call?.serverName;
	const [resource, setResource] = (0, react.useState)(null);
	const [error$1, setError] = (0, react.useState)(null);
	const [height, setHeight] = (0, react.useState)(360);
	const [blockedLink, setBlockedLink] = (0, react.useState)(null);
	const [activeSrcDoc, setActiveSrcDoc] = (0, react.useState)(null);
	const [navCount, setNavCount] = (0, react.useState)(0);
	const iframeRef = (0, react.useRef)(null);
	const connectionRef = (0, react.useRef)(connection);
	connectionRef.current = connection;
	const bridgeRef = (0, react.useRef)(null);
	const transportRef = (0, react.useRef)(null);
	const isInitializedRef = (0, react.useRef)(false);
	const resizeTimestampsRef = (0, react.useRef)([]);
	const pendingHeightRef = (0, react.useRef)(null);
	const resetTimerRef = (0, react.useRef)(null);
	(0, react.useEffect)(() => {
		setError(null);
		setBlockedLink(null);
		setNavCount(0);
	}, [
		sessionToken,
		resourceUri,
		argsRaw
	]);
	(0, react.useEffect)(() => {
		if (!sessionToken || !resourceUri) return;
		const controller = new AbortController();
		connectionRef.current.rpc.call("/api", "mcp-apps/resources/read", {
			uri: resourceUri,
			server: serverName,
			sessionToken
		}, controller.signal).then((res) => {
			if (!res.ok) throw new Error(res.error.message);
			setResource(res.value);
		}).catch((err) => {
			if (!controller.signal.aborted) setError(err instanceof Error ? err.message : String(err));
		});
		return () => controller.abort();
	}, [
		sessionToken,
		resourceUri,
		serverName
	]);
	const htmlWithCsp = (0, react.useMemo)(() => {
		if (!resource) return null;
		return withContentSecurityPolicy(resource.html, resource.csp, resource.permissions);
	}, [resource]);
	(0, react.useLayoutEffect)(() => {
		if (!sessionToken || !htmlWithCsp) return;
		const iframe = iframeRef.current;
		if (!iframe) return;
		const contentWindow = iframe.contentWindow;
		if (!contentWindow) return;
		let disposed = false;
		const handle = createBridgeLifecycle({
			contentWindow,
			sessionToken,
			serverName,
			rpcCall: (channel, endpoint, payload, signal) => connectionRef.current.rpc.call(channel, endpoint, payload, signal),
			onOpenLinkBlocked: (url) => {
				if (!disposed) setBlockedLink(url);
			}
		});
		const { bridge, transport } = handle;
		bridgeRef.current = bridge;
		transportRef.current = transport;
		isInitializedRef.current = false;
		let lastHeight = 360;
		bridge.onsizechange = (params) => {
			if (typeof params.height !== "number") return;
			const now = Date.now();
			const windowMs = 1e3;
			const maxEvents = 10;
			resizeTimestampsRef.current = resizeTimestampsRef.current.filter((timestamp) => now - timestamp < windowMs);
			const clamped = Math.max(160, Math.min(Math.round(params.height), 1200));
			pendingHeightRef.current = clamped;
			if (resizeTimestampsRef.current.length >= maxEvents) {
				if (!resetTimerRef.current) {
					const oldest = resizeTimestampsRef.current[0] ?? now;
					const waitTime = Math.max(50, windowMs - (now - oldest));
					resetTimerRef.current = setTimeout(() => {
						resetTimerRef.current = null;
						if (pendingHeightRef.current !== null && !disposed) {
							lastHeight = pendingHeightRef.current;
							setHeight(pendingHeightRef.current);
						}
					}, waitTime);
				}
				return;
			}
			resizeTimestampsRef.current.push(now);
			if (Math.abs(clamped - lastHeight) >= 6) {
				lastHeight = clamped;
				requestAnimationFrame(() => {
					if (!disposed) setHeight(clamped);
				});
			}
		};
		bridge.oninitialized = () => {
			if (disposed) return;
			isInitializedRef.current = true;
			bridge.sendToolInput({ arguments: call?.arguments ?? {} }).then(() => {
				if (call?.result) {
					const resPayload = typeof call.result === "object" && call.result !== null ? call.result : { content: [{
						type: "text",
						text: String(call.result ?? "")
					}] };
					bridge.sendToolResult(resPayload);
				}
			}).catch((err) => console.warn("mcp-apps: error sending tool input/result", err));
		};
		setActiveSrcDoc(htmlWithCsp);
		return () => {
			disposed = true;
			if (resetTimerRef.current) {
				clearTimeout(resetTimerRef.current);
				resetTimerRef.current = null;
			}
			if (bridgeRef.current === bridge) bridgeRef.current = null;
			if (transportRef.current === transport) transportRef.current = null;
			setTimeout(() => {
				const wasReused = Boolean(bridgeRef.current || transportRef.current);
				handle.dispose(!wasReused);
			}, 0);
		};
	}, [
		sessionToken,
		resourceUri,
		htmlWithCsp
	]);
	(0, react.useEffect)(() => {
		if (isInitializedRef.current && bridgeRef.current && call?.result) {
			const resPayload = typeof call.result === "object" && call.result !== null ? call.result : { content: [{
				type: "text",
				text: String(call.result ?? "")
			}] };
			bridgeRef.current.sendToolResult(resPayload);
		}
	}, [call?.result]);
	const handleIframeLoad = () => {
		setNavCount((c) => {
			const next = c + 1;
			if (next > 1) {
				setError(t$1("view.navigationDisabled"));
				bridgeRef.current?.teardownResource({}).catch(() => void 0);
			}
			return next;
		});
	};
	(0, react.useEffect)(() => {
		if (!resource) return;
		const iframe = iframeRef.current;
		if (!iframe) return;
		let active = true;
		let userCollapsed = false;
		const revealOwnAncestors = () => {
			if (!active || userCollapsed || gesturePending) return;
			bindTarget();
			let el = iframe.parentElement;
			while (el && el !== document.body) {
				if (el.matches("[data-step-process]")) {
					if (el.hasAttribute("hidden") || el.getAttribute("data-chat-motion") === "collapse") el.dispatchEvent(new Event("beforematch"));
					const toggle = processToggleFor(el);
					if (toggle !== null && toggle.getAttribute("aria-expanded") === "false") toggle.click();
				} else if (el.hasAttribute("hidden")) {
					el.dispatchEvent(new Event("beforematch"));
					el.removeAttribute("hidden");
				}
				if (el.hasAttribute("data-turn-process")) el.querySelector("button[data-turn-process]:not([data-open])")?.click();
				el = el.parentElement;
			}
		};
		const findTurnProcess = () => {
			return processRootFor(iframe);
		};
		const isTurnFolded = () => {
			const turn = findTurnProcess();
			return turn !== null && isProcessCollapsed(turn);
		};
		let settleTimer = null;
		let gesturePending = false;
		const clearSettle = () => {
			gesturePending = false;
			if (settleTimer === null) return;
			clearTimeout(settleTimer);
			settleTimer = null;
		};
		const markUserGesture = () => {
			clearSettle();
			gesturePending = true;
			settleTimer = setTimeout(() => {
				settleTimer = null;
				gesturePending = false;
				userCollapsed = isTurnFolded();
			}, 0);
		};
		const markUserGestureOnToggle = (event) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const button = target.closest("button");
			if (!(button instanceof HTMLButtonElement)) return;
			const root = processRootFor(button);
			if (root === null || button !== processToggleFor(root)) return;
			markUserGesture();
		};
		const observer = new MutationObserver(() => {
			revealOwnAncestors();
		});
		let observedTarget = null;
		const bindTarget = () => {
			const next = processRootFor(iframe) ?? iframe.parentElement ?? document.body;
			if (next === observedTarget) return;
			if (observedTarget) {
				observedTarget.removeEventListener("pointerdown", markUserGestureOnToggle, true);
				observedTarget.removeEventListener("keydown", markUserGestureOnToggle, true);
			}
			observedTarget = next;
			observedTarget.addEventListener("pointerdown", markUserGestureOnToggle, true);
			observedTarget.addEventListener("keydown", markUserGestureOnToggle, true);
			observer.disconnect();
			observer.observe(observedTarget, {
				attributes: true,
				attributeFilter: [
					"hidden",
					"data-chat-motion",
					"data-open",
					"aria-expanded"
				],
				subtree: true
			});
		};
		revealOwnAncestors();
		const t1 = setTimeout(revealOwnAncestors, 300);
		const t2 = setTimeout(revealOwnAncestors, 800);
		const t3 = setTimeout(revealOwnAncestors, 1500);
		const t4 = setTimeout(revealOwnAncestors, 2500);
		return () => {
			active = false;
			clearTimeout(t1);
			clearTimeout(t2);
			clearTimeout(t3);
			clearTimeout(t4);
			clearSettle();
			observer.disconnect();
			if (observedTarget) {
				observedTarget.removeEventListener("pointerdown", markUserGestureOnToggle, true);
				observedTarget.removeEventListener("keydown", markUserGestureOnToggle, true);
			}
		};
	}, [resource]);
	if (!call) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: CARD_STYLE$1,
		"data-mcp-app-tool": tool.rawName,
		children: t$1("view.waitingResult")
	});
	if (error$1) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: {
			...CARD_STYLE$1,
			padding: 12,
			color: "#b42318"
		},
		role: "alert",
		children: error$1
	});
	if (!resource) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: CARD_STYLE$1,
		"data-mcp-app-tool": tool.rawName,
		children: t$1("view.loadingApp")
	});
	if (requiresResultViews && !resultHasViews(call.result)) return null;
	const allowAttr = typeof AZ === "function" ? AZ(resource.permissions) : void 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: CARD_STYLE$1,
		"data-mcp-app-tool": tool.rawName,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: MCP_APP_VIEW_CSS }),
			blockedLink ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				"data-mcp-apps-open-link-fallback": true,
				style: LINK_FALLBACK_STYLE,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t$1("view.openLinkBlocked") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					href: blockedLink,
					target: "_blank",
					rel: "noopener noreferrer",
					onClick: () => setBlockedLink(null),
					style: LINK_FALLBACK_ANCHOR_STYLE,
					children: t$1("view.openLinkManual")
				})]
			}) : null,
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					height: `${height}px`,
					visibility: "visible",
					contain: "strict",
					overflow: "hidden"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("iframe", {
					ref: iframeRef,
					title: `${tool.rawName} MCP App`,
					sandbox: "allow-scripts allow-forms allow-downloads",
					allow: allowAttr || void 0,
					srcDoc: activeSrcDoc ?? void 0,
					onLoad: handleIframeLoad,
					style: {
						display: "block",
						width: "100%",
						minHeight: "160px",
						height: `${height}px`,
						border: 0,
						background: "transparent"
					}
				})
			})
		]
	});
}
function resolveSettledAppCall(block, tool) {
	const meta$2 = block.meta;
	if (typeof meta$2 !== "object" || meta$2 === null || Array.isArray(meta$2)) return null;
	const app = meta$2.mcpApp;
	if (typeof app !== "object" || app === null || Array.isArray(app)) return null;
	const info = app;
	if (info.rawToolName !== tool.rawName || info.resourceUri !== tool.resourceUri) return null;
	let args = {};
	try {
		const raw = block.call?.argsRaw ?? block.argsRaw;
		if (raw) args = JSON.parse(raw);
	} catch {}
	return {
		serverName: info.serverName ?? tool.serverName ?? "",
		rawToolName: info.rawToolName,
		resourceUri: info.resourceUri,
		sessionToken: info.sessionToken,
		arguments: args,
		result: info.result
	};
}
const CARD_STYLE$1 = { width: "100%" };
/**
* DSH caps its collapsible tool-process body at min(400px, 50vh) with its own
* scrollbar. When that body contains an MCP App, the App already auto-sizes its
* iframe (via ui/notifications/size-changed), so the extra outer cap produces
* a second, cramped scroll area. Lift the cap only for `*_body` ancestors that
* actually contain this plugin's card; other tool output keeps DSH's default.
*/
const MCP_APP_VIEW_CSS = `
[class*="_body"]:has([data-mcp-app-tool]) {
  max-height: none !important;
  overflow-y: visible !important;
}
`;
const LINK_FALLBACK_STYLE = {
	display: "flex",
	alignItems: "center",
	flexWrap: "wrap",
	gap: 6,
	padding: "6px 12px",
	borderBottom: "1px solid color-mix(in srgb, currentColor 10%, transparent)",
	background: "color-mix(in srgb, #b42318 8%, transparent)",
	color: "#b42318",
	fontSize: 12,
	lineHeight: 1.5
};
const LINK_FALLBACK_ANCHOR_STYLE = {
	color: "#2563eb",
	fontWeight: 600,
	textDecoration: "underline"
};

//#endregion
//#region src/client/McpAppsStatusSection.tsx
const VALID_VISIBILITIES = new Set([
	"model",
	"app",
	"both"
]);
const VALID_OAUTH_STATES = new Set([
	"unauthenticated",
	"authenticated",
	"expired"
]);
const VALID_TASK_STATUSES = new Set([
	"working",
	"input_required",
	"completed",
	"failed",
	"cancelled"
]);
function parseActiveTask(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.taskId !== "string" || typeof item.serverName !== "string" || typeof item.toolName !== "string" || typeof item.rawToolName !== "string" || typeof item.status !== "string" || !VALID_TASK_STATUSES.has(item.status)) return null;
	return {
		taskId: item.taskId,
		serverName: item.serverName,
		toolName: item.toolName,
		rawToolName: item.rawToolName,
		status: item.status,
		statusMessage: typeof item.statusMessage === "string" ? item.statusMessage : void 0,
		createdAt: typeof item.createdAt === "number" ? item.createdAt : 0,
		updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : 0,
		cancellable: item.cancellable === true
	};
}
function parseOAuthStatus(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.state !== "string" || !VALID_OAUTH_STATES.has(item.state)) return null;
	const grantType = item.grantType === "client_credentials" || item.grantType === "authorization_code" ? item.grantType : void 0;
	return {
		state: item.state,
		grantType
	};
}
function parseToolSummary(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.rawName !== "string" || typeof item.publicName !== "string" || typeof item.visibility !== "string" || !VALID_VISIBILITIES.has(item.visibility) || typeof item.hasUi !== "boolean") return null;
	return {
		rawName: item.rawName,
		publicName: item.publicName,
		visibility: item.visibility,
		hasUi: item.hasUi
	};
}
function parseServerStatus(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.name !== "string" || typeof item.transport !== "string" || typeof item.connected !== "boolean" || typeof item.toolCount !== "number" || typeof item.uiToolCount !== "number") return null;
	const tools = Array.isArray(item.tools) ? item.tools.map(parseToolSummary).filter((t$1) => t$1 !== null) : void 0;
	const oauth = item.oauth !== void 0 ? parseOAuthStatus(item.oauth) ?? void 0 : void 0;
	const source = item.source === "ui" || item.source === "yaml" ? item.source : void 0;
	const displayName = typeof item.displayName === "string" ? item.displayName.trim() : "";
	const authKind = item.authKind === "oauth" || item.authKind === "m2m" || item.authKind === "header" || item.authKind === "none" ? item.authKind : void 0;
	return {
		name: item.name,
		...displayName ? { displayName } : {},
		transport: item.transport,
		connected: item.connected,
		toolCount: item.toolCount,
		uiToolCount: item.uiToolCount,
		lastError: typeof item.lastError === "string" ? item.lastError : void 0,
		tools,
		source,
		...item.yamlImportBlocker === null || typeof item.yamlImportBlocker === "string" ? { yamlImportBlocker: item.yamlImportBlocker } : {},
		...item.yamlDefined === true ? { yamlDefined: true } : {},
		authKind,
		oauth
	};
}
/** Splits `text` around the first case-insensitive occurrence of `needle`, highlighting the match. Plain substring search (indexOf/slice) — never a user-supplied RegExp — so pathological filter input can't cause catastrophic backtracking. */
function highlightMatch(text, needle) {
	const trimmed = needle.trim();
	if (trimmed === "") return text;
	const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
	if (idx === -1) return text;
	const before = text.slice(0, idx);
	const match = text.slice(idx, idx + trimmed.length);
	const after = text.slice(idx + trimmed.length);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
		before,
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("mark", {
			style: MARK_STYLE,
			children: match
		}),
		after
	] });
}
const PILL_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	gap: 4,
	padding: "2px 8px",
	borderRadius: "var(--dsw-radius-sm, 999px)",
	fontSize: 11,
	fontWeight: 600,
	background: "color-mix(in srgb, currentColor 10%, transparent)",
	flex: "0 0 auto"
};
const OAUTH_BADGE_STYLE = {
	...PILL_STYLE,
	color: "var(--dsw-alias-state-warning-primary, #b54708)",
	flex: "0 0 auto"
};
const CONNECT_BUTTON_STYLE = {
	fontSize: 11,
	fontWeight: 600,
	padding: "2px 8px",
	borderRadius: "var(--dsw-radius-sm, 6px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	color: "inherit",
	background: "transparent",
	flex: "0 0 auto"
};
const M2M_BADGE_STYLE = {
	...PILL_STYLE,
	color: "var(--dsw-alias-label-secondary, rgba(0, 0, 0, 0.7))",
	flex: "0 0 auto",
	fontFamily: "var(--dsw-font-mono, monospace)",
	fontSize: 10
};
const DISCONNECT_BUTTON_STYLE = {
	...CONNECT_BUTTON_STYLE,
	color: "var(--dsw-alias-label-secondary, inherit)"
};
const RETRY_BUTTON_STYLE = {
	...CONNECT_BUTTON_STYLE,
	color: "inherit"
};
const TASK_BADGE_STYLE$1 = {
	...PILL_STYLE,
	color: "var(--dsw-alias-state-info-primary, #2563eb)",
	flex: "0 0 auto"
};
const MARK_STYLE = {
	background: "color-mix(in srgb, currentColor 25%, transparent)",
	color: "inherit",
	fontWeight: 700,
	borderRadius: 2
};

//#endregion
//#region src/client/surface.ts
const LIGHT = {
	background: "#ffffff",
	color: "#111827"
};
const DARK = {
	background: "#26262b",
	color: "#f3f4f6"
};
/** True when the host text color is light, i.e. the host renders a dark theme. */
function hostIsDark() {
	if (typeof document === "undefined") return false;
	const el = document.body ?? document.documentElement;
	const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g);
	if (!m || m.length < 3) return false;
	const [r$1, g$1, b$1] = m.slice(0, 3).map(Number);
	return (.2126 * r$1 + .7152 * g$1 + .0722 * b$1) / 255 > .5;
}
/** Opaque surface colors matching the host theme (the host does not define --dsw-alias-bg-elevated). */
function useSurfaceColors() {
	const [dark, setDark] = (0, react.useState)(hostIsDark);
	(0, react.useEffect)(() => {
		const update = () => setDark(hostIsDark());
		update();
		const obs = new MutationObserver(update);
		obs.observe(document.documentElement, { attributes: true });
		if (document.body) obs.observe(document.body, { attributes: true });
		const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
		mq?.addEventListener?.("change", update);
		return () => {
			obs.disconnect();
			mq?.removeEventListener?.("change", update);
		};
	}, []);
	return dark ? DARK : LIGHT;
}

//#endregion
//#region src/constants.ts
/** Package name, injected by tsdown's `define` (see tsdown.config.ts). */
const PLUGIN_PACKAGE_NAME = "dsh-hjsj-mcp";
/**
* Default maximum size, in bytes, of a single incoming protocol message
* (a stdio line, an SSE event, or a streamable-http response body) before
* the transport is treated as misbehaving and closed. Shared by every
* transport so the default never drifts between stdio and remote configs.
*/
const DEFAULT_MAX_MESSAGE_BYTES = 16 * 1024 * 1024;
/** Maximum length of a connector's optional human-readable display name. */
const MAX_SERVER_DISPLAY_NAME_LENGTH = 120;

//#endregion
//#region src/client/AddConnectorModal.tsx
const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not(:disabled)",
	"input:not(:disabled)",
	"select:not(:disabled)",
	"textarea:not(:disabled)",
	"[tabindex]:not([tabindex=\"-1\"])"
].join(", ");
function getFocusableElements(container) {
	return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => el.getAttribute("aria-hidden") !== "true");
}
function trapFocusInContainer(e$1, container) {
	if (e$1.key !== "Tab") return;
	const focusables = getFocusableElements(container);
	if (focusables.length === 0) {
		e$1.preventDefault();
		return;
	}
	const first = focusables[0];
	const last = focusables[focusables.length - 1];
	const active = document.activeElement;
	if (e$1.shiftKey) {
		if (active === first || !(active instanceof Node) || !container.contains(active)) {
			e$1.preventDefault();
			last.focus();
		}
	} else if (active === last || !(active instanceof Node) || !container.contains(active)) {
		e$1.preventDefault();
		first.focus();
	}
}
const LOCAL_SERVER_NAME_REGEX = /^(?!.*__)(?!.*_$)[a-zA-Z0-9_-]+$/;
const FORBIDDEN_NAMES = new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function slugifyServerName(input) {
	return input.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/__+/g, "_").replace(/-{2,}/g, "-").replace(/^[-_]+|[-_]+$/g, "");
}
function isValidServerSlug(slug) {
	return slug.length > 0 && !FORBIDDEN_NAMES.has(slug) && LOCAL_SERVER_NAME_REGEX.test(slug);
}
function getOriginSafe(rawUrl) {
	try {
		return new URL(rawUrl.trim()).origin;
	} catch {
		return null;
	}
}
function initialAuthMode(cfg) {
	if (!cfg) return "none";
	if (cfg.oauth === true) return "oauth-dcr";
	if (cfg.oauth && typeof cfg.oauth === "object") return cfg.oauth.grantType === "client_credentials" ? "oauth-m2m" : "oauth-static";
	if (Object.keys(cfg.headers ?? {}).length > 0) return "header";
	return "none";
}
function AddConnectorModal({ connection, mode, initialConfig, onClose, onSaved }) {
	const t$1 = useTranslate();
	const surface = useSurfaceColors();
	const selectStyle = {
		...SELECT_STYLE,
		...surface
	};
	const selectPopupStyle = {
		"--mcp-apps-popup-bg": surface.background,
		"--mcp-apps-popup-fg": surface.color
	};
	const isEdit = mode === "edit" && Boolean(initialConfig);
	const [step, setStep] = (0, react.useState)(isEdit ? "configure" : "url");
	const [nameInput, setNameInput] = (0, react.useState)(initialConfig?.name ?? "");
	const [displayNameInput, setDisplayNameInput] = (0, react.useState)(initialConfig?.displayName ?? "");
	const [urlInput, setUrlInput] = (0, react.useState)(initialConfig?.url ?? "");
	const [transport, setTransport] = (0, react.useState)(initialConfig?.transport ?? "streamable-http");
	const [authMode, setAuthMode] = (0, react.useState)(() => initialAuthMode(initialConfig));
	const [hasExternalUrl, setHasExternalUrl] = (0, react.useState)(() => initialConfig?.hasExternalUrl ?? true);
	const [forwardHeaders, setForwardHeaders] = (0, react.useState)(() => Boolean(initialConfig?.oauth && initialConfig.oauth !== true && initialConfig.oauth.forwardHeaders));
	const [probeError, setProbeError] = (0, react.useState)(null);
	const [headerEntries, setHeaderEntries] = (0, react.useState)(() => {
		if (!initialConfig) return [{
			id: 1,
			key: "Authorization",
			value: "",
			isMaskedSecret: false
		}];
		const secretSet = new Set(initialConfig.secretKeys ?? []);
		const entries = Object.entries(initialConfig.headers ?? {}).map(([k$1, v$1], i) => ({
			id: i + 1,
			key: k$1,
			value: v$1,
			isMaskedSecret: secretSet.has(k$1) && v$1 === ""
		}));
		return entries.length > 0 ? entries : [{
			id: 1,
			key: "Authorization",
			value: "",
			isMaskedSecret: false
		}];
	});
	const [nextHeaderId, setNextHeaderId] = (0, react.useState)(() => initialConfig ? Object.keys(initialConfig.headers ?? {}).length + 2 : 2);
	const [revealedHeaderIds, setRevealedHeaderIds] = (0, react.useState)(() => /* @__PURE__ */ new Set());
	const [clientId, setClientId] = (0, react.useState)(() => initialConfig?.oauth && initialConfig.oauth !== true ? initialConfig.oauth.clientId ?? "" : "");
	const [clientSecret, setClientSecret] = (0, react.useState)("");
	const [hasExistingClientSecret] = (0, react.useState)(() => Boolean(initialConfig?.oauth && initialConfig.oauth !== true && initialConfig.oauth.hasClientSecret));
	const [scopesInput, setScopesInput] = (0, react.useState)(() => initialConfig?.oauth && initialConfig.oauth !== true ? initialConfig.oauth.scopes?.join(" ") ?? "" : "");
	const [advancedOpen, setAdvancedOpen] = (0, react.useState)(false);
	const [timeoutInput, setTimeoutInput] = (0, react.useState)(() => initialConfig?.toolCallTimeoutMs !== void 0 ? String(initialConfig.toolCallTimeoutMs) : "");
	const [allowAppToolCalls, setAllowAppToolCalls] = (0, react.useState)(initialConfig?.allowAppToolCalls ?? "deny");
	const [enableTasks, setEnableTasks] = (0, react.useState)(initialConfig?.enableTasks ?? false);
	const [allowAppMessages, setAllowAppMessages] = (0, react.useState)(initialConfig?.allowAppMessages ?? "approve");
	const [elicitation, setElicitation] = (0, react.useState)(initialConfig?.elicitation ?? "form");
	const [maxRetriesInput, setMaxRetriesInput] = (0, react.useState)(() => initialConfig?.reconnectOptions?.maxRetries !== void 0 ? String(initialConfig.reconnectOptions.maxRetries) : "");
	const [busy, setBusy] = (0, react.useState)(false);
	const [error$1, setError] = (0, react.useState)(null);
	const dialogRef = (0, react.useRef)(null);
	const previousFocusRef = (0, react.useRef)(typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);
	const effectiveSlug = (0, react.useMemo)(() => isEdit && initialConfig ? initialConfig.name : slugifyServerName(nameInput), [
		isEdit,
		initialConfig,
		nameInput
	]);
	const originChanged = (0, react.useMemo)(() => {
		if (!isEdit || !initialConfig) return false;
		const oldOrigin = getOriginSafe(initialConfig.url);
		const newOrigin = getOriginSafe(urlInput);
		return Boolean(oldOrigin && newOrigin && oldOrigin !== newOrigin);
	}, [
		isEdit,
		initialConfig,
		urlInput
	]);
	(0, react.useEffect)(() => {
		const dialog = dialogRef.current;
		if (dialog) {
			const active = document.activeElement;
			if (!(active instanceof Node) || !dialog.contains(active)) {
				const focusables = getFocusableElements(dialog);
				(focusables.find((el) => el.tagName === "INPUT" || el.tagName === "SELECT") ?? focusables[0])?.focus();
			}
		}
		return () => {
			const prev = previousFocusRef.current;
			if (prev && prev.isConnected) prev.focus();
		};
	}, []);
	(0, react.useEffect)(() => {
		const onKeyDown = (e$1) => {
			if (e$1.key === "Escape" && !busy) {
				e$1.preventDefault();
				onClose();
				return;
			}
			if (e$1.key === "Tab" && dialogRef.current) trapFocusInContainer(e$1, dialogRef.current);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [busy, onClose]);
	const submitUpsert = async (override) => {
		if (!isValidServerSlug(effectiveSlug)) {
			setError(t$1("addConnector.error.name"));
			return;
		}
		const trimmedUrl = urlInput.trim();
		if (!trimmedUrl) {
			setError(t$1("addConnector.error.url"));
			return;
		}
		const activeTransport = override?.transport ?? transport;
		const activeAuth = override?.authMode ?? authMode;
		let parsedTimeout;
		const trimmedTimeout = timeoutInput.trim();
		if (trimmedTimeout.length > 0) {
			const n = Number(trimmedTimeout);
			if (!Number.isFinite(n) || n < 1) {
				setError(t$1("addConnector.error.timeout"));
				return;
			}
			parsedTimeout = Math.floor(n);
		}
		let parsedMaxRetries;
		const trimmedRetries = maxRetriesInput.trim();
		if (trimmedRetries.length > 0) {
			const n = Number(trimmedRetries);
			if (!Number.isFinite(n) || n < 0) {
				setError(t$1("addConnector.error.retries"));
				return;
			}
			parsedMaxRetries = Math.floor(n);
		}
		let headers = {};
		const preserveHeaderKeys = [];
		if (activeAuth !== "none") {
			for (const entry of headerEntries) {
				const k$1 = entry.key.trim();
				if (!k$1) continue;
				if (entry.value.length > 0) headers[k$1] = entry.value;
				else if (entry.isMaskedSecret && !originChanged) {
					headers[k$1] = "";
					preserveHeaderKeys.push(k$1);
				}
			}
			if (activeAuth === "header" && Object.keys(headers).length === 0) {
				setError(t$1("addConnector.error.headers"));
				return;
			}
		}
		let oauth = false;
		const scopes = scopesInput.split(/[\s,]+/).map((s$1) => s$1.trim()).filter(Boolean);
		if (activeAuth === "oauth-dcr") oauth = scopes.length > 0 || forwardHeaders ? {
			grantType: "authorization_code",
			...scopes.length > 0 ? { scopes } : {},
			...forwardHeaders ? { forwardHeaders: true } : {}
		} : true;
		else if (activeAuth === "oauth-static" || activeAuth === "oauth-m2m") {
			const grantType = activeAuth === "oauth-m2m" ? "client_credentials" : "authorization_code";
			const trimmedClientId = clientId.trim();
			if (!trimmedClientId) {
				setError(t$1("addConnector.error.clientId"));
				return;
			}
			const hasSecret = clientSecret.length > 0 || hasExistingClientSecret && !originChanged;
			if (grantType === "client_credentials" && !hasSecret) {
				setError(t$1("addConnector.error.clientSecret"));
				return;
			}
			oauth = {
				grantType,
				clientId: trimmedClientId,
				...clientSecret.length > 0 ? { clientSecret } : {},
				preserveClientSecret: !originChanged && hasExistingClientSecret && clientSecret.length === 0,
				...scopes.length > 0 ? { scopes } : {},
				...forwardHeaders ? { forwardHeaders: true } : {}
			};
		}
		setBusy(true);
		setError(null);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/upsert", {
				name: effectiveSlug,
				displayName: displayNameInput.trim(),
				transport: activeTransport,
				url: trimmedUrl,
				headers: headers ?? {},
				...preserveHeaderKeys.length > 0 ? { preserveHeaderKeys } : {},
				oauth,
				...parsedTimeout !== void 0 ? { toolCallTimeoutMs: parsedTimeout } : {},
				allowAppToolCalls,
				allowAppMessages,
				elicitation,
				enableTasks,
				...parsedMaxRetries !== void 0 ? { reconnectOptions: {
					...initialConfig?.reconnectOptions ?? {},
					maxRetries: parsedMaxRetries
				} } : {}
			});
			if (!res.ok) {
				setError(res.error.message);
				return;
			}
			onSaved();
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setBusy(false);
		}
	};
	const handleContinueStep1 = async (e$1) => {
		e$1.preventDefault();
		if (!isValidServerSlug(effectiveSlug)) {
			setError(t$1("addConnector.error.name"));
			return;
		}
		const trimmedUrl = urlInput.trim();
		if (!trimmedUrl) {
			setError(t$1("addConnector.error.url"));
			return;
		}
		setBusy(true);
		setError(null);
		setProbeError(null);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/probe", { url: trimmedUrl });
			if (!res.ok) {
				setError(res.error.message);
				return;
			}
			const probe = res.value ?? {};
			setHasExternalUrl(probe.hasExternalUrl !== false);
			const detectedTransport = probe.transport ?? "streamable-http";
			setTransport(detectedTransport);
			if (probe.ok && probe.auth === "none") {
				setBusy(false);
				await submitUpsert({
					transport: detectedTransport,
					authMode: "none"
				});
				return;
			}
			if (probe.ok && probe.auth === "oauth-dcr" && probe.hasExternalUrl) {
				setBusy(false);
				await submitUpsert({
					transport: detectedTransport,
					authMode: "oauth-dcr"
				});
				return;
			}
			if (probe.ok) setAuthMode(probe.auth);
			else {
				setAuthMode("none");
				setProbeError(probe.error ?? t$1("addConnector.probeFailed"));
			}
			setStep("configure");
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setBusy(false);
		}
	};
	const addHeaderRow = () => {
		setHeaderEntries((prev) => [...prev, {
			id: nextHeaderId,
			key: "",
			value: "",
			isMaskedSecret: false
		}]);
		setNextHeaderId((n) => n + 1);
	};
	const removeHeaderRow = (id) => {
		setHeaderEntries((prev) => prev.filter((item) => item.id !== id));
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: BACKDROP_STYLE,
		"data-mcp-apps-connector-modal": true,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "dsh-mcp-connector-modal-title",
			style: {
				...DIALOG_STYLE,
				...surface
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: MODAL_STYLE_CSS }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: HEADER_STYLE$1,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						id: "dsh-mcp-connector-modal-title",
						style: TITLE_STYLE$1,
						children: isEdit ? t$1("addConnector.edit", { name: initialConfig?.displayName || t$1("connectors.unnamed") }) : t$1("addConnector.add")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						disabled: busy,
						"aria-label": t$1("addConnector.close"),
						className: "mcpModalSecondary",
						style: CLOSE_BUTTON_STYLE,
						children: "✕"
					})]
				}),
				step === "url" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					onSubmit: handleContinueStep1,
					style: BODY_STYLE,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									htmlFor: "dsh-mcp-connector-name",
									style: LABEL_STYLE$1,
									children: t$1("addConnector.name")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-mcp-connector-name",
									type: "text",
									value: nameInput,
									onChange: (e$1) => setNameInput(e$1.target.value),
									placeholder: t$1("addConnector.namePlaceholder"),
									autoFocus: true,
									disabled: busy,
									className: "mcpModalControl",
									style: INPUT_STYLE$1
								}),
								nameInput.trim() && effectiveSlug !== nameInput.trim() ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: HINT_STYLE,
									"data-mcp-apps-slug-preview": true,
									children: ["ID: ", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: effectiveSlug || "—" })]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: HINT_STYLE,
									children: t$1("addConnector.nameHint")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									htmlFor: "dsh-mcp-connector-url",
									style: LABEL_STYLE$1,
									children: t$1("addConnector.url")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-mcp-connector-url",
									type: "text",
									inputMode: "url",
									value: urlInput,
									onChange: (e$1) => setUrlInput(e$1.target.value),
									placeholder: t$1("addConnector.urlPlaceholder"),
									disabled: busy,
									className: "mcpModalControl",
									style: INPUT_STYLE$1
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: HINT_STYLE,
									children: t$1("addConnector.urlHint")
								})
							]
						}),
						error$1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: ERROR_BOX_STYLE,
							role: "alert",
							children: error$1
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FOOTER_STYLE$1,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								disabled: busy,
								className: "mcpModalSecondary",
								style: SECONDARY_BTN_STYLE$1,
								children: t$1("addConnector.cancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy || !nameInput.trim() || !urlInput.trim(),
								className: "mcpModalPrimary",
								style: PRIMARY_BTN_STYLE$1,
								children: busy ? t$1("addConnector.checking") : t$1("addConnector.continue")
							})]
						})
					]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					onSubmit: (e$1) => {
						e$1.preventDefault();
						submitUpsert();
					},
					style: BODY_STYLE,
					children: [
						probeError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: INFO_BOX_STYLE,
							role: "status",
							children: probeError
						}) : null,
						isEdit ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									htmlFor: "dsh-mcp-connector-name-edit",
									style: LABEL_STYLE$1,
									children: t$1("addConnector.name")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-mcp-connector-name-edit",
									type: "text",
									value: displayNameInput,
									onChange: (e$1) => setDisplayNameInput(e$1.target.value),
									placeholder: t$1("addConnector.displayNamePlaceholder"),
									maxLength: MAX_SERVER_DISPLAY_NAME_LENGTH,
									disabled: busy,
									className: "mcpModalControl",
									style: INPUT_STYLE$1
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: HINT_STYLE,
									children: t$1("addConnector.displayNameHint")
								})
							]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								htmlFor: "dsh-mcp-connector-name-edit",
								style: LABEL_STYLE$1,
								children: t$1("addConnector.name")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "dsh-mcp-connector-name-edit",
								type: "text",
								value: nameInput,
								onChange: (e$1) => setNameInput(e$1.target.value),
								disabled: busy,
								style: INPUT_STYLE$1
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									htmlFor: "dsh-mcp-connector-url-edit",
									style: LABEL_STYLE$1,
									children: t$1("addConnector.url")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-mcp-connector-url-edit",
									type: "text",
									inputMode: "url",
									value: urlInput,
									onChange: (e$1) => setUrlInput(e$1.target.value),
									disabled: busy,
									className: "mcpModalControl",
									style: INPUT_STYLE$1
								}),
								originChanged ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: WARNING_TEXT_STYLE,
									"data-mcp-apps-origin-warning": true,
									children: t$1("addConnector.originChanged")
								}) : null
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								htmlFor: "dsh-mcp-connector-auth",
								style: LABEL_STYLE$1,
								children: t$1("addConnector.authentication")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								id: "dsh-mcp-connector-auth",
								value: authMode,
								onChange: (e$1) => setAuthMode(e$1.target.value),
								disabled: busy,
								style: {
									...selectStyle,
									...selectPopupStyle
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "none",
										children: t$1("addConnector.auth.none")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "header",
										children: t$1("addConnector.auth.header")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "oauth-dcr",
										children: t$1("addConnector.auth.oauthDcr")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "oauth-static",
										children: t$1("addConnector.auth.oauthStatic")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "oauth-m2m",
										children: t$1("addConnector.auth.oauthM2m")
									})
								]
							})]
						}),
						authMode !== "none" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FIELD_STYLE$1,
							"data-mcp-apps-header-editor": true,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: LABEL_STYLE$1,
									children: authMode === "header" ? t$1("addConnector.headers.label") : t$1("addConnector.headers.labelOauth")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: addHeaderRow,
									disabled: busy,
									style: LINK_BTN_STYLE,
									children: t$1("addConnector.headers.add")
								})]
							}), headerEntries.map((entry) => {
								const revealed = revealedHeaderIds.has(entry.id);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										gap: 6,
										alignItems: "center"
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "text",
											value: entry.key,
											onChange: (e$1) => {
												const val = e$1.target.value;
												setHeaderEntries((prev) => prev.map((item) => item.id === entry.id ? {
													...item,
													key: val
												} : item));
											},
											placeholder: t$1("addConnector.headers.namePlaceholder"),
											"aria-label": t$1("addConnector.headers.name"),
											disabled: busy,
											style: {
												...INPUT_STYLE$1,
												flex: "1 1 32%"
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: revealed ? "text" : "password",
											value: entry.value,
											onChange: (e$1) => {
												const val = e$1.target.value;
												setHeaderEntries((prev) => prev.map((item) => item.id === entry.id ? {
													...item,
													value: val
												} : item));
											},
											placeholder: entry.isMaskedSecret && !originChanged ? t$1("addConnector.headers.masked") : t$1("addConnector.headers.valuePlaceholder"),
											"aria-label": t$1("addConnector.headers.value"),
											disabled: busy,
											style: {
												...INPUT_STYLE$1,
												flex: "1 1 44%"
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setRevealedHeaderIds((prev) => {
												const next = new Set(prev);
												if (next.has(entry.id)) next.delete(entry.id);
												else next.add(entry.id);
												return next;
											}),
											disabled: busy,
											"aria-label": t$1(revealed ? "addConnector.headers.hideValue" : "addConnector.headers.showValue", { name: entry.key || String(entry.id) }),
											"aria-pressed": revealed,
											title: t$1(revealed ? "addConnector.headers.hideValue" : "addConnector.headers.showValue", { name: entry.key || String(entry.id) }),
											style: ICON_BTN_STYLE,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
												width: "15",
												height: "15",
												viewBox: "0 0 24 24",
												fill: "none",
												stroke: "currentColor",
												strokeWidth: "1.8",
												strokeLinecap: "round",
												strokeLinejoin: "round",
												"aria-hidden": "true",
												children: revealed ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 12c1-3 5-7 10-7s9 4 10 7c-1 3-5 7-10 7s-9-4-10-7Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
													cx: "12",
													cy: "12",
													r: "3"
												})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3 3l18 18" }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.6 10.6a2 2 0 0 0 2.8 2.8" }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.9 5.2A10.4 10.4 0 0 1 12 5c5 0 9 4 10 7a11.7 11.7 0 0 1-3.2 4.3" }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.2 6.2A11.8 11.8 0 0 0 2 12c1 3 5 7 10 7 1.5 0 2.9-.3 4.1-.8" })
												] })
											})
										}),
										headerEntries.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => removeHeaderRow(entry.id),
											disabled: busy,
											"aria-label": t$1("addConnector.headers.remove", { name: entry.key || entry.id }),
											style: ICON_BTN_STYLE,
											children: "✕"
										}) : null
									]
								}, entry.id);
							})]
						}) : null,
						authMode === "oauth-dcr" || authMode === "oauth-static" || authMode === "oauth-m2m" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							style: {
								display: "flex",
								gap: 8,
								alignItems: "flex-start",
								fontSize: 12,
								cursor: "pointer"
							},
							"data-mcp-apps-forward-headers": true,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: forwardHeaders,
								onChange: (e$1) => setForwardHeaders(e$1.target.checked),
								disabled: busy,
								style: { marginTop: 2 }
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t$1("addConnector.forward") })]
						}) : null,
						authMode === "oauth-static" || authMode === "oauth-m2m" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 10
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-oauth-client-id",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.clientId")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "dsh-mcp-oauth-client-id",
										type: "text",
										value: clientId,
										onChange: (e$1) => setClientId(e$1.target.value),
										disabled: busy,
										style: {
											...selectStyle,
											...selectPopupStyle
										}
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										htmlFor: "dsh-mcp-oauth-client-secret",
										style: LABEL_STYLE$1,
										children: [t$1("addConnector.clientSecret"), authMode === "oauth-static" ? t$1("addConnector.optional") : ""]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "dsh-mcp-oauth-client-secret",
										type: "password",
										value: clientSecret,
										onChange: (e$1) => setClientSecret(e$1.target.value),
										placeholder: hasExistingClientSecret && !originChanged ? "•••••••• (unchanged)" : "",
										disabled: busy,
										style: INPUT_STYLE$1
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-oauth-scopes",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.scopes")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "dsh-mcp-oauth-scopes",
										type: "text",
										value: scopesInput,
										onChange: (e$1) => setScopesInput(e$1.target.value),
										placeholder: t$1("addConnector.scopesPlaceholder"),
										disabled: busy,
										style: INPUT_STYLE$1
									})]
								})
							]
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAdvancedOpen((v$1) => !v$1),
							"aria-expanded": advancedOpen,
							style: ADVANCED_TOGGLE_STYLE,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								advancedOpen ? "▾" : "▸",
								" ",
								t$1("addConnector.advanced")
							] })
						}), advancedOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: ADVANCED_PANEL_STYLE,
							"data-mcp-apps-advanced-panel": true,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-transport",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.transport")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										id: "dsh-mcp-connector-transport",
										value: transport,
										onChange: (e$1) => setTransport(e$1.target.value),
										disabled: busy,
										style: {
											...selectStyle,
											...selectPopupStyle
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "streamable-http",
											children: t$1("addConnector.transport.streamable")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "sse",
											children: t$1("addConnector.transport.sse")
										})]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-timeout",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.timeout")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "dsh-mcp-connector-timeout",
										type: "number",
										min: 1,
										value: timeoutInput,
										onChange: (e$1) => setTimeoutInput(e$1.target.value),
										placeholder: t$1("addConnector.timeoutPlaceholder"),
										disabled: busy,
										className: "mcpModalControl",
										style: INPUT_STYLE$1
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-app-calls",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.appCalls")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										id: "dsh-mcp-connector-app-calls",
										value: allowAppToolCalls,
										onChange: (e$1) => setAllowAppToolCalls(e$1.target.value),
										disabled: busy,
										style: {
											...selectStyle,
											...selectPopupStyle
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "deny",
												children: t$1("addConnector.appCalls.deny")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "approve",
												children: t$1("addConnector.appCalls.approve")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "allow",
												children: t$1("addConnector.appCalls.allow")
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-app-messages",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.appMessages")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										id: "dsh-mcp-connector-app-messages",
										value: allowAppMessages,
										onChange: (e$1) => setAllowAppMessages(e$1.target.value),
										disabled: busy,
										style: {
											...selectStyle,
											...selectPopupStyle
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "approve",
												children: t$1("addConnector.appMessages.approve")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "allow",
												children: t$1("addConnector.appMessages.allow")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "deny",
												children: t$1("addConnector.appCalls.deny")
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-elicitation",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.elicitation")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										id: "dsh-mcp-connector-elicitation",
										value: elicitation,
										onChange: (e$1) => setElicitation(e$1.target.value),
										disabled: busy,
										style: {
											...selectStyle,
											...selectPopupStyle
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "form",
											children: t$1("addConnector.elicitation.form")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "deny",
											children: t$1("addConnector.appCalls.deny")
										})]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: FIELD_STYLE$1,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: "dsh-mcp-connector-max-retries",
										style: LABEL_STYLE$1,
										children: t$1("addConnector.retries")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "dsh-mcp-connector-max-retries",
										type: "number",
										min: 0,
										value: maxRetriesInput,
										onChange: (e$1) => setMaxRetriesInput(e$1.target.value),
										placeholder: t$1("addConnector.retriesPlaceholder"),
										disabled: busy,
										className: "mcpModalControl",
										style: INPUT_STYLE$1
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8,
										fontSize: 12,
										cursor: "pointer"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: enableTasks,
										onChange: (e$1) => setEnableTasks(e$1.target.checked),
										disabled: busy
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t$1("addConnector.enableTasks") })]
								})
							]
						}) : null] }),
						error$1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: ERROR_BOX_STYLE,
							role: "alert",
							children: error$1
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: FOOTER_STYLE$1,
							children: [
								!isEdit ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setError(null);
										setStep("url");
									},
									disabled: busy,
									style: {
										...SECONDARY_BTN_STYLE$1,
										marginRight: "auto"
									},
									children: t$1("addConnector.back")
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									disabled: busy,
									style: SECONDARY_BTN_STYLE$1,
									children: t$1("addConnector.cancel")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: busy,
									style: PRIMARY_BTN_STYLE$1,
									children: busy ? t$1("addConnector.saving") : isEdit ? t$1("addConnector.save") : t$1("addConnector.submitAdd")
								})
							]
						})
					]
				})
			]
		})
	});
}
const MODAL_STYLE_CSS = `
.mcpModalControl:focus-visible,
.mcpModalPrimary:focus-visible,
.mcpModalSecondary:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
.mcpModalPrimary:hover:not(:disabled) {
  filter: brightness(0.95);
}
.mcpModalSecondary:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.mcpModalPrimary:disabled,
.mcpModalSecondary:disabled,
.mcpModalControl:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
/* The native popup list is painted from the select's background; without an
   explicit colour it falls back to white in the dark theme. */
[data-mcp-apps-connector-modal] select option {
  background-color: var(--mcp-apps-popup-bg, var(--dsw-alias-bg-elevated, Canvas));
  color: var(--mcp-apps-popup-fg, var(--dsw-alias-label-primary, CanvasText));
}
`;
const BACKDROP_STYLE = {
	position: "fixed",
	inset: 0,
	background: "rgba(0, 0, 0, 0.45)",
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	padding: 16,
	zIndex: 9999
};
const DIALOG_STYLE = {
	width: "100%",
	maxWidth: 460,
	maxHeight: "90vh",
	overflowY: "auto",
	borderRadius: "var(--dsw-radius-lg, 14px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "var(--dsw-alias-bg-elevated, Canvas)",
	color: "var(--dsw-alias-label-primary, CanvasText)",
	boxShadow: "0 16px 40px rgba(0, 0, 0, 0.2)",
	padding: 20,
	fontSize: 13
};
const HEADER_STYLE$1 = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	marginBottom: 14
};
const TITLE_STYLE$1 = {
	margin: 0,
	fontSize: 16,
	fontWeight: 600
};
const CLOSE_BUTTON_STYLE = {
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #6b7280)",
	cursor: "pointer",
	fontSize: 14,
	padding: "4px 6px",
	borderRadius: 6
};
const BODY_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 12
};
const FIELD_STYLE$1 = {
	display: "flex",
	flexDirection: "column",
	gap: 4
};
const LABEL_STYLE$1 = {
	fontSize: 12,
	fontWeight: 600,
	color: "var(--dsw-alias-label-secondary, #374151)"
};
const INPUT_STYLE$1 = {
	font: "inherit",
	fontSize: 13,
	padding: "7px 10px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	width: "100%",
	boxSizing: "border-box"
};
const SELECT_STYLE = {
	...INPUT_STYLE$1,
	background: "var(--dsw-alias-bg-elevated, Canvas)",
	color: "var(--dsw-alias-label-primary, CanvasText)"
};
const HINT_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-label-tertiary, #6b7280)"
};
const INFO_BOX_STYLE = {
	fontSize: 12,
	lineHeight: 1.45,
	padding: "8px 10px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	background: "color-mix(in srgb, currentColor 5%, transparent)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))"
};
const ERROR_BOX_STYLE = {
	fontSize: 12,
	padding: "8px 10px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	background: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 10%, transparent)",
	color: "var(--dsw-alias-state-error-primary, #b42318)"
};
const WARNING_TEXT_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-state-warning-primary, #b54708)"
};
const ADVANCED_TOGGLE_STYLE = {
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #4b5563)",
	cursor: "pointer",
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "2px 0"
};
const ADVANCED_PANEL_STYLE = {
	marginTop: 8,
	padding: 10,
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	display: "flex",
	flexDirection: "column",
	gap: 10
};
const FOOTER_STYLE$1 = {
	display: "flex",
	justifyContent: "flex-end",
	gap: 8,
	marginTop: 6
};
const SECONDARY_BTN_STYLE$1 = {
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "6px 12px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const PRIMARY_BTN_STYLE$1 = {
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "6px 14px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid transparent",
	background: "var(--dsw-alias-state-info-primary, #2563eb)",
	color: "#ffffff",
	cursor: "pointer"
};
const LINK_BTN_STYLE = {
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-state-info-primary, #2563eb)",
	cursor: "pointer",
	fontSize: 11,
	fontWeight: 600,
	padding: 0
};
const ICON_BTN_STYLE = {
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "transparent",
	color: "inherit",
	borderRadius: 6,
	padding: "4px 7px",
	cursor: "pointer",
	fontSize: 11
};

//#endregion
//#region src/client/ToolsDrawer.tsx
const GENERAL_NAMESPACE = "General";
const GENERAL_KEY = "__general__";
const COPIED_FEEDBACK_MS = 1500;
function groupKey(group) {
	return group.isGeneral ? GENERAL_KEY : `ns:${group.namespace}`;
}
/**
* Groups a server's tools into clean collapsible namespaces derived from
* `rawName`:
* 1. Dotted prefix (`spark.get_kpis` -> namespace `spark`, display `get_kpis`).
* 2. Underscore prefix when >=2 non-dotted tools share the same leading token
*    (`powerhive_dashboard`, `powerhive_map` -> namespace `powerhive`).
* 3. Remaining standalone tools -> `General` (`isGeneral: true`, always sorted last).
*/
function groupToolsByNamespace(tools) {
	const underscoreCounts = /* @__PURE__ */ new Map();
	for (const tool of tools) {
		const dotIdx = tool.rawName.indexOf(".");
		if (dotIdx > 0 && dotIdx < tool.rawName.length - 1) continue;
		const underIdx = tool.rawName.indexOf("_");
		if (underIdx > 0 && underIdx < tool.rawName.length - 1) {
			const prefix = tool.rawName.slice(0, underIdx);
			underscoreCounts.set(prefix, (underscoreCounts.get(prefix) ?? 0) + 1);
		}
	}
	const buckets = /* @__PURE__ */ new Map();
	const generalItems = [];
	const addToBucket = (namespace, item) => {
		const list = buckets.get(namespace);
		if (list) list.push(item);
		else buckets.set(namespace, [item]);
	};
	for (const tool of tools) {
		const dotIdx = tool.rawName.indexOf(".");
		if (dotIdx > 0 && dotIdx < tool.rawName.length - 1) {
			addToBucket(tool.rawName.slice(0, dotIdx), {
				tool,
				displayName: tool.rawName.slice(dotIdx + 1)
			});
			continue;
		}
		const underIdx = tool.rawName.indexOf("_");
		if (underIdx > 0 && underIdx < tool.rawName.length - 1) {
			const prefix = tool.rawName.slice(0, underIdx);
			if ((underscoreCounts.get(prefix) ?? 0) >= 2) {
				addToBucket(prefix, {
					tool,
					displayName: tool.rawName.slice(underIdx + 1)
				});
				continue;
			}
		}
		generalItems.push({
			tool,
			displayName: tool.rawName
		});
	}
	const sortItems = (items) => {
		items.sort((a$1, b$1) => a$1.displayName.localeCompare(b$1.displayName, void 0, { sensitivity: "base" }) || a$1.tool.rawName.localeCompare(b$1.tool.rawName));
	};
	const groups = [];
	for (const [namespace, items] of buckets.entries()) {
		sortItems(items);
		groups.push({
			namespace,
			items,
			uiCount: items.filter((i) => i.tool.hasUi).length
		});
	}
	groups.sort((a$1, b$1) => a$1.namespace.localeCompare(b$1.namespace, void 0, { sensitivity: "base" }));
	if (generalItems.length > 0) {
		sortItems(generalItems);
		groups.push({
			namespace: GENERAL_NAMESPACE,
			items: generalItems,
			uiCount: generalItems.filter((i) => i.tool.hasUi).length,
			isGeneral: true
		});
	}
	return groups;
}
function ToolsDrawer({ serverName, tools }) {
	const t$1 = useTranslate();
	const baseId = (0, react.useId)();
	const [filterText, setFilterText] = (0, react.useState)("");
	const [category, setCategory] = (0, react.useState)("all");
	const [collapsedGroups, setCollapsedGroups] = (0, react.useState)(() => /* @__PURE__ */ new Set());
	const [copiedTool, setCopiedTool] = (0, react.useState)(null);
	const copyTimerRef = (0, react.useRef)(null);
	const mountedRef = (0, react.useRef)(true);
	const searchInputRef = (0, react.useRef)(null);
	(0, react.useEffect)(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			if (copyTimerRef.current !== null) {
				clearTimeout(copyTimerRef.current);
				copyTimerRef.current = null;
			}
		};
	}, []);
	const totalCount = tools.length;
	const uiCount = (0, react.useMemo)(() => tools.filter((tool) => tool.hasUi).length, [tools]);
	const appOnlyCount = (0, react.useMemo)(() => tools.filter((tool) => tool.visibility === "app").length, [tools]);
	const effectiveCategory = category === "ui" && uiCount === 0 || category === "app" && appOnlyCount === 0 ? "all" : category;
	const allGroups = (0, react.useMemo)(() => groupToolsByNamespace(tools), [tools]);
	const trimmedNeedle = filterText.trim();
	const lowerNeedle = trimmedNeedle.toLowerCase();
	const isSearching = trimmedNeedle.length > 0;
	const isFiltered = isSearching || effectiveCategory !== "all";
	const visibleGroups = (0, react.useMemo)(() => {
		return allGroups.map((group) => {
			const items = group.items.filter(({ tool }) => {
				if (effectiveCategory === "ui" && !tool.hasUi) return false;
				if (effectiveCategory === "app" && tool.visibility !== "app") return false;
				if (lowerNeedle && !tool.rawName.toLowerCase().includes(lowerNeedle)) return false;
				return true;
			});
			return {
				namespace: group.namespace,
				items,
				uiCount: items.filter((i) => i.tool.hasUi).length,
				...group.isGeneral ? { isGeneral: true } : {}
			};
		}).filter((group) => group.items.length > 0);
	}, [
		allGroups,
		effectiveCategory,
		lowerNeedle
	]);
	const filteredCount = (0, react.useMemo)(() => visibleGroups.reduce((sum, g$1) => sum + g$1.items.length, 0), [visibleGroups]);
	if (totalCount === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		"data-mcp-apps-tools-drawer": serverName,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: EMPTY_STYLE,
			children: t$1("tools.empty")
		})
	});
	const allVisibleCollapsed = visibleGroups.length > 0 && visibleGroups.every((g$1) => collapsedGroups.has(groupKey(g$1)));
	const toggleGroup = (gKey) => {
		setCollapsedGroups((prev) => {
			const next = new Set(prev);
			if (next.has(gKey)) next.delete(gKey);
			else next.add(gKey);
			return next;
		});
	};
	const toggleAllGroups = () => {
		if (allVisibleCollapsed) setCollapsedGroups(/* @__PURE__ */ new Set());
		else setCollapsedGroups(new Set(visibleGroups.map(groupKey)));
	};
	const handleCopy = async (rawName) => {
		if (typeof navigator === "undefined" || !navigator.clipboard || typeof navigator.clipboard.writeText !== "function") return;
		try {
			await navigator.clipboard.writeText(rawName);
		} catch {
			return;
		}
		if (!mountedRef.current) return;
		setCopiedTool(rawName);
		if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
		copyTimerRef.current = setTimeout(() => {
			if (mountedRef.current) setCopiedTool((current) => current === rawName ? null : current);
			copyTimerRef.current = null;
		}, COPIED_FEEDBACK_MS);
	};
	const statusAnnouncement = copiedTool ? t$1("tools.copiedAnnouncement", { name: copiedTool }) : isFiltered ? t$1("tools.showingAnnouncement", {
		shown: filteredCount,
		total: totalCount
	}) : "";
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		"data-mcp-apps-tools-drawer": serverName,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: TOOLS_DRAWER_CSS }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				style: SR_ONLY_STYLE,
				children: statusAnnouncement
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: TOOLBAR_STYLE$1,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: SEARCH_WRAPPER_STYLE$1,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								"aria-hidden": "true",
								width: "13",
								height: "13",
								viewBox: "0 0 16 16",
								fill: "none",
								style: SEARCH_ICON_STYLE$1,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
									cx: "7",
									cy: "7",
									r: "4.75",
									stroke: "currentColor",
									strokeWidth: "1.5"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: "M10.5 10.5L13.75 13.75",
									stroke: "currentColor",
									strokeWidth: "1.5",
									strokeLinecap: "round"
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								ref: searchInputRef,
								type: "text",
								value: filterText,
								onChange: (e$1) => setFilterText(e$1.target.value),
								placeholder: t$1("tools.filter.placeholder"),
								"aria-label": `Filter tools for ${serverName}`,
								className: "mcpToolsControl",
								style: {
									...FILTER_INPUT_STYLE,
									paddingRight: filterText ? 24 : 8
								}
							}),
							filterText ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setFilterText("");
									searchInputRef.current?.focus();
								},
								"aria-label": t$1("tools.filter.clear"),
								className: "mcpToolsControl",
								style: CLEAR_BTN_STYLE,
								children: "×"
							}) : null
						]
					}),
					uiCount > 0 || appOnlyCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: PILL_GROUP_STYLE,
						role: "group",
						"aria-label": t$1("tools.filter.group"),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": effectiveCategory === "all",
								onClick: () => setCategory("all"),
								className: "mcpToolsControl",
								style: effectiveCategory === "all" ? PILL_BTN_ACTIVE_STYLE : PILL_BTN_STYLE,
								children: [
									t$1("connectors.filter.all"),
									" (",
									totalCount,
									")"
								]
							}),
							uiCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": effectiveCategory === "ui",
								onClick: () => setCategory("ui"),
								className: "mcpToolsControl",
								style: effectiveCategory === "ui" ? PILL_BTN_ACTIVE_STYLE : PILL_BTN_STYLE,
								children: [
									"UI Apps (",
									uiCount,
									")"
								]
							}) : null,
							appOnlyCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": effectiveCategory === "app",
								onClick: () => setCategory("app"),
								className: "mcpToolsControl",
								style: effectiveCategory === "app" ? PILL_BTN_ACTIVE_STYLE : PILL_BTN_STYLE,
								children: [
									t$1("tools.filter.app"),
									" (",
									appOnlyCount,
									")"
								]
							}) : null
						]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							marginLeft: "auto"
						},
						children: [isFiltered ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: COUNTER_STYLE,
							"data-mcp-apps-tools-counter": true,
							children: t$1("tools.showing", {
								shown: filteredCount,
								total: totalCount
							})
						}) : null, visibleGroups.length > 1 && !isSearching ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: toggleAllGroups,
							className: "mcpToolsControl",
							style: COLLAPSE_ALL_BTN_STYLE,
							children: allVisibleCollapsed ? t$1("tools.expandAll") : t$1("tools.collapseAll")
						}) : null]
					})
				]
			}),
			visibleGroups.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: EMPTY_STYLE,
				children: t$1("tools.emptyFiltered")
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: SCROLL_CONTAINER_STYLE,
				"data-mcp-apps-tools-scroll": true,
				children: visibleGroups.map((group, idx) => {
					const gKey = groupKey(group);
					const panelId = `${baseId}-group-${idx}`;
					const expanded = isSearching || !collapsedGroups.has(gKey);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: GROUP_SECTION_STYLE,
						"data-mcp-apps-tool-group": group.namespace,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isSearching,
							"aria-expanded": expanded,
							"aria-controls": panelId,
							onClick: () => {
								if (!isSearching) toggleGroup(gKey);
							},
							className: "mcpToolsGroupHeader",
							style: {
								...GROUP_HEADER_BTN_STYLE,
								cursor: isSearching ? "default" : "pointer"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
									"aria-hidden": "true",
									width: "10",
									height: "10",
									viewBox: "0 0 10 10",
									fill: "none",
									className: "mcpToolsChevron",
									"data-expanded": expanded ? "true" : "false",
									style: { flex: "0 0 auto" },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
										d: "M3.5 2L6.5 5L3.5 8",
										stroke: "currentColor",
										strokeWidth: "1.5",
										strokeLinecap: "round",
										strokeLinejoin: "round"
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontWeight: 600,
										fontSize: 12
									},
									children: group.isGeneral ? t$1("tools.namespace.general") : group.namespace
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: GROUP_COUNT_PILL_STYLE,
									children: group.items.length
								}),
								group.uiCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: GROUP_UI_COUNT_STYLE,
									children: [group.uiCount, " UI"]
								}) : null
							]
						}), expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							id: panelId,
							style: TOOL_GRID_STYLE,
							children: group.items.map(({ tool, displayName }) => {
								const labelText = isSearching && !displayName.toLowerCase().includes(lowerNeedle) && tool.rawName.toLowerCase().includes(lowerNeedle) ? tool.rawName : displayName;
								const isCopied = copiedTool === tool.rawName;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleCopy(tool.rawName);
									},
									title: t$1("tools.copy", { name: tool.rawName }),
									className: "mcpToolsCard",
									style: TOOL_CARD_STYLE,
									"data-mcp-apps-tool-card": tool.rawName,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: TOOL_NAME_STYLE,
										children: highlightMatch(labelText, filterText)
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 4,
											flex: "0 0 auto"
										},
										children: isCopied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: COPIED_PILL_STYLE,
											"data-mcp-apps-copied": true,
											children: t$1("tools.copied")
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
											tool.visibility === "app" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: APP_PILL_STYLE,
												children: t$1("tools.appPill")
											}) : null,
											tool.hasUi ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: UI_PILL_STYLE,
												children: "UI"
											}) : null,
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
												"aria-hidden": "true",
												width: "11",
												height: "11",
												viewBox: "0 0 16 16",
												fill: "none",
												className: "mcpToolsCopyIcon",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
													x: "5",
													y: "5",
													width: "8.5",
													height: "8.5",
													rx: "1.5",
													stroke: "currentColor",
													strokeWidth: "1.4"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
													d: "M11 5V3.5A1.5 1.5 0 0 0 9.5 2H3.5A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5",
													stroke: "currentColor",
													strokeWidth: "1.4"
												})]
											})
										] })
									})]
								}, tool.publicName);
							})
						}) : null]
					}, gKey);
				})
			})
		]
	});
}
const TOOLS_DRAWER_CSS = `
.mcpToolsControl:focus-visible,
.mcpToolsGroupHeader:focus-visible,
.mcpToolsCard:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
.mcpToolsControl:hover:not(:disabled),
.mcpToolsGroupHeader:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.mcpToolsCard:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
  border-color: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.24));
}
.mcpToolsCopyIcon {
  opacity: 0;
  transition: opacity 120ms ease;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  flex: 0 0 auto;
}
.mcpToolsCard:hover .mcpToolsCopyIcon,
.mcpToolsCard:focus-visible .mcpToolsCopyIcon {
  opacity: 0.55;
}
.mcpToolsChevron {
  transition: transform 150ms ease;
  transform: rotate(0deg);
}
.mcpToolsChevron[data-expanded='true'] {
  transform: rotate(90deg);
}
@media (prefers-reduced-motion: reduce) {
  .mcpToolsChevron,
  .mcpToolsCopyIcon {
    transition: none;
  }
}
`;
const SR_ONLY_STYLE = {
	position: "absolute",
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0
};
const TOOLBAR_STYLE$1 = {
	display: "flex",
	alignItems: "center",
	gap: 8,
	flexWrap: "wrap",
	marginBottom: 8
};
const SEARCH_WRAPPER_STYLE$1 = {
	position: "relative",
	display: "flex",
	alignItems: "center",
	flex: "1 1 180px",
	maxWidth: 260
};
const SEARCH_ICON_STYLE$1 = {
	position: "absolute",
	left: 8,
	pointerEvents: "none",
	color: "var(--dsw-alias-label-tertiary, #6b7280)"
};
const FILTER_INPUT_STYLE = {
	font: "inherit",
	fontSize: 12,
	padding: "4px 8px 4px 26px",
	borderRadius: 6,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "transparent",
	color: "inherit",
	width: "100%",
	boxSizing: "border-box"
};
const CLEAR_BTN_STYLE = {
	position: "absolute",
	right: 4,
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #6b7280)",
	cursor: "pointer",
	fontSize: 14,
	lineHeight: 1,
	padding: "1px 5px",
	borderRadius: 4
};
const PILL_GROUP_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	gap: 2,
	padding: 2,
	borderRadius: 7,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14))"
};
const PILL_BTN_STYLE = {
	font: "inherit",
	fontSize: 11,
	fontWeight: 500,
	padding: "2px 7px",
	borderRadius: 5,
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #4b5563)",
	cursor: "pointer"
};
const PILL_BTN_ACTIVE_STYLE = {
	...PILL_BTN_STYLE,
	fontWeight: 600,
	background: "color-mix(in srgb, currentColor 10%, transparent)",
	color: "var(--dsw-alias-label-primary, inherit)"
};
const COUNTER_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-label-tertiary, #6b7280)",
	whiteSpace: "nowrap"
};
const COLLAPSE_ALL_BTN_STYLE = {
	font: "inherit",
	fontSize: 11,
	fontWeight: 500,
	padding: "2px 7px",
	borderRadius: 5,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14))",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #4b5563)",
	cursor: "pointer"
};
const EMPTY_STYLE = {
	fontSize: 12,
	color: "var(--dsw-alias-label-tertiary, #6b7280)",
	padding: "8px 0"
};
const SCROLL_CONTAINER_STYLE = {
	maxHeight: 380,
	overflowY: "auto",
	display: "flex",
	flexDirection: "column",
	gap: 8,
	padding: "4px 2px 4px 0",
	borderTop: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06))",
	borderBottom: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06))"
};
const GROUP_SECTION_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 6
};
const GROUP_HEADER_BTN_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	gap: 6,
	alignSelf: "flex-start",
	padding: "3px 6px",
	borderRadius: 6,
	border: "none",
	background: "transparent",
	color: "inherit",
	font: "inherit",
	cursor: "pointer"
};
const GROUP_COUNT_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "0 6px",
	borderRadius: 999,
	background: "color-mix(in srgb, currentColor 8%, transparent)",
	color: "var(--dsw-alias-label-secondary, #4b5563)"
};
const GROUP_UI_COUNT_STYLE = {
	fontSize: 10,
	fontWeight: 500,
	color: "var(--dsw-alias-state-info-primary, #2563eb)"
};
const TOOL_GRID_STYLE = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
	gap: 6
};
const TOOL_CARD_STYLE = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: 8,
	padding: "6px 9px",
	borderRadius: 7,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	background: "color-mix(in srgb, currentColor 3%, transparent)",
	color: "inherit",
	font: "inherit",
	textAlign: "left",
	cursor: "pointer",
	minWidth: 0
};
const TOOL_NAME_STYLE = {
	fontFamily: "var(--dsw-font-mono, monospace)",
	fontSize: 11,
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
	minWidth: 0
};
const UI_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 5px",
	borderRadius: 4,
	background: "color-mix(in srgb, var(--dsw-alias-state-info-primary, #2563eb) 12%, transparent)",
	color: "var(--dsw-alias-state-info-primary, #2563eb)"
};
const APP_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 500,
	padding: "1px 5px",
	borderRadius: 4,
	background: "color-mix(in srgb, currentColor 8%, transparent)",
	color: "var(--dsw-alias-label-tertiary, #6b7280)"
};
const COPIED_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 5px",
	borderRadius: 4,
	background: "color-mix(in srgb, var(--dsw-alias-state-success-primary, #059669) 14%, transparent)",
	color: "var(--dsw-alias-state-success-primary, #059669)"
};

//#endregion
//#region src/client/json-import.ts
const JSON_IMPORT_MAX_BYTES = 1024 * 1024;
const SERVER_NAME_REGEX = /^(?!.*__)(?!.*_$)[a-zA-Z0-9_-]+$/;
const FORBIDDEN_SERVER_NAMES = new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function normalizeTransport(value) {
	if (typeof value !== "string") return null;
	const normalized = value.trim().toLowerCase();
	if (normalized === "streamablehttp" || normalized === "streamable-http" || normalized === "streamable_http" || normalized === "http") return "streamable-http";
	if (normalized === "sse") return "sse";
	if (normalized === "stdio") return "stdio";
	return null;
}
function parseHeaders(raw, issues, name) {
	if (raw === void 0) return void 0;
	if (!isRecord(raw)) {
		issues.push({
			name,
			code: "invalidHeaders"
		});
		return;
	}
	const headers = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!key || typeof value !== "string" || /[\r\n\0]/.test(key) || /[\r\n\0]/.test(value)) {
			issues.push({
				name,
				code: "invalidHeaders"
			});
			return;
		}
		if (value.length > 0) headers[key] = value;
	}
	return Object.keys(headers).length > 0 ? headers : void 0;
}
function parsePolicy(raw, field, name, issues) {
	if (raw === void 0) return void 0;
	if (typeof raw === "boolean") return raw;
	if (raw === "deny" || raw === "approve" || raw === "allow") return raw;
	issues.push({
		name,
		code: "invalidField",
		detail: field
	});
}
function parseMcpServersJson(text) {
	let root;
	try {
		root = JSON.parse(text.replace(/^\uFEFF/, ""));
	} catch {
		return {
			ok: false,
			error: "invalid-json"
		};
	}
	if (!isRecord(root) || !isRecord(root.mcpServers)) return {
		ok: false,
		error: "missing-mcp-servers"
	};
	const entries = Object.entries(root.mcpServers);
	if (entries.length === 0) return {
		ok: false,
		error: "missing-mcp-servers"
	};
	const servers = [];
	const issues = [];
	const seen = /* @__PURE__ */ new Set();
	for (const [rawName, rawConfig] of entries) {
		const name = rawName.trim();
		const issueLabel = name || rawName || "(unnamed)";
		if (!name || FORBIDDEN_SERVER_NAMES.has(name) || !SERVER_NAME_REGEX.test(name)) {
			issues.push({
				name: issueLabel,
				code: "invalidName"
			});
			continue;
		}
		if (seen.has(name)) {
			issues.push({
				name,
				code: "duplicateName"
			});
			continue;
		}
		seen.add(name);
		if (!isRecord(rawConfig)) {
			issues.push({
				name,
				code: "invalidEntry"
			});
			continue;
		}
		const entryIssues = [];
		let displayName;
		if (rawConfig.name !== void 0) if (typeof rawConfig.name !== "string" || /[\r\n\0]/.test(rawConfig.name)) entryIssues.push({
			name,
			code: "invalidField",
			detail: "name"
		});
		else {
			const trimmedDisplayName = rawConfig.name.trim();
			if (trimmedDisplayName.length > MAX_SERVER_DISPLAY_NAME_LENGTH) entryIssues.push({
				name,
				code: "invalidField",
				detail: "name"
			});
			else if (trimmedDisplayName) displayName = trimmedDisplayName;
		}
		const rawTransport = rawConfig.transport !== void 0 ? rawConfig.transport : rawConfig.type;
		const hasStdioHint = rawTransport === "stdio" || rawConfig.command !== void 0 || rawConfig.args !== void 0 || rawConfig.env !== void 0;
		let transport = "streamable-http";
		if (rawTransport === void 0 || rawTransport === null || rawTransport === "") {
			if (hasStdioHint) entryIssues.push({
				name,
				code: "stdioNotSupported"
			});
		} else {
			const normalized = normalizeTransport(rawTransport);
			if (normalized === "stdio") entryIssues.push({
				name,
				code: "stdioNotSupported"
			});
			else if (normalized === null) entryIssues.push({
				name,
				code: "unsupportedType",
				detail: typeof rawTransport === "string" ? rawTransport : String(rawTransport)
			});
			else transport = normalized;
		}
		const rawUrl = rawConfig.url;
		const url = typeof rawUrl === "string" ? rawUrl.trim() : "";
		if (!url) entryIssues.push({
			name,
			code: "missingUrl"
		});
		const headers = parseHeaders(rawConfig.headers, entryIssues, name);
		let toolCallTimeoutMs;
		const rawTimeout = rawConfig.toolCallTimeoutMs !== void 0 ? rawConfig.toolCallTimeoutMs : rawConfig.timeout;
		if (rawTimeout !== void 0) if (typeof rawTimeout !== "number" || !Number.isFinite(rawTimeout) || rawTimeout < 1) entryIssues.push({
			name,
			code: "invalidField",
			detail: "timeout"
		});
		else toolCallTimeoutMs = Math.floor(rawTimeout);
		const allowAppToolCalls = rawConfig.allowAppToolCalls === void 0 ? "allow" : parsePolicy(rawConfig.allowAppToolCalls, "allowAppToolCalls", name, entryIssues);
		const allowAppMessages = parsePolicy(rawConfig.allowAppMessages, "allowAppMessages", name, entryIssues);
		let elicitation;
		if (rawConfig.elicitation !== void 0) if (rawConfig.elicitation === "deny" || rawConfig.elicitation === "form") elicitation = rawConfig.elicitation;
		else entryIssues.push({
			name,
			code: "invalidField",
			detail: "elicitation"
		});
		let enableTasks;
		if (rawConfig.enableTasks !== void 0) if (typeof rawConfig.enableTasks === "boolean") enableTasks = rawConfig.enableTasks;
		else entryIssues.push({
			name,
			code: "invalidField",
			detail: "enableTasks"
		});
		let maxMessageBytes;
		if (rawConfig.maxMessageBytes !== void 0) if (typeof rawConfig.maxMessageBytes === "number" && Number.isFinite(rawConfig.maxMessageBytes) && rawConfig.maxMessageBytes >= 1) maxMessageBytes = Math.floor(rawConfig.maxMessageBytes);
		else entryIssues.push({
			name,
			code: "invalidField",
			detail: "maxMessageBytes"
		});
		let oauth;
		if (rawConfig.oauth !== void 0) if (rawConfig.oauth === true) oauth = true;
		else if (isRecord(rawConfig.oauth)) oauth = rawConfig.oauth;
		else entryIssues.push({
			name,
			code: "invalidOAuth"
		});
		if (entryIssues.length > 0) {
			issues.push(...entryIssues);
			continue;
		}
		servers.push({
			name,
			...displayName !== void 0 ? { displayName } : {},
			transport,
			url,
			...headers ? { headers } : {},
			...toolCallTimeoutMs !== void 0 ? { toolCallTimeoutMs } : {},
			...allowAppToolCalls !== void 0 ? { allowAppToolCalls } : {},
			...allowAppMessages !== void 0 ? { allowAppMessages } : {},
			...elicitation !== void 0 ? { elicitation } : {},
			...enableTasks !== void 0 ? { enableTasks } : {},
			...maxMessageBytes !== void 0 ? { maxMessageBytes } : {},
			...oauth !== void 0 ? { oauth } : {}
		});
	}
	return {
		ok: true,
		servers,
		issues
	};
}
/** Convert a parsed entry into the payload accepted by `mcp-apps/servers/upsert`. */
function toUpsertPayload(server) {
	return {
		name: server.name,
		displayName: server.displayName ?? "",
		transport: server.transport,
		url: server.url,
		...server.headers ? { headers: server.headers } : {},
		...server.toolCallTimeoutMs !== void 0 ? { toolCallTimeoutMs: server.toolCallTimeoutMs } : {},
		...server.allowAppToolCalls !== void 0 ? { allowAppToolCalls: server.allowAppToolCalls } : {},
		...server.allowAppMessages !== void 0 ? { allowAppMessages: server.allowAppMessages } : {},
		...server.elicitation !== void 0 ? { elicitation: server.elicitation } : {},
		...server.enableTasks !== void 0 ? { enableTasks: server.enableTasks } : {},
		...server.maxMessageBytes !== void 0 ? { maxMessageBytes: server.maxMessageBytes } : {},
		...server.oauth !== void 0 ? { oauth: server.oauth } : {}
	};
}

//#endregion
//#region src/client/ConnectorsPage.tsx
const STATUS_POLL_INTERVAL_MS = 5e3;
const MONOGRAM_PALETTE = [
	"#2563eb",
	"#059669",
	"#7c3aed",
	"#d97706",
	"#db2777",
	"#0891b2"
];
function monogramColor(name) {
	let hash = 0;
	for (let i = 0; i < name.length; i++) hash = hash * 31 + name.charCodeAt(i) >>> 0;
	return MONOGRAM_PALETTE[hash % MONOGRAM_PALETTE.length];
}
function monogramText(name) {
	return (name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2) || name.slice(0, 2) || "?").toUpperCase();
}
function serverDisplayName(server, fallback) {
	return server.displayName || fallback;
}
function needsAttention(server) {
	if (!server.connected) return true;
	if (server.oauth && server.oauth.state !== "authenticated") return true;
	if (server.lastError) return true;
	return false;
}
function authorizationLabel(server, t$1) {
	if (server.authKind === "oauth") return t$1("connectors.auth.oauth");
	if (server.authKind === "m2m") return t$1("connectors.auth.m2m");
	if (server.authKind === "header") return t$1("connectors.auth.header");
	if (server.authKind === "none") return t$1("connectors.auth.none");
	if (server.oauth) return server.oauth.grantType === "client_credentials" ? t$1("connectors.auth.m2m") : t$1("connectors.auth.oauth");
	return t$1("connectors.auth.none");
}
function parseMaskedConfigs(value) {
	const map = {};
	if (!Array.isArray(value)) return map;
	for (const item of value) {
		if (!item || typeof item !== "object") continue;
		const cfg = item;
		if (typeof cfg.name !== "string" || typeof cfg.url !== "string") continue;
		if (cfg.transport !== "sse" && cfg.transport !== "streamable-http") continue;
		map[cfg.name] = item;
	}
	return map;
}
async function readFileText(file) {
	if (typeof file.text === "function") return file.text();
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
		reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error("Could not read file"));
		reader.readAsText(file);
	});
}
function ConnectorsPage({ connection, on }) {
	const t$1 = useTranslate();
	const [servers, setServers] = (0, react.useState)(null);
	const [uiConfigs, setUiConfigs] = (0, react.useState)({});
	const [tasks, setTasks] = (0, react.useState)([]);
	const [loadError, setLoadError] = (0, react.useState)(null);
	const [search, setSearch] = (0, react.useState)("");
	const [statusFilter, setStatusFilter] = (0, react.useState)("all");
	const [expanded, setExpanded] = (0, react.useState)(/* @__PURE__ */ new Set());
	const [openMenu, setOpenMenu] = (0, react.useState)(null);
	const [modalState, setModalState] = (0, react.useState)(null);
	const [deleteTarget, setDeleteTarget] = (0, react.useState)(null);
	const [deleting, setDeleting] = (0, react.useState)(false);
	const [deleteError, setDeleteError] = (0, react.useState)(null);
	const [importBusy, setImportBusy] = (0, react.useState)(false);
	const [dragActive, setDragActive] = (0, react.useState)(false);
	const [importNotice, setImportNotice] = (0, react.useState)(null);
	const mountedRef = (0, react.useRef)(true);
	const refreshSeqRef = (0, react.useRef)(0);
	const dragDepthRef = (0, react.useRef)(0);
	const fileInputRef = (0, react.useRef)(null);
	const refresh = (0, react.useCallback)(async () => {
		const seq = ++refreshSeqRef.current;
		try {
			const [statusRes, configRes, taskRes] = await Promise.all([
				connection.rpc.call("/api", "mcp-apps/servers/status", null),
				connection.rpc.call("/api", "mcp-apps/servers/config", null).catch(() => null),
				connection.rpc.call("/api", "mcp-apps/tasks/list", null).catch(() => null)
			]);
			if (!mountedRef.current || seq !== refreshSeqRef.current) return;
			if (configRes && configRes.ok) setUiConfigs(parseMaskedConfigs(configRes.value));
			if (taskRes && taskRes.ok && Array.isArray(taskRes.value)) setTasks(taskRes.value.map(parseActiveTask).filter((t$2) => t$2 !== null));
			if (!statusRes.ok) {
				setLoadError(statusRes.error.message);
				return;
			}
			if (!Array.isArray(statusRes.value)) return;
			setServers(statusRes.value.map(parseServerStatus).filter((s$1) => s$1 !== null));
			setLoadError(null);
		} catch (err) {
			if (mountedRef.current && seq === refreshSeqRef.current) setLoadError(err instanceof Error ? err.message : String(err));
		}
	}, [connection]);
	(0, react.useEffect)(() => {
		mountedRef.current = true;
		refresh();
		const interval = setInterval(() => {
			if (mountedRef.current) refresh();
		}, STATUS_POLL_INTERVAL_MS);
		let unlistenReset;
		let unlistenChanged;
		let unlistenTasks;
		if (typeof on === "function") {
			unlistenReset = on("connection/reset", () => {
				refresh();
			});
			unlistenChanged = on("ui-tools/changed", () => {
				refresh();
			});
			unlistenTasks = on("tasks/changed", () => {
				refresh();
			});
		}
		return () => {
			mountedRef.current = false;
			clearInterval(interval);
			unlistenReset?.();
			unlistenChanged?.();
			unlistenTasks?.();
		};
	}, [refresh, on]);
	(0, react.useEffect)(() => {
		if (!openMenu) return;
		const handleOutside = () => setOpenMenu(null);
		window.addEventListener("click", handleOutside);
		return () => {
			window.removeEventListener("click", handleOutside);
		};
	}, [openMenu]);
	const filteredServers = (0, react.useMemo)(() => {
		if (!servers) return [];
		const needle = search.trim().toLowerCase();
		return servers.filter((server) => {
			if (statusFilter === "connected" && (!server.connected || server.oauth && server.oauth.state !== "authenticated")) return false;
			if (statusFilter === "attention" && !needsAttention(server)) return false;
			if (needle === "") return true;
			if (serverDisplayName(server, server.name).toLowerCase().includes(needle)) return true;
			if (server.name.toLowerCase().includes(needle)) return true;
			return (server.tools ?? []).some((t$2) => t$2.rawName.toLowerCase().includes(needle));
		});
	}, [
		servers,
		search,
		statusFilter
	]);
	const toggleExpanded = (name) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(name)) next.delete(name);
			else next.add(name);
			return next;
		});
	};
	const handleConfirmRemove = async () => {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		setDeleteError(null);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/remove", { server: deleteTarget });
			if (!res.ok) {
				setDeleteError(res.error.message);
				return;
			}
			setDeleteTarget(null);
			refresh();
		} catch (err) {
			setDeleteError(err instanceof Error ? err.message : String(err));
		} finally {
			setDeleting(false);
		}
	};
	const openEditFor = async (name) => {
		let config$1 = uiConfigs[name];
		if (!config$1) try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/config", null);
			if (res.ok) {
				const parsed = parseMaskedConfigs(res.value);
				setUiConfigs(parsed);
				config$1 = parsed[name];
			}
		} catch {}
		if (config$1) setModalState({
			mode: "edit",
			config: config$1
		});
	};
	const localizeImportIssue = (0, react.useCallback)((issue$1) => {
		return t$1(`connectors.importJson.error.${issue$1.code}`, {
			name: issue$1.name || "?",
			detail: issue$1.detail ?? ""
		});
	}, [t$1]);
	const handleImportFile = (0, react.useCallback)(async (file) => {
		if (!file || importBusy) return;
		if (typeof file.size === "number" && file.size > JSON_IMPORT_MAX_BYTES) {
			setImportNotice({
				tone: "error",
				summary: t$1("connectors.importJson.fileTooLarge"),
				details: []
			});
			return;
		}
		setImportBusy(true);
		setImportNotice(null);
		try {
			let text;
			try {
				text = await readFileText(file);
			} catch {
				setImportNotice({
					tone: "error",
					summary: t$1("connectors.importJson.fileReadError"),
					details: []
				});
				return;
			}
			const parsed = parseMcpServersJson(text);
			if (!parsed.ok) {
				setImportNotice({
					tone: "error",
					summary: t$1(parsed.error === "invalid-json" ? "connectors.importJson.invalidJson" : "connectors.importJson.missingServers"),
					details: []
				});
				return;
			}
			const existing = new Set((servers ?? []).map((server) => server.name));
			const issues = [...parsed.issues];
			let created = 0;
			let updated = 0;
			for (const server of parsed.servers) {
				const wasExisting = existing.has(server.name);
				try {
					const res = await connection.rpc.call("/api", "mcp-apps/servers/upsert", toUpsertPayload(server));
					if (res.ok) {
						if (wasExisting) updated += 1;
						else created += 1;
						existing.add(server.name);
					} else issues.push({
						name: server.name,
						code: "importFailed",
						detail: res.error.message
					});
				} catch (err) {
					issues.push({
						name: server.name,
						code: "importFailed",
						detail: err instanceof Error ? err.message : String(err)
					});
				}
			}
			setImportNotice({
				tone: created + updated > 0 ? "success" : "error",
				summary: t$1("connectors.importJson.summary", {
					created,
					updated,
					skipped: issues.length
				}),
				details: issues.map(localizeImportIssue)
			});
			if (created + updated > 0) refresh();
		} finally {
			setImportBusy(false);
		}
	}, [
		connection,
		importBusy,
		localizeImportIssue,
		refresh,
		servers,
		t$1
	]);
	const eventHasFiles = (event) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
	const onDragEnter = (event) => {
		if (!eventHasFiles(event)) return;
		event.preventDefault();
		dragDepthRef.current += 1;
		setDragActive(true);
	};
	const onDragOver = (event) => {
		if (!eventHasFiles(event)) return;
		event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
	};
	const onDragLeave = (event) => {
		if (!eventHasFiles(event)) return;
		event.preventDefault();
		dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
		if (dragDepthRef.current === 0) setDragActive(false);
	};
	const onDrop = (event) => {
		if (!eventHasFiles(event)) return;
		event.preventDefault();
		dragDepthRef.current = 0;
		setDragActive(false);
		if (importBusy) return;
		const files = event.dataTransfer?.files;
		if (!files || files.length !== 1) {
			setImportNotice({
				tone: "error",
				summary: t$1("connectors.importJson.singleFile"),
				details: []
			});
			return;
		}
		handleImportFile(files[0] ?? null);
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: PAGE_STYLE,
		"data-mcp-apps-connectors": true,
		"aria-label": t$1("connectors.pageLabel"),
		onDragEnter,
		onDragOver,
		onDragLeave,
		onDrop,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: CONNECTORS_STYLE_CSS }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				ref: fileInputRef,
				type: "file",
				accept: ".json,application/json",
				style: { display: "none" },
				onChange: (event) => {
					const input = event.currentTarget;
					const file = input.files?.[0] ?? null;
					input.value = "";
					handleImportFile(file);
				},
				"data-mcp-apps-json-input": true
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: TOOLBAR_STYLE,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 10,
						flex: "1 1 220px",
						minWidth: 180,
						flexWrap: "wrap"
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: SEARCH_WRAPPER_STYLE,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							"aria-hidden": "true",
							width: "14",
							height: "14",
							viewBox: "0 0 16 16",
							fill: "none",
							style: SEARCH_ICON_STYLE,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
								cx: "7",
								cy: "7",
								r: "4.75",
								stroke: "currentColor",
								strokeWidth: "1.5"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M10.5 10.5L13.75 13.75",
								stroke: "currentColor",
								strokeWidth: "1.5",
								strokeLinecap: "round"
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "search",
							value: search,
							onChange: (e$1) => setSearch(e$1.target.value),
							placeholder: t$1("connectors.search.placeholder"),
							"aria-label": t$1("connectors.search.label"),
							className: "mcpConnControl",
							style: SEARCH_INPUT_STYLE
						})]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: FILTER_GROUP_STYLE,
						role: "group",
						"aria-label": t$1("connectors.filter.group"),
						children: [
							{
								id: "all",
								label: t$1("connectors.filter.all")
							},
							{
								id: "connected",
								label: t$1("connectors.filter.connected")
							},
							{
								id: "attention",
								label: t$1("connectors.filter.attention")
							}
						].map((opt) => {
							const active = statusFilter === opt.id;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": active,
								onClick: () => setStatusFilter(opt.id),
								className: "mcpConnControl",
								style: active ? FILTER_BTN_ACTIVE_STYLE : FILTER_BTN_STYLE,
								children: opt.label
							}, opt.id);
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => fileInputRef.current?.click(),
						disabled: importBusy,
						className: "mcpConnPrimary",
						style: PRIMARY_BTN_STYLE,
						title: t$1("connectors.importJson.hint"),
						"data-mcp-apps-import-json": true,
						children: importBusy ? t$1("connectors.importJson.importing") : t$1("connectors.importJson")
					})]
				})]
			}),
			importNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: importNotice.tone === "error" ? "alert" : "status",
				style: importNotice.tone === "error" ? ERROR_BANNER_STYLE : SUCCESS_BANNER_STYLE,
				"data-mcp-apps-import-notice": true,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "flex-start",
						justifyContent: "space-between",
						gap: 10
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: importNotice.summary }), importNotice.details.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						style: {
							margin: "6px 0 0",
							paddingLeft: 18
						},
						children: importNotice.details.map((detail, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: detail }, index))
					}) : null] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setImportNotice(null),
						"aria-label": t$1("connectors.importJson.dismiss"),
						style: NOTICE_CLOSE_STYLE,
						children: "×"
					})]
				})
			}) : null,
			loadError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: ERROR_BANNER_STYLE,
				role: "alert",
				children: loadError
			}) : null,
			!servers ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: TABLE_STYLE,
				"aria-busy": "true",
				"aria-live": "polite",
				"data-mcp-apps-skeleton-table": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: VISUALLY_HIDDEN_STYLE,
						children: t$1("connectors.loading")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: TABLE_HEADER_STYLE,
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: COL_HEADER_STYLE,
								children: t$1("connectors.col.connector")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: COL_HEADER_STYLE,
								children: t$1("connectors.col.type")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: COL_HEADER_STYLE,
								children: t$1("connectors.col.authorization")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									...COL_HEADER_STYLE,
									textAlign: "right"
								},
								children: t$1("connectors.col.status")
							})
						]
					}),
					[
						0,
						1,
						2
					].map((idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...ROW_WRAPPER_STYLE,
							...idx === 2 ? { borderBottom: "none" } : {}
						},
						"data-mcp-apps-skeleton-row": true,
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: TABLE_ROW_STYLE,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 10
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mcpConnSkeleton",
										style: {
											...SKELETON_BLOCK_STYLE,
											width: 28,
											height: 28,
											borderRadius: 7
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mcpConnSkeleton",
										style: {
											...SKELETON_BLOCK_STYLE,
											width: 104,
											height: 12
										}
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "mcpConnSkeleton",
									style: {
										...SKELETON_BLOCK_STYLE,
										width: 64,
										height: 12
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "mcpConnSkeleton",
									style: {
										...SKELETON_BLOCK_STYLE,
										width: 52,
										height: 12
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										display: "flex",
										justifyContent: "flex-end"
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mcpConnSkeleton",
										style: {
											...SKELETON_BLOCK_STYLE,
											width: 72,
											height: 12
										}
									})
								})
							]
						})
					}, idx))
				]
			}) : filteredServers.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: EMPTY_STATE_STYLE,
				children: servers.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 10
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t$1("connectors.empty.none") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => fileInputRef.current?.click(),
							disabled: importBusy,
							className: "mcpConnPrimary",
							style: PRIMARY_BTN_STYLE,
							"data-mcp-apps-import-json-empty": true,
							children: importBusy ? t$1("connectors.importJson.importing") : t$1("connectors.importJson")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								color: "var(--dsw-alias-label-tertiary, #6b7280)"
							},
							children: t$1("connectors.importJson.dropBody")
						})
					]
				}) : t$1("connectors.emptyFiltered")
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: TABLE_STYLE,
				role: "table",
				"aria-label": t$1("connectors.tableLabel"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: TABLE_HEADER_STYLE,
					role: "row",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "columnheader",
							style: COL_HEADER_STYLE,
							children: t$1("connectors.col.connector")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "columnheader",
							style: COL_HEADER_STYLE,
							children: t$1("connectors.col.type")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "columnheader",
							style: COL_HEADER_STYLE,
							children: t$1("connectors.col.authorization")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "columnheader",
							style: {
								...COL_HEADER_STYLE,
								textAlign: "right"
							},
							children: t$1("connectors.col.status")
						})
					]
				}), filteredServers.map((server) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectorRow, {
					server,
					tasks: tasks.filter((t$2) => t$2.serverName === server.name),
					connection,
					isExpanded: expanded.has(server.name),
					menuOpen: openMenu === server.name,
					onToggleExpand: () => toggleExpanded(server.name),
					onToggleMenu: (e$1) => {
						e$1.stopPropagation();
						setOpenMenu((prev) => prev === server.name ? null : server.name);
					},
					onCloseMenu: () => setOpenMenu(null),
					onEdit: () => {
						setOpenMenu(null);
						openEditFor(server.name);
					},
					onRemove: () => {
						setOpenMenu(null);
						setDeleteError(null);
						setDeleteTarget(server.name);
					},
					onRefresh: () => {
						refresh();
					}
				}, server.name))]
			}),
			modalState ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddConnectorModal, {
				connection,
				mode: modalState.mode,
				initialConfig: modalState.mode === "edit" ? modalState.config : void 0,
				onClose: () => setModalState(null),
				onSaved: () => {
					refresh();
				}
			}) : null,
			deleteTarget ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeleteConfirmDialog, {
				targetName: serverDisplayName(servers?.find((s$1) => s$1.name === deleteTarget) ?? { name: deleteTarget }, t$1("connectors.unnamed")),
				yamlDefined: Boolean(servers?.find((s$1) => s$1.name === deleteTarget)?.yamlDefined),
				deleting,
				error: deleteError,
				onCancel: () => {
					setDeleteTarget(null);
					setDeleteError(null);
				},
				onConfirm: () => {
					handleConfirmRemove();
				}
			}) : null,
			dragActive ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: DROP_OVERLAY_STYLE,
				"data-mcp-apps-json-dropzone": true,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						fontWeight: 600,
						fontSize: 14
					},
					children: t$1("connectors.importJson.dropTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { fontSize: 12 },
					children: t$1("connectors.importJson.dropBody")
				})]
			}) : null
		]
	});
}
function DeleteConfirmDialog({ targetName, yamlDefined, deleting, error: error$1, onCancel, onConfirm }) {
	const t$1 = useTranslate();
	const surface = useSurfaceColors();
	const dialogRef = (0, react.useRef)(null);
	const previousFocusRef = (0, react.useRef)(typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);
	(0, react.useEffect)(() => {
		const dialog = dialogRef.current;
		if (dialog) getFocusableElements(dialog)[0]?.focus();
		return () => {
			const prev = previousFocusRef.current;
			if (prev && prev.isConnected) prev.focus();
		};
	}, []);
	(0, react.useEffect)(() => {
		const onKeyDown = (e$1) => {
			if (e$1.key === "Escape" && !deleting) {
				e$1.preventDefault();
				onCancel();
				return;
			}
			if (e$1.key === "Tab" && dialogRef.current) trapFocusInContainer(e$1, dialogRef.current);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [deleting, onCancel]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: MODAL_BACKDROP_STYLE,
		"data-mcp-apps-delete-modal": true,
		onClick: (e$1) => {
			if (e$1.target === e$1.currentTarget && !deleting) onCancel();
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "dsh-mcp-delete-title",
			style: {
				...DELETE_DIALOG_STYLE,
				...surface
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
					id: "dsh-mcp-delete-title",
					style: {
						margin: "0 0 8px 0",
						fontSize: 15,
						fontWeight: 600
					},
					children: t$1("connectors.remove.title", { name: targetName })
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: {
						margin: "0 0 14px 0",
						fontSize: 12,
						color: "var(--dsw-alias-label-secondary, #4b5563)",
						lineHeight: 1.45
					},
					children: yamlDefined ? t$1("connectors.remove.yamlBody") : t$1("connectors.remove.body")
				}),
				error$1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...ERROR_BANNER_STYLE,
						marginBottom: 12
					},
					role: "alert",
					children: error$1
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onCancel,
						disabled: deleting,
						className: "mcpConnControl",
						style: SECONDARY_BTN_STYLE,
						children: t$1("connectors.cancel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onConfirm,
						disabled: deleting || yamlDefined,
						className: "mcpConnPrimary",
						style: DANGER_BTN_STYLE,
						title: yamlDefined ? t$1("connectors.remove.yamlTitle") : void 0,
						children: deleting ? t$1("connectors.removing") : t$1("connectors.remove")
					})]
				})
			]
		})
	});
}
function ConnectorRow({ server, tasks, connection, isExpanded, menuOpen, onToggleExpand, onToggleMenu, onCloseMenu, onEdit, onRemove, onRefresh }) {
	const t$1 = useTranslate();
	const surface = useSurfaceColors();
	const [actionError, setActionError] = (0, react.useState)(null);
	const [connecting, setConnecting] = (0, react.useState)(false);
	const [retrying, setRetrying] = (0, react.useState)(false);
	const [disconnecting, setDisconnecting] = (0, react.useState)(false);
	const [cancellingTask, setCancellingTask] = (0, react.useState)(null);
	const [flipMenuUp, setFlipMenuUp] = (0, react.useState)(false);
	const menuTriggerRef = (0, react.useRef)(null);
	const menuRef = (0, react.useRef)(null);
	(0, react.useEffect)(() => {
		if (!menuOpen) {
			setFlipMenuUp(false);
			return;
		}
		const triggerRect = menuTriggerRef.current?.getBoundingClientRect();
		if (triggerRect && typeof window !== "undefined" && window.innerHeight > 0) setFlipMenuUp(triggerRect.bottom + 180 > window.innerHeight);
		(menuRef.current?.querySelector("[role=\"menuitem\"]:not(:disabled)"))?.focus();
	}, [menuOpen]);
	(0, react.useEffect)(() => {
		if (!menuOpen) return;
		const handleEscape = (e$1) => {
			if (e$1.key === "Escape") {
				e$1.preventDefault();
				onCloseMenu();
				menuTriggerRef.current?.focus();
			}
		};
		window.addEventListener("keydown", handleEscape);
		return () => window.removeEventListener("keydown", handleEscape);
	}, [menuOpen, onCloseMenu]);
	const handleMenuKeyDown = (e$1) => {
		const items = menuRef.current ? Array.from(menuRef.current.querySelectorAll("[role=\"menuitem\"]:not(:disabled)")) : [];
		if (items.length === 0) return;
		const idx = items.indexOf(document.activeElement);
		if (e$1.key === "ArrowDown") {
			e$1.preventDefault();
			items[(idx + 1) % items.length]?.focus();
		} else if (e$1.key === "ArrowUp") {
			e$1.preventDefault();
			items[(idx - 1 + items.length) % items.length]?.focus();
		} else if (e$1.key === "Home") {
			e$1.preventDefault();
			items[0]?.focus();
		} else if (e$1.key === "End") {
			e$1.preventDefault();
			items[items.length - 1]?.focus();
		} else if (e$1.key === "Escape") {
			e$1.preventDefault();
			e$1.stopPropagation();
			onCloseMenu();
			menuTriggerRef.current?.focus();
		}
	};
	const isUiSource = server.source === "ui";
	const canImport = server.source === "yaml" && server.yamlImportBlocker === null;
	const importBlocker = server.source === "yaml" && typeof server.yamlImportBlocker === "string" ? server.yamlImportBlocker : null;
	const isRemote = server.transport === "sse" || server.transport === "streamable-http";
	const displayName = serverDisplayName(server, t$1("connectors.unnamed"));
	const requiresInteractiveAuth = Boolean(server.oauth && server.oauth.state !== "authenticated" && server.oauth.grantType !== "client_credentials");
	const handleConnect = async () => {
		setActionError(null);
		setConnecting(true);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/oauth/authorize", { server: server.name });
			if (!res.ok) {
				setActionError(res.error.message);
				return;
			}
			const value = res.value;
			if (!value || typeof value.authorizeUrl !== "string") {
				setActionError(t$1("connectors.invalidAuthorize"));
				return;
			}
			window.open(value.authorizeUrl, "_blank", "popup,noopener,noreferrer");
		} catch (err) {
			setActionError(err instanceof Error ? err.message : String(err));
		} finally {
			setConnecting(false);
		}
	};
	const handleImport = async () => {
		setActionError(null);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/import-yaml", { name: server.name });
			if (!res.ok) {
				setActionError(res.error.message);
				return;
			}
			onRefresh();
		} catch (err) {
			setActionError(err instanceof Error ? err.message : String(err));
		}
	};
	const handleReconnect = async () => {
		setActionError(null);
		setRetrying(true);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/servers/retry", { server: server.name });
			if (!res.ok) setActionError(res.error.message);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : String(err));
		} finally {
			setRetrying(false);
			onRefresh();
		}
	};
	const handleDisconnect = async () => {
		onCloseMenu();
		setActionError(null);
		setDisconnecting(true);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/oauth/disconnect", { server: server.name });
			if (!res.ok) setActionError(res.error.message);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : String(err));
		} finally {
			setDisconnecting(false);
			onRefresh();
		}
	};
	const handleCancelTask = async (task) => {
		setActionError(null);
		setCancellingTask(task.taskId);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/tasks/cancel", {
				server: task.serverName,
				taskId: task.taskId
			});
			if (!res.ok) setActionError(res.error.message);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : String(err));
		} finally {
			setCancellingTask(null);
			onRefresh();
		}
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: ROW_WRAPPER_STYLE,
		className: "mcpConnRow",
		"data-mcp-apps-connector-row": server.name,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: TABLE_ROW_STYLE,
				role: "row",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						role: "cell",
						style: { minWidth: 0 },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onToggleExpand,
							"aria-expanded": isExpanded,
							className: "mcpConnRowBtn",
							style: CONNECTOR_TOGGLE_BTN_STYLE,
							title: t$1("connectors.row.toggleTools", { name: displayName }),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									style: {
										...MONOGRAM_STYLE,
										background: monogramColor(server.name)
									},
									children: monogramText(displayName)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontWeight: 600,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: displayName
								}),
								tasks.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: TASK_COUNT_PILL_STYLE,
									children: t$1("connectors.row.running", { count: tasks.length })
								}) : null
							]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						role: "cell",
						style: {
							display: "flex",
							alignItems: "center",
							gap: 6,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: isRemote ? t$1("connectors.type.web") : t$1("connectors.type.local") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: isUiSource ? CUSTOM_PILL_STYLE : YAML_PILL_STYLE,
							title: importBlocker ?? void 0,
							children: isUiSource ? t$1("connectors.type.custom") : importBlocker ? t$1("connectors.type.yamlAdvanced") : t$1("connectors.type.yaml")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						role: "cell",
						style: MUTED_CELL_STYLE,
						children: authorizationLabel(server, t$1)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						role: "cell",
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: 8,
							position: "relative"
						},
						children: [
							requiresInteractiveAuth ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									handleConnect();
								},
								disabled: connecting,
								className: "mcpConnControl",
								style: CONNECT_ACTION_BTN_STYLE,
								children: connecting ? t$1("connectors.connecting") : t$1("connectors.connect")
							}) : server.connected ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: CONNECTED_STATUS_STYLE,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									style: { color: "var(--dsw-alias-state-success-primary, #059669)" },
									children: "✓"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: MUTED_CELL_STYLE,
									children: [t$1(server.toolCount === 1 ? "connectors.toolCount.one" : "connectors.toolCount.other", { count: server.toolCount }), server.uiToolCount > 0 ? t$1("connectors.uiToolCount", { count: server.uiToolCount }) : ""]
								})]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 6
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									style: { color: "var(--dsw-alias-state-warning-primary, #b54708)" },
									children: "⚠"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										handleReconnect();
									},
									disabled: retrying,
									className: "mcpConnPrimary",
									style: RECONNECT_ACTION_BTN_STYLE,
									children: retrying ? t$1("connectors.reconnecting") : t$1("connectors.reconnect")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								ref: menuTriggerRef,
								type: "button",
								onClick: onToggleMenu,
								"aria-haspopup": "menu",
								"aria-expanded": menuOpen,
								"aria-label": t$1("connectors.row.actions", { name: displayName }),
								className: "mcpConnControl",
								style: OVERFLOW_BTN_STYLE,
								"data-mcp-apps-menu-trigger": server.name,
								children: "⋯"
							}),
							menuOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								ref: menuRef,
								role: "menu",
								onKeyDown: handleMenuKeyDown,
								style: flipMenuUp ? {
									...MENU_POPOVER_STYLE,
									...surface,
									bottom: "100%",
									top: "auto",
									marginBottom: 4
								} : {
									...MENU_POPOVER_STYLE,
									...surface
								},
								"data-mcp-apps-menu": server.name,
								"data-flip-up": flipMenuUp ? "true" : void 0,
								onClick: (e$1) => e$1.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										onClick: () => {
											onCloseMenu();
											onToggleExpand();
										},
										className: "mcpConnMenuItem",
										style: MENU_ITEM_STYLE,
										children: isExpanded ? t$1("connectors.hideTools") : t$1("connectors.viewTools")
									}),
									isUiSource ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										onClick: () => {
											menuTriggerRef.current?.focus();
											onEdit();
										},
										className: "mcpConnMenuItem",
										style: MENU_ITEM_STYLE,
										children: t$1("connectors.edit")
									}) : null,
									server.oauth?.state === "authenticated" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										onClick: () => {
											handleDisconnect();
										},
										disabled: disconnecting,
										className: "mcpConnMenuItem",
										style: MENU_ITEM_STYLE,
										children: disconnecting ? t$1("connectors.disconnecting") : t$1("connectors.disconnect")
									}) : null,
									canImport ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										onClick: () => {
											onCloseMenu();
											handleImport();
										},
										className: "mcpConnMenuItem",
										style: MENU_ITEM_STYLE,
										children: t$1("connectors.import")
									}) : null,
									isUiSource && server.yamlDefined ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										"aria-disabled": "true",
										title: t$1("connectors.removeBlockedTitle"),
										onClick: () => {
											menuTriggerRef.current?.focus();
											onRemove();
										},
										className: "mcpConnMenuItem",
										style: {
											...MENU_ITEM_STYLE,
											opacity: .6
										},
										"data-mcp-apps-remove-blocked": server.name,
										children: t$1("connectors.removeBlocked")
									}) : null,
									isUiSource && !server.yamlDefined ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "menuitem",
										onClick: () => {
											menuTriggerRef.current?.focus();
											onRemove();
										},
										className: "mcpConnMenuItem",
										style: {
											...MENU_ITEM_STYLE,
											color: "var(--dsw-alias-state-error-primary, #b42318)"
										},
										children: t$1("connectors.remove")
									}) : null
								]
							}) : null
						]
					})
				]
			}),
			actionError || !isExpanded && server.lastError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: INLINE_ERROR_STYLE,
				role: "status",
				children: actionError ?? server.lastError
			}) : null,
			isExpanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: DRAWER_STYLE,
				"data-mcp-apps-connector-detail": server.name,
				children: [
					server.lastError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...ERROR_BANNER_STYLE,
							marginBottom: 8
						},
						children: server.lastError
					}) : null,
					tasks.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: { marginBottom: 10 },
						"data-mcp-apps-connector-tasks": server.name,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: GROUP_LABEL_STYLE,
							children: t$1("connectors.activeTasks", { count: tasks.length })
						}), tasks.map((task) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: TASK_ROW_STYLE,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: TASK_BADGE_STYLE,
									children: task.status
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: {
										flex: "1 1 auto",
										minWidth: 0,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: [task.rawToolName, task.statusMessage ? ` — ${task.statusMessage}` : ""]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !task.cancellable || cancellingTask === task.taskId,
									onClick: () => {
										handleCancelTask(task);
									},
									style: SMALL_BTN_STYLE,
									children: cancellingTask === task.taskId ? t$1("connectors.cancelling") : t$1("connectors.cancel")
								})
							]
						}, task.taskId))]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolsDrawer, {
						serverName: server.name,
						tools: server.tools ?? []
					})
				]
			}) : null
		]
	});
}
const CONNECTORS_STYLE_CSS = `
@keyframes dshMcpAppsConnSkeletonPulse {
  0% { opacity: 1; }
  40% { opacity: 0.55; }
  80%, 100% { opacity: 1; }
}
.mcpConnSkeleton {
  animation: dshMcpAppsConnSkeletonPulse 2s cubic-bezier(0.36, 0, 0.64, 1) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .mcpConnSkeleton {
    animation: none;
  }
}
.mcpConnControl:focus-visible,
.mcpConnPrimary:focus-visible,
.mcpConnRowBtn:focus-visible,
.mcpConnMenuItem:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
.mcpConnControl:hover:not(:disabled),
.mcpConnMenuItem:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.mcpConnRow:hover {
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.mcpConnPrimary:hover:not(:disabled) {
  filter: brightness(0.92);
}
.mcpConnControl:disabled,
.mcpConnPrimary:disabled,
.mcpConnMenuItem:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
`;
const VISUALLY_HIDDEN_STYLE = {
	position: "absolute",
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0
};
const SKELETON_BLOCK_STYLE = {
	display: "inline-block",
	borderRadius: 6,
	background: "color-mix(in srgb, currentColor 12%, transparent)"
};
const PAGE_STYLE = {
	position: "relative",
	display: "flex",
	flexDirection: "column",
	gap: 14,
	padding: "12px 4px",
	fontSize: 13,
	color: "var(--dsw-alias-label-primary, inherit)"
};
const TOOLBAR_STYLE = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: 12,
	flexWrap: "wrap"
};
const SEARCH_WRAPPER_STYLE = {
	position: "relative",
	display: "flex",
	alignItems: "center",
	flex: "1 1 180px",
	maxWidth: 280
};
const SEARCH_ICON_STYLE = {
	position: "absolute",
	left: 10,
	pointerEvents: "none",
	color: "var(--dsw-alias-label-tertiary, #6b7280)"
};
const SEARCH_INPUT_STYLE = {
	font: "inherit",
	fontSize: 12,
	padding: "6px 10px 6px 28px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "transparent",
	color: "inherit",
	width: "100%",
	boxSizing: "border-box"
};
const FILTER_GROUP_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	padding: 2,
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14))",
	gap: 2
};
const FILTER_BTN_STYLE = {
	font: "inherit",
	fontSize: 11,
	fontWeight: 500,
	padding: "4px 8px",
	borderRadius: 6,
	border: "none",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #4b5563)",
	cursor: "pointer"
};
const FILTER_BTN_ACTIVE_STYLE = {
	...FILTER_BTN_STYLE,
	fontWeight: 600,
	background: "color-mix(in srgb, currentColor 10%, transparent)",
	color: "var(--dsw-alias-label-primary, inherit)"
};
const PRIMARY_BTN_STYLE = {
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "6px 12px",
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid transparent",
	background: "var(--dsw-alias-state-info-primary, #2563eb)",
	color: "#ffffff",
	cursor: "pointer"
};
const TABLE_STYLE = {
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	borderRadius: "var(--dsw-radius-md, 12px)",
	overflow: "visible"
};
const GRID_COLUMNS = "minmax(160px, 2fr) minmax(110px, 1fr) minmax(100px, 1fr) minmax(140px, 1.3fr)";
const TABLE_HEADER_STYLE = {
	display: "grid",
	gridTemplateColumns: GRID_COLUMNS,
	alignItems: "center",
	gap: 12,
	padding: "8px 14px",
	borderBottom: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.1))",
	background: "color-mix(in srgb, currentColor 3%, transparent)"
};
const COL_HEADER_STYLE = {
	fontSize: 11,
	fontWeight: 600,
	color: "var(--dsw-alias-label-tertiary, #6b7280)"
};
const ROW_WRAPPER_STYLE = { borderBottom: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.08))" };
const TABLE_ROW_STYLE = {
	display: "grid",
	gridTemplateColumns: GRID_COLUMNS,
	alignItems: "center",
	gap: 12,
	padding: "10px 14px"
};
const CONNECTOR_TOGGLE_BTN_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	gap: 10,
	maxWidth: "100%",
	padding: 0,
	border: "none",
	background: "transparent",
	color: "inherit",
	font: "inherit",
	textAlign: "left",
	cursor: "pointer"
};
const MONOGRAM_STYLE = {
	width: 28,
	height: 28,
	borderRadius: 7,
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	color: "#ffffff",
	fontSize: 11,
	fontWeight: 700,
	flex: "0 0 auto"
};
const CUSTOM_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 6px",
	borderRadius: 999,
	background: "color-mix(in srgb, var(--dsw-alias-state-info-primary, #2563eb) 14%, transparent)",
	color: "var(--dsw-alias-state-info-primary, #2563eb)"
};
const YAML_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 6px",
	borderRadius: 999,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14))",
	color: "var(--dsw-alias-label-secondary, #6b7280)"
};
const MUTED_CELL_STYLE = {
	fontSize: 12,
	color: "var(--dsw-alias-label-secondary, #6b7280)"
};
const CONNECTED_STATUS_STYLE = {
	display: "inline-flex",
	alignItems: "center",
	gap: 5,
	fontSize: 12
};
const CONNECT_ACTION_BTN_STYLE = {
	font: "inherit",
	fontSize: 11,
	fontWeight: 600,
	padding: "4px 10px",
	borderRadius: 6,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const RECONNECT_ACTION_BTN_STYLE = {
	...CONNECT_ACTION_BTN_STYLE,
	border: "1px solid transparent",
	background: "var(--dsw-alias-state-info-primary, #2563eb)",
	color: "#ffffff"
};
const OVERFLOW_BTN_STYLE = {
	font: "inherit",
	fontSize: 14,
	lineHeight: 1,
	padding: "3px 7px",
	borderRadius: 6,
	border: "1px solid transparent",
	background: "transparent",
	color: "var(--dsw-alias-label-secondary, #6b7280)",
	cursor: "pointer"
};
const MENU_POPOVER_STYLE = {
	position: "absolute",
	top: "calc(100% + 4px)",
	right: 0,
	minWidth: 140,
	padding: 4,
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14))",
	background: "var(--dsw-alias-bg-elevated, Canvas)",
	color: "var(--dsw-alias-label-primary, CanvasText)",
	boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
	display: "flex",
	flexDirection: "column",
	zIndex: 50
};
const MENU_ITEM_STYLE = {
	font: "inherit",
	fontSize: 12,
	textAlign: "left",
	padding: "6px 10px",
	border: "none",
	borderRadius: 6,
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const INLINE_ERROR_STYLE = {
	padding: "0 14px 8px 52px",
	fontSize: 11,
	color: "var(--dsw-alias-state-error-primary, #b42318)"
};
const DRAWER_STYLE = {
	padding: "10px 14px 12px 52px",
	borderTop: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06))",
	background: "color-mix(in srgb, currentColor 2%, transparent)"
};
const GROUP_LABEL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	textTransform: "uppercase",
	letterSpacing: .4,
	color: "var(--dsw-alias-label-tertiary, #6b7280)",
	marginBottom: 4
};
const TASK_COUNT_PILL_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 6px",
	borderRadius: 999,
	background: "color-mix(in srgb, var(--dsw-alias-state-info-primary, #2563eb) 14%, transparent)",
	color: "var(--dsw-alias-state-info-primary, #2563eb)",
	flex: "0 0 auto"
};
const TASK_ROW_STYLE = {
	display: "flex",
	alignItems: "center",
	gap: 8,
	padding: "4px 0",
	fontSize: 12
};
const TASK_BADGE_STYLE = {
	fontSize: 10,
	fontWeight: 600,
	padding: "1px 6px",
	borderRadius: 999,
	background: "color-mix(in srgb, var(--dsw-alias-state-info-primary, #2563eb) 14%, transparent)",
	color: "var(--dsw-alias-state-info-primary, #2563eb)"
};
const SMALL_BTN_STYLE = {
	font: "inherit",
	fontSize: 11,
	padding: "2px 8px",
	borderRadius: 6,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const EMPTY_STATE_STYLE = {
	padding: 24,
	textAlign: "center",
	fontSize: 13,
	color: "var(--dsw-alias-label-secondary, #6b7280)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	borderRadius: "var(--dsw-radius-md, 12px)"
};
const ERROR_BANNER_STYLE = {
	padding: "8px 12px",
	borderRadius: 8,
	fontSize: 12,
	background: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 10%, transparent)",
	color: "var(--dsw-alias-state-error-primary, #b42318)"
};
const SUCCESS_BANNER_STYLE = {
	...ERROR_BANNER_STYLE,
	background: "color-mix(in srgb, var(--dsw-alias-state-success-primary, #067647) 10%, transparent)",
	color: "var(--dsw-alias-state-success-primary, #067647)"
};
const NOTICE_CLOSE_STYLE = {
	font: "inherit",
	fontSize: 14,
	lineHeight: 1,
	padding: 2,
	border: "none",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const DROP_OVERLAY_STYLE = {
	position: "absolute",
	inset: 0,
	zIndex: 30,
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	justifyContent: "center",
	gap: 6,
	padding: 20,
	textAlign: "center",
	borderRadius: 12,
	border: "2px dashed var(--dsw-alias-state-info-primary, #2563eb)",
	background: "color-mix(in srgb, var(--dsw-alias-surface-primary, #ffffff) 88%, transparent)",
	color: "var(--dsw-alias-label-primary, inherit)",
	pointerEvents: "none"
};
const MODAL_BACKDROP_STYLE = {
	position: "fixed",
	inset: 0,
	background: "rgba(0, 0, 0, 0.45)",
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	padding: 16,
	zIndex: 9999
};
const DELETE_DIALOG_STYLE = {
	width: "100%",
	maxWidth: 380,
	borderRadius: "var(--dsw-radius-lg, 14px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "var(--dsw-alias-bg-elevated, Canvas)",
	color: "var(--dsw-alias-label-primary, CanvasText)",
	boxShadow: "0 16px 40px rgba(0, 0, 0, 0.2)",
	padding: 18
};
const SECONDARY_BTN_STYLE = {
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "6px 12px",
	borderRadius: 8,
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const DANGER_BTN_STYLE = {
	font: "inherit",
	fontSize: 12,
	fontWeight: 600,
	padding: "6px 14px",
	borderRadius: 8,
	border: "1px solid transparent",
	background: "var(--dsw-alias-state-error-primary, #b42318)",
	color: "#ffffff",
	cursor: "pointer"
};

//#endregion
//#region src/client/ElicitationOverlay.tsx
const DEFAULT_POLL_INTERVAL_MS = 2e3;
/** Mirrors the host's schema bounds (`MAX_FORM_PROPERTIES` in `elicitation-store.ts`). */
const MAX_CLIENT_PROPERTIES = 64;
const FORBIDDEN_PROPERTY_NAMES = new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function isUsablePropertyName(name) {
	return name.length > 0 && !FORBIDDEN_PROPERTY_NAMES.has(name);
}
/**
* Rebuilds the server-supplied schema defensively on the client too: the host
* already sanitizes it, but this must not crash (or pollute an object) if it
* ever receives a property name or option entry it does not expect.
*/
function sanitizeClientSchema(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return void 0;
	const raw = value;
	if (!raw.properties || typeof raw.properties !== "object" || Array.isArray(raw.properties)) return void 0;
	const properties = Object.create(null);
	for (const [name, property] of Object.entries(raw.properties).slice(0, MAX_CLIENT_PROPERTIES)) {
		if (!isUsablePropertyName(name)) continue;
		if (!property || typeof property !== "object" || Array.isArray(property)) continue;
		properties[name] = property;
	}
	if (Object.keys(properties).length === 0) return void 0;
	return {
		type: "object",
		properties,
		required: Array.isArray(raw.required) ? raw.required.filter((name) => typeof name === "string" && Object.hasOwn(properties, name)) : void 0
	};
}
function parsePendingElicitation(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.requestId !== "string" || typeof item.serverName !== "string" || item.mode !== "form" && item.mode !== "url" || typeof item.message !== "string") return null;
	const requestedSchema = item.requestedSchema;
	return {
		requestId: item.requestId,
		serverName: item.serverName,
		mode: item.mode,
		message: item.message,
		createdAt: typeof item.createdAt === "number" ? item.createdAt : 0,
		expiresAt: typeof item.expiresAt === "number" ? item.expiresAt : 0,
		requestedSchema: item.mode === "form" ? sanitizeClientSchema(requestedSchema) : void 0,
		url: typeof item.url === "string" ? item.url : void 0,
		origin: typeof item.origin === "string" ? item.origin : void 0,
		host: typeof item.host === "string" ? item.host : void 0,
		elicitationId: typeof item.elicitationId === "string" ? item.elicitationId : void 0,
		outOfBand: item.outOfBand === true
	};
}
function optionsFor(property) {
	if (Array.isArray(property.enum)) {
		const options = [];
		property.enum.forEach((value, index) => {
			if (typeof value !== "string") return;
			const label = property.enumNames?.[index];
			options.push({
				value,
				label: typeof label === "string" && label ? label : value
			});
		});
		if (options.length > 0) return options;
	}
	return optionObjects(property.oneOf) ?? optionObjects(property.anyOf);
}
/** `oneOf`/`anyOf` entries are only usable when they are an object with a string `const`. */
function optionObjects(list) {
	if (!Array.isArray(list)) return void 0;
	const options = [];
	for (const option of list) {
		if (!option || typeof option !== "object" || Array.isArray(option)) continue;
		const value = option.const;
		if (typeof value !== "string") continue;
		const title = option.title;
		options.push({
			value,
			label: typeof title === "string" && title ? title : value
		});
	}
	return options.length > 0 ? options : void 0;
}
function itemOptionsFor(property) {
	const items = property.items;
	if (!items || typeof items !== "object") return void 0;
	if (Array.isArray(items.enum)) {
		const values = items.enum.filter((value) => typeof value === "string");
		return values.length > 0 ? values.map((value) => ({
			value,
			label: value
		})) : void 0;
	}
	return optionObjects(items.anyOf);
}
/** Seeds form state from each field's `default`, with input-friendly raw strings for numeric fields. */
function initialFormValues(schema) {
	const values = Object.create(null);
	for (const [name, property] of Object.entries(schema?.properties ?? {})) {
		if (!isUsablePropertyName(name) || !property || typeof property !== "object") continue;
		if (property.default !== void 0) {
			values[name] = property.type === "number" || property.type === "integer" ? String(property.default) : property.default;
			continue;
		}
		if (property.type === "boolean") values[name] = false;
		else if (property.type === "array") values[name] = [];
		else values[name] = "";
	}
	return values;
}
/**
* Turns raw form state into `ElicitResult.content`. Returns an error message
* instead when a required field is empty or a numeric field is not a number;
* the host re-validates the result against the server's schema either way.
*/
function buildFormContent(schema, values) {
	const required$1 = new Set(schema.required ?? []);
	const content = Object.create(null);
	for (const [name, property] of Object.entries(schema.properties)) {
		if (!isUsablePropertyName(name) || !property || typeof property !== "object") continue;
		const stored = Object.hasOwn(values, name) ? values[name] : void 0;
		const raw = typeof stored === "string" ? stored.trim() : stored;
		const label = property.title || name;
		if (raw === void 0 || raw === "" || Array.isArray(raw) && raw.length === 0) {
			if (required$1.has(name)) return {
				ok: false,
				reason: `"${label}" is required`
			};
			continue;
		}
		switch (property.type) {
			case "number":
			case "integer": {
				const parsed = typeof raw === "number" ? raw : Number(raw);
				if (!Number.isFinite(parsed)) return {
					ok: false,
					reason: `"${label}" must be a number`
				};
				content[name] = parsed;
				break;
			}
			case "boolean":
				content[name] = raw === true;
				break;
			case "array":
				content[name] = Array.isArray(raw) ? raw.map(String) : [String(raw)];
				break;
			default:
				if (property.format === "date-time" && typeof raw === "string") {
					const parsed = new Date(raw);
					content[name] = Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString();
					break;
				}
				content[name] = String(raw);
				break;
		}
	}
	return {
		ok: true,
		content
	};
}
/**
* Host-wide elicitation prompt for MCP `elicitation/create` requests in
* `form` and `url` mode, plus the URL elicitations carried by a
* `UrlElicitationRequired` tool error. Mounted in the shell overlay so it
* appears regardless of which tool call (or no tool call at all) triggered
* the request.
*
* Renders nothing while there is nothing to answer, and only ever shows the
* oldest outstanding request so a server cannot bury the human in prompts.
*/
function ElicitationOverlay({ connection, on, pollIntervalMs = DEFAULT_POLL_INTERVAL_MS }) {
	const t$1 = useTranslate();
	const [pending, setPending] = (0, react.useState)([]);
	const [values, setValues] = (0, react.useState)(() => Object.create(null));
	const [error$1, setError] = (0, react.useState)(null);
	const [submitting, setSubmitting] = (0, react.useState)(false);
	const [urlOpened, setUrlOpened] = (0, react.useState)(false);
	const firstControlRef = (0, react.useRef)(null);
	const dialogRef = (0, react.useRef)(null);
	/** Monotonic counters: out-of-order or pre-answer list responses must not overwrite newer state. */
	const refreshSeqRef = (0, react.useRef)(0);
	const lastAppliedSeqRef = (0, react.useRef)(0);
	const mutationSeqRef = (0, react.useRef)(0);
	const refresh = (0, react.useCallback)(async () => {
		const startedAt = refreshSeqRef.current + 1;
		refreshSeqRef.current = startedAt;
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/elicitation/list", null);
			if (startedAt <= lastAppliedSeqRef.current || startedAt <= mutationSeqRef.current) return;
			if (!res.ok) return;
			if (!Array.isArray(res.value)) return;
			lastAppliedSeqRef.current = startedAt;
			setPending(res.value.map(parsePendingElicitation).filter((item) => item !== null));
		} catch {}
	}, [connection]);
	(0, react.useEffect)(() => {
		let active = true;
		const tick = () => {
			if (active) refresh();
		};
		tick();
		const interval = setInterval(tick, pollIntervalMs);
		let unlistenChanged;
		let unlistenReset;
		if (typeof on === "function") {
			unlistenChanged = on("elicitation/changed", tick);
			unlistenReset = on("connection/reset", tick);
		}
		return () => {
			active = false;
			clearInterval(interval);
			unlistenChanged?.();
			unlistenReset?.();
		};
	}, [
		refresh,
		on,
		pollIntervalMs
	]);
	const current = pending[0];
	const currentRequestId = current?.requestId;
	const currentSchema = current?.requestedSchema;
	const currentSchemaRef = (0, react.useRef)(currentSchema);
	currentSchemaRef.current = currentSchema;
	(0, react.useEffect)(() => {
		setValues(initialFormValues(currentSchemaRef.current));
		setError(null);
		setUrlOpened(false);
	}, [currentRequestId]);
	(0, react.useEffect)(() => {
		if (!current) return;
		if (current.mode === "url") dialogRef.current?.focus();
		else firstControlRef.current?.focus();
	}, [currentRequestId]);
	const respond = async (action, content) => {
		if (!current || submitting) return;
		mutationSeqRef.current = refreshSeqRef.current;
		setSubmitting(true);
		setError(null);
		try {
			const res = await connection.rpc.call("/api", "mcp-apps/elicitation/respond", {
				requestId: current.requestId,
				action,
				...content ? { content } : {}
			});
			if (!res.ok) {
				if (/unknown or expired elicitation request/i.test(res.error.message)) {
					mutationSeqRef.current = refreshSeqRef.current;
					setPending((prev) => prev.filter((item) => item.requestId !== current.requestId));
					return;
				}
				setError(res.error.message);
				return;
			}
			mutationSeqRef.current = refreshSeqRef.current;
			setPending((prev) => prev.filter((item) => item.requestId !== current.requestId));
			refresh();
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setSubmitting(false);
		}
	};
	const handleSubmit = () => {
		if (!current || !current.requestedSchema) return;
		const built = buildFormContent(current.requestedSchema, values);
		if (!built.ok) {
			setError(built.reason);
			return;
		}
		respond("accept", built.content);
	};
	const handleOpenUrl = () => {
		if (!current) return;
		if (current.url) window.open(current.url, "_blank", "noopener,noreferrer");
		if (current.outOfBand) {
			setUrlOpened(true);
			return;
		}
		respond("accept");
	};
	if (!current) return null;
	const primaryLabel = current.mode === "url" ? current.outOfBand ? urlOpened ? t$1("elicitation.finished") : t$1("elicitation.openLink") : t$1("elicitation.openLinkContinue") : t$1("elicitation.submit");
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: OVERLAY_STYLE,
		"data-mcp-apps-elicitation": current.requestId,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: STYLE_CSS }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-labelledby": "dsh-mcp-elicitation-title",
			style: CARD_STYLE,
			tabIndex: -1,
			ref: (node$1) => {
				dialogRef.current = node$1;
			},
			onKeyDown: (event) => {
				if (event.key === "Escape" && !submitting) {
					event.preventDefault();
					respond("cancel");
				}
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: HEADER_STYLE,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: SERVER_BADGE_STYLE,
							"data-elicitation-server": current.serverName,
							children: current.serverName
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							id: "dsh-mcp-elicitation-title",
							style: TITLE_STYLE,
							children: current.mode === "url" ? t$1("elicitation.title.url") : t$1("elicitation.title.form")
						}),
						pending.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: COUNT_STYLE,
							children: t$1("elicitation.stepOfN", {
								current: 1,
								total: pending.length
							})
						}) : null
					]
				}),
				current.message ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: MESSAGE_STYLE,
					"data-elicitation-message": true,
					children: current.message
				}) : null,
				current.mode === "url" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: URL_PANEL_STYLE,
					"data-elicitation-url-host": current.host ?? "",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: URL_LABEL_STYLE,
							children: t$1("elicitation.newTab")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: URL_HOST_STYLE,
							children: current.host ?? current.origin ?? "unknown host"
						}),
						current.origin && current.origin !== current.host ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: MUTED_STYLE,
							children: t$1("elicitation.origin", { origin: current.origin })
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: WARNING_STYLE,
							children: "Only continue if you recognise this site. Anything you type there is shared with this MCP server."
						}),
						current.outOfBand && urlOpened ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: MUTED_STYLE,
							"data-elicitation-url-opened": true,
							children: "Finish the sign-in in the new tab, then choose “I’ve finished”."
						}) : null
					]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormFields, {
					requestId: current.requestId,
					schema: current.requestedSchema,
					values,
					disabled: submitting,
					firstControlRef,
					onChange: (name, value) => setValues((prev) => Object.assign(Object.create(null), prev, { [name]: value })),
					onSubmitEnter: handleSubmit
				}),
				error$1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					role: "alert",
					style: ERROR_STYLE,
					"data-elicitation-error": true,
					children: error$1
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: FOOTER_STYLE,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: BUTTON_STYLE,
							disabled: submitting,
							onClick: () => void respond("decline"),
							children: t$1("elicitation.decline")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: BUTTON_STYLE,
							disabled: submitting,
							onClick: () => void respond("cancel"),
							children: t$1("elicitation.cancel")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mcpElicitationPrimary",
							style: PRIMARY_BUTTON_STYLE,
							disabled: submitting,
							onClick: current.mode === "url" ? current.outOfBand && urlOpened ? () => void respond("accept") : handleOpenUrl : handleSubmit,
							children: submitting ? t$1("elicitation.sending") : primaryLabel
						})
					]
				})
			]
		})]
	});
}
function FormFields({ requestId, schema, values, disabled, firstControlRef, onChange, onSubmitEnter }) {
	const t$1 = useTranslate();
	const properties = Object.entries(schema?.properties ?? {});
	if (properties.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: MUTED_STYLE,
		children: t$1("elicitation.confirmation")
	});
	const required$1 = new Set(schema?.required ?? []);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: FORM_STYLE,
		"data-elicitation-form": true,
		children: properties.map(([name, property], index) => {
			const id = `dsh-mcp-elicitation-${requestId}-${index}`;
			const fieldValue = Object.hasOwn(values, name) ? values[name] : void 0;
			const label = property.title || name;
			const labelText = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				htmlFor: id,
				style: LABEL_STYLE,
				children: [label, required$1.has(name) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: REQUIRED_STYLE,
					children: " *"
				}) : null]
			});
			const description = property.description ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: DESCRIPTION_STYLE,
				children: property.description
			}) : null;
			const firstRef = index === 0;
			if (property.type === "boolean") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: FIELD_STYLE,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id,
						type: "checkbox",
						checked: fieldValue === true,
						disabled,
						ref: firstRef ? (node$1) => {
							firstControlRef.current = node$1;
						} : void 0,
						onChange: (event) => onChange(name, event.target.checked)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						htmlFor: id,
						style: {
							...LABEL_STYLE,
							marginLeft: 6
						},
						children: [label, required$1.has(name) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: REQUIRED_STYLE,
							children: " *"
						}) : null]
					}),
					description
				]
			}, name);
			if (property.type === "array") {
				const options$1 = itemOptionsFor(property);
				const selected = Array.isArray(fieldValue) ? fieldValue : [];
				if (options$1) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
					style: FIELDSET_STYLE,
					disabled,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("legend", {
							style: LABEL_STYLE,
							children: [label, required$1.has(name) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: REQUIRED_STYLE,
								children: " *"
							}) : null]
						}),
						description,
						options$1.map((option, optionIndex) => {
							const optionId = `${id}-${optionIndex}`;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: OPTION_STYLE,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: optionId,
									type: "checkbox",
									checked: selected.includes(option.value),
									ref: firstRef && optionIndex === 0 ? (node$1) => {
										firstControlRef.current = node$1;
									} : void 0,
									onChange: (event) => {
										onChange(name, event.target.checked ? [...selected, option.value] : selected.filter((value) => value !== option.value));
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									htmlFor: optionId,
									style: OPTION_LABEL_STYLE,
									children: option.label
								})]
							}, optionId);
						})
					]
				}, name);
			}
			const options = optionsFor(property);
			if (options) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: FIELD_STYLE,
				children: [
					labelText,
					description,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						id,
						style: INPUT_STYLE,
						disabled,
						value: typeof fieldValue === "string" ? fieldValue : "",
						ref: firstRef ? (node$1) => {
							firstControlRef.current = node$1;
						} : void 0,
						onChange: (event) => onChange(name, event.target.value),
						children: [options.some((option) => option.value === fieldValue) ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: "",
							children: t$1("elicitation.select")
						}), options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: option.value,
							children: option.label
						}, option.value))]
					})
				]
			}, name);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: FIELD_STYLE,
				children: [
					labelText,
					description,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id,
						type: property.type === "number" || property.type === "integer" ? "number" : property.format === "email" ? "email" : property.format === "uri" ? "url" : property.format === "date" ? "date" : property.format === "date-time" ? "datetime-local" : "text",
						style: INPUT_STYLE,
						disabled,
						value: fieldValue === void 0 ? "" : String(fieldValue),
						min: property.minimum,
						max: property.maximum,
						step: property.type === "integer" ? 1 : void 0,
						ref: firstRef ? (node$1) => {
							firstControlRef.current = node$1;
						} : void 0,
						onChange: (event) => onChange(name, event.target.value),
						onKeyDown: (event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								onSubmitEnter();
							}
						}
					})
				]
			}, name);
		})
	});
}
const STYLE_CSS = `
.mcpElicitationPrimary:hover:not(:disabled) {
  filter: brightness(1.08);
}
.mcpElicitationPrimary:focus-visible,
.mcpElicitationPrimary ~ button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
`;
const OVERLAY_STYLE = {
	position: "fixed",
	right: 16,
	bottom: 16,
	zIndex: 2147483e3,
	maxWidth: "min(420px, calc(100vw - 32px))",
	font: "inherit",
	color: "var(--dsw-alias-label-primary, inherit)"
};
const CARD_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 10,
	maxHeight: "min(70vh, 640px)",
	overflow: "auto",
	padding: 14,
	borderRadius: "var(--dsw-radius-md, 12px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))",
	background: "var(--dsw-alias-bg-primary, Canvas)",
	boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
	fontSize: 12
};
const HEADER_STYLE = {
	display: "flex",
	alignItems: "center",
	gap: 8,
	flexWrap: "wrap"
};
const SERVER_BADGE_STYLE = {
	padding: "2px 8px",
	borderRadius: 999,
	fontSize: 11,
	fontWeight: 600,
	background: "color-mix(in srgb, currentColor 12%, transparent)"
};
const TITLE_STYLE = {
	fontWeight: 700,
	fontSize: 12
};
const COUNT_STYLE = {
	marginLeft: "auto",
	fontSize: 11,
	color: "var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))"
};
const MESSAGE_STYLE = {
	margin: 0,
	whiteSpace: "pre-wrap",
	wordBreak: "break-word",
	lineHeight: 1.4
};
const URL_PANEL_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 4,
	padding: 10,
	borderRadius: "var(--dsw-radius-sm, 8px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	background: "color-mix(in srgb, currentColor 4%, transparent)"
};
const URL_LABEL_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-label-secondary, rgba(0, 0, 0, 0.7))"
};
const URL_HOST_STYLE = {
	fontSize: 14,
	fontWeight: 700,
	wordBreak: "break-all"
};
const MUTED_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))"
};
const WARNING_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-state-warning-primary, #b54708)",
	lineHeight: 1.35
};
const FORM_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 10
};
const FIELD_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 3
};
const FIELDSET_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: 4,
	margin: 0,
	padding: "6px 8px",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))",
	borderRadius: "var(--dsw-radius-sm, 8px)"
};
const OPTION_STYLE = {
	display: "flex",
	alignItems: "center",
	gap: 6
};
const OPTION_LABEL_STYLE = { fontSize: 12 };
const LABEL_STYLE = {
	fontWeight: 600,
	fontSize: 11
};
const REQUIRED_STYLE = { color: "var(--dsw-alias-state-error-primary, #b42318)" };
const DESCRIPTION_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))",
	lineHeight: 1.35
};
const INPUT_STYLE = {
	fontSize: 12,
	padding: "4px 6px",
	borderRadius: "var(--dsw-radius-sm, 6px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	width: "100%",
	boxSizing: "border-box"
};
const ERROR_STYLE = {
	fontSize: 11,
	color: "var(--dsw-alias-state-error-primary, #b42318)",
	wordBreak: "break-word"
};
const FOOTER_STYLE = {
	display: "flex",
	justifyContent: "flex-end",
	gap: 8,
	flexWrap: "wrap"
};
const BUTTON_STYLE = {
	font: "inherit",
	fontSize: 11,
	fontWeight: 600,
	padding: "4px 10px",
	borderRadius: "var(--dsw-radius-sm, 6px)",
	border: "1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const PRIMARY_BUTTON_STYLE = {
	...BUTTON_STYLE,
	border: "1px solid transparent",
	background: "var(--dsw-alias-state-info-primary, #2563eb)",
	color: "#fff"
};

//#endregion
//#region src/client/index.tsx
const inject = [
	"connection",
	"slots",
	"locale"
];
const DISCOVERY_INTERVAL_MS = 5e3;
function apply(ctx) {
	const connection = ctx.connection;
	if (ctx.locale) ctx.effect(() => connectHostLocale(ctx.locale), "mcp-apps: locale");
	const registeredViews = /* @__PURE__ */ new Map();
	let active = true;
	let inFlight = false;
	let discoveryRequested = false;
	const unregisterView = (name) => {
		const view = registeredViews.get(name);
		if (!view) return;
		try {
			view.dispose();
		} catch {}
		registeredViews.delete(name);
	};
	const syncTools = async (retryAfterInFlight = false) => {
		if (!active) return;
		if (inFlight) {
			if (retryAfterInFlight) discoveryRequested = true;
			return;
		}
		inFlight = true;
		try {
			const result = await connection.rpc.call("/api", "mcp-apps/tools/list-ui", null);
			if (!active || !result.ok || !Array.isArray(result.value)) return;
			const currentTools = /* @__PURE__ */ new Map();
			for (const candidate of result.value) {
				const tool = parseUiTool(candidate);
				if (tool) currentTools.set(tool.publicName, tool);
			}
			for (const name of registeredViews.keys()) if (!currentTools.has(name)) unregisterView(name);
			const resourceUseCounts = /* @__PURE__ */ new Map();
			for (const candidate of currentTools.values()) resourceUseCounts.set(candidate.resourceUri, (resourceUseCounts.get(candidate.resourceUri) ?? 0) + 1);
			for (const [name, tool] of currentTools) {
				const requiresResultViews = (resourceUseCounts.get(tool.resourceUri) ?? 0) > 1;
				const fingerprint = JSON.stringify([
					tool.rawName,
					tool.resourceUri,
					tool.serverName,
					requiresResultViews
				]);
				const registered = registeredViews.get(name);
				if (registered?.fingerprint === fingerprint) continue;
				if (registered) unregisterView(name);
				const dispose$1 = ctx.effect(() => ctx.slots.inject("tool.call.toolview", () => {
					return ctx.slots.register({
						name: "tool.call.toolview",
						key: tool.publicName
					}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(McpAppToolView, {
						...props,
						tool,
						connection,
						requiresResultViews
					}));
				}), `mcp-apps: ${tool.publicName} view`);
				registeredViews.set(name, {
					fingerprint,
					dispose: dispose$1
				});
			}
		} catch (err) {
			if (active) console.error("mcp-apps: client initialization error:", err);
		} finally {
			inFlight = false;
			if (active && discoveryRequested) {
				discoveryRequested = false;
				syncTools();
			}
		}
	};
	syncTools();
	const unlistenGeneration = connection.generation.subscribe(() => {
		syncTools(true);
	});
	const interval = setInterval(() => {
		syncTools();
	}, DISCOVERY_INTERVAL_MS);
	ctx.effect(() => {
		return ctx.slots.inject("plugins.bundle.config", () => {
			return ctx.slots.register({
				name: "plugins.bundle.config",
				key: PLUGIN_PACKAGE_NAME
			}, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectorsPage, {
				connection,
				on: ctx.on
			}));
		});
	}, "mcp-apps: plugins.bundle.config");
	ctx.effect(() => {
		return ctx.slots.inject("shell.overlay", () => {
			return ctx.slots.register({
				name: "shell.overlay",
				id: "mcp-apps-elicitation"
			}, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ElicitationOverlay, {
				connection,
				on: ctx.on
			}));
		});
	}, "mcp-apps: shell.overlay");
	let unlistenReset;
	let unlistenChanged;
	if (typeof ctx.on === "function") {
		unlistenReset = ctx.on("connection/reset", () => {
			syncTools(true);
		});
		unlistenChanged = ctx.on("ui-tools/changed", () => {
			syncTools(true);
		});
	}
	const dispose = () => {
		if (!active) return;
		active = false;
		discoveryRequested = false;
		clearInterval(interval);
		unlistenGeneration();
		unlistenReset?.();
		unlistenChanged?.();
		for (const name of registeredViews.keys()) unregisterView(name);
		registeredViews.clear();
	};
	return ctx.effect(() => dispose, "mcp-apps: UI tool discovery");
}
function parseUiTool(value) {
	if (typeof value !== "object" || value === null) return null;
	const item = value;
	if (typeof item.publicName !== "string" || typeof item.rawName !== "string" || typeof item.resourceUri !== "string" || !item.resourceUri.startsWith("ui://")) return null;
	return {
		publicName: item.publicName,
		rawName: item.rawName,
		resourceUri: item.resourceUri,
		serverName: typeof item.serverName === "string" ? item.serverName : void 0
	};
}

//#endregion
exports.apply = apply;
exports.inject = inject;
return module.exports; } });