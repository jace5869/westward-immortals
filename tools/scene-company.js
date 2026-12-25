// bash tools/shoot.sh tools/scene-company.js '{"w":1600,"h":900}'
// Stage a lineup and a 40-soldier wave in the real arena, with the regular game shaders.
module.exports = async (page, options) => {
  for (const wide of [false, true]) {
    const stats = await page.evaluate(async wide => {
      if (!wide) {
        quiet()
        sel.map = 'terrace'
        sel.hero = 'wukong'
        sel.mode = 3
        await startMatch()
        Snd.on = false
        intro = null
        for (const v of views.values()) if (v.rig || v.root) (v.rig || v).root.visible = false
        document.querySelectorAll('body > :not(canvas),#hud').forEach(e => e.style.visibility = 'hidden')
        you.visible = false
        const ids = ['monkey', 'monkeyB', 'monkeyC', 'imp', 'impB', 'impC']
        if (!(await Promise.all(ids.map(id => TroopPack.need(id)))).every(Boolean)) throw Error('missing troop')
        window.company = []
      }
      for (const r of window.company) r.root.removeFromParent()
      window.company = []
      const x = wide ? -5.2 : -5
      const put = (id, dx, z, angle, scale, phase) => {
        const r = new Rig(id, heroMaterial({rim:id.startsWith('imp') ? '#ff6a4a' : '#6ff0e0', rimS:.5}))
        r.root.position.set(x + dx, 0, z)
        r.root.rotation.y = angle
        r.root.scale.setScalar(scale)
        r.ph = phase
        scene.add(r.root)
        for (let i=0; i<36; i++) r.update(1/60, {moving:wide ? 4.4 : 0, scale})
        r.root.updateMatrixWorld(true)
        window.company.push(r)
      }
      if (wide) {
        for (let t=0; t<2; t++) for (let i=0; i<20; i++) {
          const col = i%4, row = i/4|0, sign = t ? 1 : -1
          const id = (t ? 'imp' : 'monkey') + (i===8 ? 'C' : col>=2 ? 'B' : '')
          put(id, sign*([1.35,2.77,4.14,7.06][col]), (row-2)*1.99+.22*(col%2), -sign*1.57, i===8 ? 1.75 : 1.02, i*1.3)
        }
        const {pitch, d, fov} = HIGH.wide
        cam.position.set(x, d*Math.sin(pitch), d*Math.cos(pitch))
        cam.fov = fov
        cam.lookAt(x, 0, 0)
      } else {
        const ids=['impB','impC','imp','wukong','monkey','monkeyC','monkeyB']
        const angles=[-.70,-.92,-.61,0,.82,1,.76]
        ids.forEach((id,i)=>put(id,(i-3)*1.44,id.endsWith('C') ? 0 : .42,Math.PI+angles[i],id==='wukong'?1.2:id.endsWith('C')?1.39:1.02,0))
        cam.position.set(x, 2.58, -10.85)
        cam.fov=28.7
        cam.lookAt(x, 1.5, 0)
      }
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld(true)
      world.focus(x,0)
      world.update(.016,0)
      PR0(scene,cam)
      const troops=window.company.filter(r=>r.id!=='wukong')
      return {low:LOW,count:troops.length,geometries:new Set(troops.map(r=>r.mesh.geometry)).size,
        atlases:new Set(troops.map(r=>r.mesh.material.map)).size,
        triangles:troops.reduce((s,r)=>s+r.mesh.geometry.index.count/3,0)}
    }, wide)
    console.log(stats)
    if (stats.count!==(wide?40:6)||stats.atlases!==2||stats.geometries!==6) throw Error('troop resources')
    await page.screenshot({path:'shots/'+(options.name||'company')+(wide?'-wave':'-ranks')+'.jpg',quality:94,timeout:120000})
  }
}
