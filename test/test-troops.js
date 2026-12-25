// node test/test-troops.js — exercise the actual loader, skeleton and skinning without a GPU.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const THREE = require('../lib/three.min.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f));
const code = ['sim', 'sculpt', 'heroes', 'anim', 'models'].map(f => read('src/' + f + '.js')).join('\n');
const game = new Function('THREE', 'LOW', 'fetch', 'pools', 'module', 'document', 'faceTex', 'FACE_CACHE', 'console',
  code + '\nreturn {Rig, troopId, TroopPack, TROOPS, rigSpec};');
const ids = ['monkey', 'monkeyB', 'monkeyC', 'imp', 'impB', 'impC'];
const army = id => id.replace(/[BC]$/, '');
const file = id => 'models/troop-' + id;

function checkModel(id, g, spec) {
  const b = read('assets/' + file(id) + '.glb');
  assert.equal(b.toString('ascii', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(4), 2);
  assert(b.length < 1e6 && b.readUInt32LE(8) === b.length, id + ' GLB size');
  const json = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
  assert.equal(json.extras.westward.id, id);
  assert.deepEqual(json.extras.westward.spec.bones, spec.bones);
  assert.deepEqual(json.skins[0].joints.map(j => json.nodes[j].name), spec.bones.map(b => b[0]));
  assert.equal(json.meshes.length, 1);
  assert.equal(json.meshes[0].primitives.length, 1);
  const triangles = g.index.count / 3, a = g.attributes;
  assert(Number.isInteger(triangles) && triangles > 0 && triangles <= 3000, id + ' triangle budget');
  assert(g.index.array.every(i => i < a.position.count));
  for (const k of ['normal', 'uv', 'color', 'mre', 'skinIndex', 'skinWeight']) assert.equal(a[k].count, a.position.count, k);
  assert(a.skinIndex.array.every(j => j < spec.bones.length));
  const w = new THREE.Vector4();
  for (let i = 0; i < a.position.count; i++) {
    w.fromBufferAttribute(a.skinWeight, i);
    assert(Math.abs(w.manhattanLength() - 1) <= 1 / 255, id + ' skin weights');
  }
  console.log(id, triangles, 'triangles,', b.length, 'bytes');
}

function checkMoves(r) {
  // View.update uses moving:0 for a stun and omits moving while falling.
  const v = new THREE.Vector3(), poses = new Set();
  const attacks = ['atk0', 'atk1', 'atk2'].map(n => ({act:{n, t:.19, d:.45}}));
  for (const state of [{moving:4.4}, ...attacks, {moving:0, stun:1}, {stun:1}]) {
    r.t = 0; // stable idle time so two missing attack clips cannot masquerade as different poses
    for (let i = 0; i < 10; i++) r.update(1 / 30, state);
    r.root.updateMatrixWorld(true);
    r.mesh.skeleton.update();
    assert(r.mesh.skeleton.boneMatrices.every(Number.isFinite), r.id + ' invalid bone transform');
    poses.add(r.tgt.join(','));
    for (let i = 0; i < r.mesh.geometry.attributes.position.count; i++) {
      r.mesh.getVertexPosition(i, v);
      assert(Number.isFinite(v.lengthSq()), r.id + ' invalid posed vertex');
    }
  }
  assert.equal(poses.size, 6, r.id + ' missing pose');
}

async function wave(low, fail = false) {
  // Hold downloads until a live and a pooled instance of every role exist.
  let release;
  const gate = new Promise(done => { release = done; }), pools = {}, downloads = [], textures = [];
  const fetch = async url => {
    downloads.push(url);
    await gate;
    if (fail && url.includes('imp')) return {ok:false};
    const bytes = read('assets/' + url.replace(/\.json$/, '.glb'));
    return {ok:true, json:async () => ({glb:bytes.toString('base64')})};
  };
  class TextureLoader {
    async loadAsync(url) {
      textures.push(url);
      await gate;
      if (fail && url.includes('monkey')) throw Error('mock missing atlas');
      const b = read('assets/' + url);
      assert(b.length < 1e6 && b.toString('ascii', 1, 4) === 'PNG');
      const t = new THREE.Texture(); t.name = url; return t;
    }
  }
  const log = fail ? {warn() {}} : console; // intentional failures below
  const {Rig, troopId, TroopPack, TROOPS, rigSpec} =
    game({...THREE, TextureLoader}, low, fetch, pools, undefined, {}, () => null, {}, log);
  const camera = new THREE.PerspectiveCamera(45);
  camera.position.set(0, 25, 16); camera.updateMatrixWorld();
  const first = ids.map((id, i) => {
    const mt = ['melee','cast','big'][i%3];
    assert.equal(troopId({team:i<3 ? 0 : 1, mt, big:mt==='big'}), id);
    const r = new Rig(id);
    pools[id].push(new Rig(id));
    const fallback = TROOPS[id.replace(/C$/, '')](2);
    assert.equal(r.style, fallback.style);
    assert.deepEqual(r.S.spec.bones, rigSpec(fallback.rig).bones);
    r.update(.03, {moving:4});
    r.mesh.onBeforeRender(null, null, camera); // a live far fallback, a pooled near one
    return {r, g:r.mesh.geometry, m:r.mesh.material, spec:r.S.spec};
  });
  const ready = ids.map(id => TroopPack.pending[id]);
  assert(ready.every(Boolean), 'fallback did not start loading');
  release();
  const models = await Promise.all(ready);
  for (const [i, {r, g, m, spec}] of first.entries()) {
    assert(r.mesh.material === m && r.U === m.userData.U, r.id + ' lost View material');
    if (fail) {
      assert(!models[i] && r.mesh.geometry === g, r.id + ' missing fallback');
      r.update(.03, {moving:4});
    } else {
      assert(models[i] && r.mesh.geometry !== g && r.mesh.geometry === models[i].geo, r.id + ' late upgrade');
      if (!low) checkModel(r.id, r.mesh.geometry, spec);
      checkMoves(r);
    }
  }
  if (fail) return;
  const rigs = first.map(x => x.r);
  while (rigs.length < 40) {
    const id = ids[rigs.length % ids.length];
    rigs.push(pools[id].pop() || new Rig(id));
  }
  for (const [i, r] of rigs.entries()) {
    r.update(1/30, {moving:4.4});
    r.mesh.onBeforeRender(null, null, camera);
    assert(r.mesh.geometry === models[i%6].geo, r.id + ' wrong pooled or far geometry');
    const map = r.mesh.material.map;
    assert.equal(map?.name, file(army(r.id)) + '.png');
    assert(map.colorSpace === THREE.SRGBColorSpace && map.flipY === false);
  }
  assert.equal(new Set(rigs.map(r => r.mesh.material.map)).size, 2);
  assert.equal(new Set(rigs.map(r => r.mesh.geometry)).size, 6);
  assert.deepEqual(textures.sort(), ['imp','monkey'].map(a => file(a) + '.png'));
  assert.deepEqual(downloads.sort(), ids.map(id => file(id) + '.json').sort());
  console.log(low ? 'LOW' : 'Desktop', '40 rigs, 6 meshes, 2 textures, 6 poses per role');
}
(async () => { await wave(false); await wave(true); await wave(true, true); console.log('Troop fallback OK'); })()
  .catch(e => { console.error(e); process.exitCode = 1; });
