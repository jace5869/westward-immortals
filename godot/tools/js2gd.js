/* Translates the match rules (src/sim.js, ways.js, arts.js) into Godot script, so both games share one set of rules.
   node godot/tools/js2gd.js            -> godot/game/rules.gd
   node godot/tools/js2gd.js --exact    -> godot/test/rules_exact.gd, with bit-for-bit mathematics, for comparing whole matches (see parity.js)
   What it relies on: `this` is always the match (Sim); everything else is a Dictionary or an Array; every number is a float.
   Helpers it calls (_g, _set, _filter ...) are in game/js.gd, which rules.gd extends. Things with a hand-written version there are listed in SKIP. */
const fs = require('fs'), path = require('path'), { createRequire } = require('module'); let A; try { A = require('acorn'); } catch { A = createRequire('/tmp/tr/')('acorn'); }
const ROOT = path.join(__dirname, '../..'), exact = process.argv.includes('--exact'), SKIP = new Set(['MAP_IDS', 'MAPS', 'defMap', 'arcPts', 'MapKit', 'MAP', 'setMap', 'tableAt', 'mapOutline', 'clamp', 'lerp', 'walkDist', 'edgeDist', 'navField', 'hyp', 'dist', 'capD', 'navCell']);
const src = ['sim', 'ways', 'arts'].map(f => fs.readFileSync(ROOT + '/src/' + f + '.js', 'utf8').replace(/if \(typeof module[^\n]*\n?/, '')).join('\n'), ast = A.parse(src, { ecmaVersion: 2022 });
const MIXED = new Set(['job']); // fields that hold a word or a thing: compared without complaint
const BAD = new Set('XM JMap if elif else for while match when break continue pass return class class_name extends is in as self super signal func static const enum var await preload yield assert void PI TAU INF NAN and or not true false null get set call bind min max abs round floor ceil sign pow sqrt exp log sin cos tan asin acos atan atan2 lerp clamp smoothstep str len range print hash wrap snapped step_decimals load randf randi seed typeof char ord name script free notify property_list ease'.split(' '));
const isFn = n => n && /Function/.test(n.type), mathArgs = new Set(['Math']);
/* ---- names: every variable gets a name that is unique inside its function, and those changed after a closure took them live in a box ---- */
let uid = 0; const vars = new Map(); // Identifier node -> { name, box, module }
function walk(n, f, p) { if (!n || typeof n.type !== 'string') return; if (f(n, p) === false) return; for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(q => walk(q, f, n)); else if (v && typeof v.type === 'string') walk(v, f, n); } }
const ids = p => !p ? [] : p.type === 'Identifier' ? [p] : p.type === 'ArrayPattern' ? p.elements.flatMap(ids) : p.type === 'ObjectPattern' ? p.properties.flatMap(q => ids(q.value)) : p.type === 'AssignmentPattern' ? ids(p.left) : p.type === 'RestElement' ? ids(p.argument) : [];
const classNode = ast.body.find(n => n.type === 'ClassDeclaration'), methods = new Set(), fields = new Set(), modNames = new Map();
let S0_ = null; function scopes() {
  const fnOf = [], mk = (up, fn) => ({ up, fn, m: new Map() }), decl = (s, id, fn) => { let nm = id.name; const mod = fn.top && s === S0_; if (!mod && (BAD.has(nm) || modNames.has(nm))) nm += '_'; if (mod) nm = modNames.get(id.name); else { let k = nm, i = 2; while (fn.used.has(k)) k = nm + i++; nm = k; fn.used.add(nm); } const v = { name: nm, fn, box: false, muts: 0, captured: false, id }; s.m.set(id.name, v); vars.set(id, v); return v; };
  const top = { top: true, used: new Set() }, S0 = mk(null, top); for (const n of ast.body) { if (n.type === 'FunctionDeclaration') modNames.set(n.id.name, BAD.has(n.id.name) ? n.id.name + '_' : n.id.name); if (n.type === 'VariableDeclaration') for (const d of n.declarations) for (const i of ids(d.id)) modNames.set(i.name, BAD.has(i.name) ? i.name + '_' : i.name); }
  S0_ = S0; const hoistVar = (L, s, fn) => { for (const n of L) { if (n.type === 'VariableDeclaration') for (const d of n.declarations) for (const i of ids(d.id)) decl(s, i, fn); if (n.type === 'FunctionDeclaration') decl(s, n.id, fn); } };
  const ref = (id, s, fn, how) => { let q = s; while (q && !q.m.has(id.name)) q = q.up; if (!q) return; const v = q.m.get(id.name); vars.set(id, v); if (v.fn !== fn && !v.fn.top) { v.captured = true; if (v.id.start > id.start) v.box = v.self = true; } if (how) { v.muts++; if (how === 'expr') v.box = true; } };
  const pat = (p, s, fn, how) => { if (!p) return; if (p.type === 'Identifier') return ref(p, s, fn, how); if (p.type === 'MemberExpression') return go(p, s, fn); if (p.type === 'ArrayPattern') p.elements.forEach(e => pat(e, s, fn, how)); if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.value, s, fn, how)); if (p.type === 'AssignmentPattern') { pat(p.left, s, fn, how); go(p.right, s, fn); } };
  function go(n, s, fn, st) { // st: this node stands as a statement
    if (!n) return; switch (n.type) {
      case 'Program': hoistVar(n.body, s, fn); n.body.forEach(q => go(q, s, fn)); return;
      case 'BlockStatement': { const t = mk(s, fn); hoistVar(n.body, t, fn); n.body.forEach(q => go(q, t, fn)); return; }
      case 'ExpressionStatement': return go(n.expression, s, fn, true);
      case 'ForStatement': { const t = mk(s, fn); if (n.init && n.init.type === 'VariableDeclaration') hoistVar([n.init], t, fn); go(n.init, t, fn, true); go(n.test, t, fn); go(n.body, t, fn); const own = [...t.m.values()], was = own.map(v => v.muts); go(n.update, t, fn, true); own.forEach((v, i) => { v.muts = was[i]; }); /* each round has its own counter, so counting up is no change a delayed action could see */ return; }
      case 'ForOfStatement': case 'ForInStatement': { go(n.right, s, fn); const t = mk(s, fn); if (n.left.type === 'VariableDeclaration') hoistVar([n.left], t, fn); else pat(n.left, t, fn, 1); go(n.body, t, fn); return; }
      case 'SwitchStatement': { go(n.discriminant, s, fn); const t = mk(s, fn); n.cases.forEach(c => hoistVar(c.consequent, t, fn)); n.cases.forEach(c => { go(c.test, t, fn); c.consequent.forEach(q => go(q, t, fn)); }); return; }
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const f = { used: new Set(), node: n }, t = mk(s, f); n.f = f; for (const p of n.params) { for (const i of ids(p)) decl(t, i, f); if (p.type === 'AssignmentPattern') go(p.right, t, f); } if (n.body.type === 'BlockStatement') go(n.body, t, f); else go(n.body, t, f); return; }
      case 'VariableDeclaration': for (const d of n.declarations) { pat(d.id, s, fn); go(d.init, s, fn, d.init && d.init.type === 'AssignmentExpression'); const v = d.id.type === 'Identifier' && vars.get(d.id); if (isFn(d.init) && v && !v.fn.top) walk(d.init, z => { if (z.type === 'Identifier' && vars.get(z) === v) v.box = v.self = true; }); } return;
      case 'AssignmentExpression': pat(n.left, s, fn, st ? 1 : 'expr'); go(n.right, s, fn, st && n.right.type === 'AssignmentExpression'); return;
      case 'UpdateExpression': pat(n.argument, s, fn, st ? 1 : 'expr'); return;
      case 'SequenceExpression': n.expressions.forEach(q => go(q, s, fn, st)); return;
      case 'ConditionalExpression': go(n.test, s, fn); go(n.consequent, s, fn, st); go(n.alternate, s, fn, st); return;
      case 'LogicalExpression': go(n.left, s, fn); go(n.right, s, fn, st); return;
      case 'MemberExpression': go(n.object, s, fn); if (n.computed) go(n.property, s, fn); return;
      case 'Property': if (n.computed) go(n.key, s, fn); go(n.value, s, fn); return; case 'MethodDefinition': go(n.value, s, fn); return;
      case 'Identifier': ref(n, s, fn); return;
    } for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(q => q && q.type && go(q, s, fn)); else if (v && typeof v.type === 'string') go(v, s, fn); }
  } go(ast, S0, top); for (const v of new Set(vars.values())) { if (!v.fn.top && v.captured && v.muts) v.box = true; if (v.fn.top) v.box = false; }
}
/* ---- expressions ---- */
const out = [], hoisted = []; let ind = 0; const put = s => out.push('\t'.repeat(ind) + s), q = JSON.stringify, num = v => Number.isInteger(v) ? (Math.abs(v) >= 1e21 ? String(v) : v + '.0') : String(v).replace(/e(-?\d+)$/, 'e$1');
const pure = n => !n ? true : n.type === 'Identifier' || n.type === 'Literal' || n.type === 'ThisExpression' ? true : n.type === 'MemberExpression' ? pure(n.object) && (!n.computed || pure(n.property)) : /Binary|Logical/.test(n.type) ? pure(n.left) && pure(n.right) : n.type === 'UnaryExpression' ? pure(n.argument) : n.type === 'ConditionalExpression' ? pure(n.test) && pure(n.consequent) && pure(n.alternate) : (n.type === 'ArrayExpression' && !n.elements.length) || (n.type === 'ObjectExpression' && !n.properties.length) || n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Math' && n.arguments.every(pure);
const strish = n => n.type === 'TemplateLiteral' || n.type === 'Literal' && typeof n.value === 'string' || n.type === 'BinaryExpression' && n.operator === '+' && (strish(n.left) || strish(n.right)), boolish = n => n.type === 'BinaryExpression' && /^(<|>|<=|>=|===|!==|==|!=)$/.test(n.operator) || n.type === 'UnaryExpression' && n.operator === '!' || n.type === 'Literal' && typeof n.value === 'boolean' || n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && /^(includes|some|every|has|isArray)$/.test(n.callee.property.name);
const V = n => { const v = vars.get(n); if (!v) { if (n.name === 'undefined') return 'null'; if (n.name === 'Infinity') return 'INF'; throw new Error('unknown name ' + n.name + ' at ' + src.slice(n.start - 30, n.end + 30)); } return v.box ? v.name + '[0]' : v.name; };
const key = p => p.computed ? E(p.property) : q(p.property.name);
/* m: 'n' a number is wanted (missing = NAN, as in JavaScript), 'b' only true or false matters */
function E(n, m) {
  switch (n.type) {
    case 'Literal': return n.value === null ? 'null' : typeof n.value === 'number' ? num(n.value) : typeof n.value === 'string' ? q(n.value) : String(n.value);
    case 'Identifier': return V(n); case 'ThisExpression': return 'self';
    case 'TemplateLiteral': return '(' + n.quasis.map((t, i) => q(t.value.cooked) + (n.expressions[i] ? ' + _s(' + E(n.expressions[i]) + ')' : '')).join(' + ') + ')';
    case 'MemberExpression': {
      if (n.object.type === 'ThisExpression' && !n.computed) { fields.add(n.property.name); return methods.has(n.property.name) ? 'self.' + n.property.name : 'self.' + n.property.name; }
      if (n.object.type === 'Identifier' && n.object.name === 'Math' && !n.computed) return { PI: 'PI' }[n.property.name];
      if (n.object.type === 'Identifier' && n.object.name === 'MapKit') return 'MapKit_' + n.property.name; const o = E(n.object); if (!n.computed) { if (n.property.name === 'length') return `float(${o}.size())`; if (n.property.name === 'size') return `_size(${o})`; return m === 'n' ? `${o}.get(${q(n.property.name)}, NAN)` : `${o}.get(${q(n.property.name)})`; }
      if (n.property.type === 'Literal' && typeof n.property.value === 'string') return `${o}.get(${q(n.property.value)})`; return `${m === 'n' ? '_gn' : '_g'}(${o}, ${E(n.property)})`; }
    case 'UnaryExpression': if (n.operator === '!') return `(not ${E(n.argument, 'b')})`; if (n.operator === '-') return n.argument.type === 'Literal' ? '-' + num(n.argument.value) : `(-${E(n.argument, 'n')})`; if (n.operator === '+') return `_num(${E(n.argument)})`; if (n.operator === 'typeof') return `_type(${E(n.argument)})`; break;
    case 'BinaryExpression': { const o = n.operator; if (/^[=!]==?$/.test(o)) { const lit = /Literal/.test(n.left.type) || /Literal/.test(n.right.type) || [n.left, n.right].some(e => e.type === 'UnaryExpression' && e.operator !== '+' || e.type === 'BinaryExpression' || e.type === 'Identifier' && e.name === 'undefined'), a = E(n.left), b = E(n.right), t = lit && ![n.left, n.right].some(e => e.type === 'MemberExpression' && MIXED.has(e.property.name) || e.type === 'CallExpression' && e.callee.property && e.callee.property.name === 'get') ? `(${a} == ${b})` : `_same(${a}, ${b})`; return o[0] === '!' ? `(not ${t})` : t; }
      if (o === '|') return `_i(${E(n.left, 'n')})`; if (o === '>>') return `float(int(${E(n.left, 'n')}) >> ${n.right.value})`; if (o === '&') return `float(int(${E(n.left, 'n')}) & int(${E(n.right, 'n')}))`; if (o === '%') return `fmod(${E(n.left, 'n')}, ${E(n.right, 'n')})`;
      if (o === '+' && (strish(n.left) || strish(n.right))) return `(_s(${E(n.left)}) + _s(${E(n.right)}))`; const w = e => boolish(e) ? `float(${E(e, 'b')})` : E(e, 'n'); return `(${w(n.left)} ${o} ${w(n.right)})`; }
    case 'LogicalExpression': { if (m === 'b') { if (n.operator !== '??') return `(${E(n.left, 'b')} ${n.operator === '&&' ? 'and' : 'or'} ${E(n.right, 'b')})`; } if (n.operator !== '??' && boolish(n.left) && boolish(n.right)) return `(${E(n.left, 'b')} ${n.operator === '&&' ? 'and' : 'or'} ${E(n.right, 'b')})`; const p = pure(n.left), a = E(n.left);
      if (n.operator === '&&') return p || boolish(n.left) ? `(${E(n.right, m)} if ${E(n.left, 'b')} else ${boolish(n.left) ? 'false' : a})` : `_and(${a}, func(): return ${E(n.right, m)})`;
      if (n.operator === '||') return p ? `(${a} if ${a} else ${E(n.right, m)})` : pure(n.right) ? `_or(${a}, ${E(n.right, m)})` : `_orf(${a}, func(): return ${E(n.right, m)})`; return p ? `(${a} if ${a} != null else ${E(n.right, m)})` : `_nn(${a}, ${E(n.right, m)})`; }
    case 'ConditionalExpression': return `(${E(n.consequent, m)} if ${E(n.test, 'b')} else ${E(n.alternate, m)})`;
    case 'SequenceExpression': return `([${n.expressions.map(e => E(e)).join(', ')}][${n.expressions.length - 1}])`;
    case 'ArrayExpression': { if (!n.elements.some(e => e.type === 'SpreadElement')) return '[' + n.elements.map(e => E(e)).join(', ') + ']'; const P = []; let c = []; for (const e of n.elements) if (e.type === 'SpreadElement') { if (c.length) P.push('[' + c.join(', ') + ']'); c = []; P.push(E(e.argument)); } else c.push(E(e)); if (c.length) P.push('[' + c.join(', ') + ']'); return '(' + (P.length === 1 ? '[] + ' : '') + P.join(' + ') + ')'; }
    case 'ObjectExpression': return '{' + n.properties.filter((p, i, P) => !P.slice(i + 1).some(z => !z.computed && z.key.name && z.key.name === p.key.name && !(z.value.type === 'Identifier' && z.value.name === 'undefined')) &&  !(p.value.type === 'Identifier' && p.value.name === 'undefined')).map(p => (p.computed ? E(p.key) : q(p.key.type === 'Literal' ? String(p.key.value) : p.key.name)) + ': ' + E(p.value)).join(', ') + '}';
    case 'ArrowFunctionExpression': case 'FunctionExpression': return fnExpr(n);
    case 'AssignmentExpression': return assignExpr(n); case 'UpdateExpression': { const a = n.argument, d = n.operator === '++' ? '1.0' : '-1.0'; return a.type === 'Identifier' ? `_incb(${vars.get(a).name}, ${d}, ${n.prefix})` : `_incm(${E(a.object)}, ${key(a)}, ${d}, ${n.prefix})`; }
    case 'NewExpression': { const c = n.callee.name; if (c === 'Set' || c === 'Map') return 'JMap.new()'; if (/Array$/.test(c)) return `_zeros(${E(n.arguments[0])})`; if (c === 'Sim') return `_newsim(${E(n.arguments[0])})`; break; }
    case 'CallExpression': return call(n, m);
  } throw new Error('cannot translate ' + n.type + ' ' + (n.operator || '') + ' at: ' + src.slice(n.start, n.start + 120));
}
function assignExpr(n) { const l = n.left, o = n.operator; let r = E(n.right, o === '=' ? undefined : 'n'); if (l.type === 'Identifier') { const v = vars.get(l); if (!v.box) throw new Error('needs a box: ' + v.name); if (o === '||=' || o === '??=') return `_ab(${v.name}, ${r})`; return `_setb(${v.name}, ${o === '=' ? r : `${v.name}[0] ${o[0]} ${r}`})`; } const ob = l.object.type === 'ThisExpression' ? (fields.add(l.property.name), 'self') : E(l.object), k = key(l); if (o === '||=') return `_orset(${ob}, ${k}, ${r})`; if (o !== '=') r = `${E(l, 'n')} ${o[0]} ${r}`; return `_put(${ob}, ${k}, ${r})`; }
function par(n) { return n.params.map(p => { const t = p.type === 'AssignmentPattern' ? p.left : p; if (t.type !== 'Identifier') return (p.tmp = '_p' + ++uid) + ' = null'; const v = vars.get(t); return (v.box ? v.name + '0' : v.name) + ' = null'; }); }
function prologue(n) { n.params.forEach(p => { const t = p.type === 'AssignmentPattern' ? p.left : p; if (t.type !== 'Identifier') { pattern(t, p.tmp, true); return; } const v = vars.get(t), nm = v.box ? v.name + '0' : v.name; if (p.type === 'AssignmentPattern') put(`if ${nm} == null: ${nm} = ${E(p.right)}`); if (v.box) put(`var ${v.name} = [${nm}]`); }); }
const simple = n => n.body.type !== 'BlockStatement' && n.params.every(p => p.type === 'Identifier' && !vars.get(p).box) && !/Assignment|Update/.test(n.body.type) ;
function fnExpr(n) {
  if (simple(n)) return `(func(${par(n).join(', ')}): return ${E(n.body)})`; const id = '_f' + ++uid, caps = new Map(); walk(n, (k) => { if (k.type === 'Identifier') { const v = vars.get(k); if (v && !v.fn.top) { let f = v.fn.node, inside = false; walk(n, z => { if (z === f) inside = true; }); if (!inside) caps.set(v.name, v); } } });
  const P = par(n), cn = [...caps.keys()], ren = new Map(); const save = out.splice(0), si = ind; ind = 0; const clash = cn.filter(c => n.f.used.has(c)); for (const c of clash) { const v = caps.get(c); ren.set(v, v.name); v.name = v.name + '_c'; } const cn2 = [...caps.values()].map(v => v.name); put(`func ${id}(${[...cn2, ...P].join(', ')}):`); ind = 1; prologue(n); if (n.body.type === 'BlockStatement') block(n.body.body); else { if (/Assignment|Update/.test(n.body.type)) { stmtExpr(n.body); } else put('return ' + E(n.body)); } if (out.length === 1) put('pass'); hoisted.push(out.splice(0).join('\n')); out.push(...save); ind = si; for (const [v, o] of ren) v.name = o;
  if (!cn.length) return id; const pn = P.map(p => p.replace(' = null', '')), used = new Set(cn), pn2 = pn.map(p => used.has(p) ? p + '_a' : p); return `(func(${pn2.map(p => p + ' = null').join(', ')}): return ${id}(${[...cn, ...pn2].join(', ')}))`;
}
const M1 = exact ? { sin: 'XM.sin_', cos: 'XM.cos_', atan2: 'XM.atan2_', exp: 'XM.exp_', pow: 'XM.pow_', acos: 'XM.acos_' } : { sin: 'sin', cos: 'cos', atan2: 'atan2', exp: 'exp', pow: 'pow', acos: 'acos' }; Object.assign(M1, { abs: 'absf', floor: 'floorf', ceil: 'ceilf', sqrt: 'sqrt', sign: 'signf', round: '_round', hypot: 'hyp' });
const ARR = { push: 1, filter: '_filter', find: '_find', findIndex: '_find_index', some: '_some', every: '_every', map: '_map', forEach: '_each', reduce: '_reduce', sort: '_sort', slice: '_slice', splice: '_splice', includes: '_has', indexOf: '_index', concat: '_concat', join: '_join', reverse: '_reverse', pop: '_pop', shift: '_shift', flatMap: '_flat_map', fill: '_fill' };
function call(n, m) {
  const c = n.callee, a = n.arguments, sp = a.some(x => x.type === 'SpreadElement'), args = w => a.map(x => E(x, w)).join(', ');
  if (c.type === 'Identifier') { const v = vars.get(c); if (v && v.fn.top) { const name = V(c); if (sp) throw new Error('spread call'); const mod = modFn.get(c.name); return `${name}(${a.slice(0, mod ?? 99).map(x => E(x)).join(', ')})`; } return `_call(${V(c)}, [${args()}])`; }
  if (c.type === 'MemberExpression' && !c.computed) { const p = c.property.name, o = c.object;
    if (o.type === 'Identifier' && o.name === 'Math') { if (p === 'min' || p === 'max') { if (sp) return `_${p}a(${E(a[0].argument)})`; return a.map(x => E(x, 'n')).reduce((x, y) => `${p}f(${x}, ${y})`); } if (!M1[p]) throw new Error('Math.' + p); return `${M1[p]}(${args('n')})`; }
    if (o.type === 'Identifier' && o.name === 'Object') { if (p === 'assign') return `_assign(${E(a[0])}, [${a.slice(1).map(x => E(x)).join(', ')}])`; if (p === 'keys') return `_keys(${E(a[0])})`; } if (o.type === 'Identifier' && o.name === 'Array') { if (p === 'isArray') return `(${E(a[0])} is Array)`; if (p === 'from') return `_from(${E(a[0])}, ${E(a[1])})`; }
    if (o.type === 'Identifier' && o.name === 'MapKit') return `MapKit_${p}(${args()})`;
    if (o.type === 'ThisExpression' && methods.has(p)) { if (sp) { const P = []; let q0 = []; for (const x of a) if (x.type === 'SpreadElement') { if (q0.length) P.push('[' + q0.join(', ') + ']'); q0 = []; P.push(E(x.argument)); } else q0.push(E(x)); if (q0.length) P.push('[' + q0.join(', ') + ']'); return `self.callv(${q(p)}, ${P.join(' + ')})`; } return `self.${p}(${a.slice(0, arity.get(p) ?? 99).map(x => E(x)).join(', ')})`; }
    const isMap = p === 'has' || p === 'add' || p === 'delete' || (p === 'get' || p === 'set'); if (isMap) return `${E(o)}.${p}_(${args()})`; if (ARR[p]) { if (p === 'push') return a.length === 1 && !sp ? `_push(${E(o)}, ${E(a[0])})` : `${E(o)}.append_array([${args()}])`; const w = ARR[p]; if (/_(slice|splice|sort|reduce|join|concat)$/.test(w)) return `${w}(${E(o)}${p === 'splice' ? `, ${E(a[0])}, ${a[1] ? E(a[1]) : 'INF'}` : a.length ? ', ' + args() : ''})`; return `${w}(${[E(o), ...a.map(x => E(x))].join(', ')})`; }
    return `_call(${E(c)}, [${args()}])`; }
  return `_call(${E(c)}, [${args()}])`;
}
/* ---- statements ---- */
function target(l) { if (l.type === 'Identifier') return V(l); if (l.object.type === 'ThisExpression') { fields.add(l.property.name); return 'self.' + l.property.name; } return l.computed ? null : `${E(l.object)}.${l.property.name}`; }
function assign(l, r) { if (l.type === 'ArrayPattern' || l.type === 'ObjectPattern') return pattern(l, r, false); if (l.type === 'MemberExpression' && (l.computed || BAD.has(l.property.name))) put(`_put(${E(l.object)}, ${key(l)}, ${r})`); else put(`${target(l)} = ${r}`); }
function pattern(p, from, isNew) { let t = from; if (!/^\w+$/.test(from)) { t = '_t' + ++uid; put(`var ${t} = ${from}`); } const one = (x, v) => { if (!x) return; if (x.type === 'Identifier' && isNew) { const w = vars.get(x); put(`var ${w.name} = ${w.box ? `[${v}]` : v}`); } else if (/Pattern/.test(x.type)) pattern(x, v, isNew); else assign(x, v); }; if (p.type === 'ArrayPattern') p.elements.forEach((e, i) => one(e, `_g(${t}, ${i})`)); else p.properties.forEach(e => one(e.value, `${t}.get(${q(e.key.name)})`)); }
function stmtExpr(n) {
  switch (n.type) {
    case 'AssignmentExpression': { const o = n.operator; if (n.right.type === 'AssignmentExpression' && o === '=') { const L = [n.left]; let r = n.right; while (r.type === 'AssignmentExpression' && r.operator === '=') { L.push(r.left); r = r.right; } const t = '_t' + ++uid; put(`var ${t} = ${E(r)}`); L.reverse().forEach(l => assign(l, t)); return; }
      if (o === '=') return assign(n.left, E(n.right)); if (o === '||=' || o === '??=') { const l = E(n.left); put(o === '||=' ? `if not ${l}:` : `if ${l} == null:`); ind++; assign(n.left, E(n.right)); ind--; return; } const l = n.left, r = E(n.right, 'n'); if (l.type === 'MemberExpression' && l.computed) return put(`_put(${E(l.object)}, ${key(l)}, ${E(l, 'n')} ${o[0]} ${r})`); const strs = strish(n.right); put(`${target(l)} ${o} ${strs ? E(n.right) : r}`); return; }
    case 'UpdateExpression': { const l = n.argument, o = n.operator === '++' ? '+=' : '-='; if (l.type === 'MemberExpression' && l.computed) put(E(n)); else put(`${target(l)} ${o} 1.0`); return; }
    case 'LogicalExpression': put(`if ${n.operator === '&&' ? E(n.left, 'b') : `not ${E(n.left, 'b')}`}:`); ind++; stmtExpr(n.right); ind--; return;
    case 'ConditionalExpression': put(`if ${E(n.test, 'b')}:`); ind++; stmtExpr(n.consequent); ind--; put('else:'); ind++; stmtExpr(n.alternate); ind--; return;
    case 'SequenceExpression': n.expressions.forEach(stmtExpr); return; case 'Literal': put('pass'); return;
  } put(E(n));
}
function block(L) { const k = out.length; for (const n of L) if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.type === 'Identifier' && vars.get(d.id).self) put(`var ${vars.get(d.id).name} = [null]`); for (const n of L) S(n); if (out.length === k) put('pass'); }
const body = n => { ind++; block(n.type === 'BlockStatement' ? n.body : [n]); ind--; };
function S(n) {
  switch (n.type) {
    case 'EmptyStatement': return; case 'ExpressionStatement': return stmtExpr(n.expression); case 'BlockStatement': put('if true:'); return body(n);
    case 'VariableDeclaration': for (const d of n.declarations) { if (/Pattern/.test(d.id.type)) { pattern(d.id, E(d.init), true); continue; } const v = vars.get(d.id); let r = 'null'; if (d.init) { if (d.init.type === 'AssignmentExpression') { stmtExpr(d.init); r = E(d.init.left); } else r = E(d.init); } if (v.self) put(`${v.name}[0] = ${r}`); else put(`var ${v.name} = ${v.box ? `[${r}]` : r}`); } return;
    case 'FunctionDeclaration': { const v = vars.get(n.id); put(`var ${v.name} = ${fnExpr(n)}`); return; }
    case 'IfStatement': put(`if ${E(n.test, 'b')}:`); body(n.consequent); if (n.alternate) { put('else:'); body(n.alternate); } return;
    case 'ReturnStatement': if (n.argument && n.argument.type === 'AssignmentExpression') { stmtExpr(n.argument); put('return ' + E(n.argument.left)); } else put(n.argument ? 'return ' + E(n.argument) : 'return'); return;
    case 'BreakStatement': put('break'); return; case 'ContinueStatement': put('continue'); return;
    case 'WhileStatement': put(`while ${E(n.test, 'b')}:`); body(n.body); return;
    case 'ForOfStatement': case 'ForInStatement': { const l = n.left.type === 'VariableDeclaration' ? n.left.declarations[0].id : n.left, it = n.type === 'ForInStatement' ? `_keys(${E(n.right)})` : E(n.right); if (l.type === 'Identifier' && !vars.get(l).box) { put(`for ${vars.get(l).name} in ${it}:`); body(n.body); } else { const t = '_e' + ++uid; put(`for ${t} in ${it}:`); ind++; if (l.type === 'Identifier') put(`var ${vars.get(l).name} = [${t}]`); else pattern(l, t, true); block(n.body.type === 'BlockStatement' ? n.body.body : [n.body]); ind--; } return; }
    case 'ForStatement': { put('if true:'); ind++; if (n.init) n.init.type === 'VariableDeclaration' ? S(n.init) : stmtExpr(n.init); const f = '_n' + ++uid; let cont = false; walk(n.body, z => { if (isFn(z) || /^For|^While/.test(z.type)) return false; if (z.type === 'ContinueStatement') cont = true; });
      if (cont && n.update) { put(`var ${f} = false`); put('while true:'); ind++; put(`if ${f}:`); ind++; stmtExpr(n.update); ind--; put(`${f} = true`); if (n.test) { put(`if not ${E(n.test, 'b')}:`); ind++; put('break'); ind--; } block(n.body.type === 'BlockStatement' ? n.body.body : [n.body]); ind--; } else { put(`while ${n.test ? E(n.test, 'b') : 'true'}:`); ind++; block(n.body.type === 'BlockStatement' ? n.body.body : [n.body]); if (n.update) stmtExpr(n.update); ind--; } ind--; return; }
    case 'SwitchStatement': { const t = '_t' + ++uid; put(`var ${t} = ${E(n.discriminant)}`); let tests = [], first = true; for (const c of n.cases) { tests.push(c.test ? `${t} == ${E(c.test)}` : 'true'); let L = c.consequent; if (!L.length) continue; if (L.length === 1 && L[0].type === 'BlockStatement') L = L[0].body; if (L.length && L[L.length - 1].type === 'BreakStatement') L = L.slice(0, -1); put(`${first ? 'if' : 'elif'} ${tests.join(' or ')}:`); first = false; tests = []; ind++; block(L); ind--; } return; }
  } throw new Error('cannot translate statement ' + n.type);
}
/* ---- the file ---- */
for (const m of classNode.body.body) if (m.key.name !== 'constructor') methods.add(m.key.name); const extra = [], arity = new Map(classNode.body.body.map(m => [m.key.name, m.value.params.length])); const modFn = new Map();
for (const n of ast.body) { if (n.type === 'ExpressionStatement' && /^Object\.assign\(Sim\.prototype/.test(src.slice(n.start, n.start + 40))) for (const p of n.expression.arguments[1].properties) { methods.add(p.key.name); arity.set(p.key.name, p.value.params.length); extra.push(p); } if (n.type === 'FunctionDeclaration') modFn.set(n.id.name, n.params.length); if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (isFn(d.init)) modFn.set(d.id.name, d.init.params.length); }
scopes(); const funcs = [], inits = [], tableVars = [];
const asFunc = (name, n) => { out.length = 0; ind = 0; put(`func ${name}(${par(n).join(', ')}):`); ind = 1; prologue(n); if (n.body.type === 'BlockStatement') block(n.body.body); else if (/Assignment|Update/.test(n.body.type)) stmtExpr(n.body); else put('return ' + E(n.body)); if (out.length === 1) put('pass'); funcs.push(out.splice(0).join('\n')); };
const MOVED = ['TAU'];
for (const n of ast.body) {
  if (n.type === 'ClassDeclaration' || n.type === 'ExpressionStatement' && /^Object\.assign\(Sim\.prototype/.test(src.slice(n.start, n.start + 40))) continue;
  if (n.type === 'FunctionDeclaration') { if (!SKIP.has(n.id.name)) asFunc(modNames.get(n.id.name), n); continue; }
  if (n.type === 'VariableDeclaration') { for (const d of n.declarations) { const nm = d.id.name; if (SKIP.has(nm) || MOVED.includes(nm)) continue; if (isFn(d.init)) { asFunc(modNames.get(nm), d.init); continue; } out.length = 0; ind = 1; tableVars.push(modNames.get(nm)); put(`${modNames.get(nm)} = ${d.init ? E(d.init) : 'null'}`); inits.push(out.splice(0).join('\n')); } continue; }
  if (/^(defMap|Object\.assign\(Sim,)/.test(src.slice(n.start, n.start + 24))) continue; out.length = 0; ind = 1; S(n); inits.push(out.splice(0).join('\n'));
}
modNames.set('TAU', 'TAU_');
for (const m of classNode.body.body) if (m.key.name !== 'rnd') asFunc(m.key.name === 'constructor' ? 'start' : m.key.name, m.value); for (const p of extra) asFunc(p.key.name, p.value);
const F = [...fields].filter(f => !methods.has(f)); const file = `# Made by tools/js2gd.js from src/sim.js, src/ways.js and src/arts.js. Do not edit: change those files and run it again.
extends ${exact ? '"res://test/js_exact.gd"' : '"res://game/js.gd"'}

${F.map(f => 'var ' + f + ' = null').join('\n')}

${tableVars.map(f => 'var ' + f + ' = null').join('\n')}

func rnd() -> float: # the same dice as src/sim.js
	s = (int(s) * 1664525 + 1013904223) & 0xffffffff
	return s / 4294967296.0

func tables():
${inits.join('\n')}

${funcs.join('\n\n')}

${hoisted.join('\n\n')}
`.replace(/\bTAU_?\b/g, exact ? '6.283185307179586' : 'TAU');
const to = path.join(ROOT, 'godot', exact ? 'test/rules_exact.gd' : 'game/rules.gd'); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, file); console.log(path.relative(ROOT, to), file.split('\n').length, 'lines,', funcs.length + hoisted.length, 'functions,', F.length, 'fields');
