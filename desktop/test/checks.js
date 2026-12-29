/* Runs inside the finished app and returns its results. */
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  for (let i = 0; i < 120 && !(window.__AmiyoCtx && window.AmiyoApp && window.runFormulaTests); i++) await wait(500);
  const S = window.__AmiyoCtx, A = window.AmiyoApp;
  await wait(1500);
  S.select("H1"); S.commitEdit("21"); S.select("H2"); S.commitEdit("=H1*2");
  out.calculates = A.text("H2") === "42";
  const td = document.querySelector("td.cell");
  out.cell_lines = !!td && parseFloat(getComputedStyle(td).borderRightWidth) > 0 && getComputedStyle(td).borderRightColor !== getComputedStyle(td).backgroundColor;
  const f = await window.runFormulaTests(); out.formulas = f.passed + "/" + f.total;
  const q = await window.runSheetOmegaQaSuite(); out.quality = q.passed + "/" + q.total;
  out.storage = await new Promise((r) => { const o = indexedDB.open("native-check"); o.onsuccess = () => { o.result.close(); indexedDB.deleteDatabase("native-check"); r(true) }; o.onerror = () => r(false) });
  out.agent = navigator.userAgent;
  document.getElementById("optExportXlsx").onclick();
  await wait(2500);
  out.ok = out.calculates && out.cell_lines && out.storage && f.passed === f.total && q.passed === q.total;
  return JSON.stringify(out);
})()
