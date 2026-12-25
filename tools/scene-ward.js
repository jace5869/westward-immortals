/* The wardrobe: node tools/cap.js tools/scene-ward.js '{"w":390,"h":844,"touch":1,"hero":"wukong"}'  pictures shots/ward_<w>_<n>.jpg */
module.exports = async (p, o) => { const errs = []; p.on('pageerror', e => errs.push(e.message)); const h = o.hero || 'wukong';
  await p.evaluate(async h => { quiet(); await Pack.need([h]); Wear.s = { on: {}, won: { flame: 1, bamboo: 1, terrace: 1, palace: 1 }, wins: { [h]: 1 }, hard: {}, seen: {} }; sel.hero = h; setStage(h); for (let i = 0; i < 40; i++) step(1 / 30); draw(); step(1 / 60); quiet(); }, h);
  let n = 0; const snap = async () => { await p.waitForTimeout(o.wait || 6000); await p.evaluate(() => { for (let i = 0; i < 60; i++) step(1 / 30); draw(); step(1 / 60); quiet(); }); await p.screenshot({ path: `shots/ward_${o.w}_${n++}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 }); };
  await snap(); await p.evaluate(() => sheet('wear')); await p.evaluate(() => wardPick(1)); await snap();
  await p.evaluate(() => { [...document.querySelectorAll('#wtab button')][1].click(); }); await p.evaluate(() => wardPick('bamboo')); await snap();
  await p.evaluate(() => { [...document.querySelectorAll('#wtab button')][2].click(); }); await p.evaluate(() => wardPick('desert')); await snap();
  await p.evaluate(() => { wardPick('terrace'); sheet(); }); await snap(); console.log('errors', errs.length, errs.slice(0, 3), JSON.stringify(await p.evaluate(() => Wear.s))); };
