/* Python runs in this worker, so an endless loop cannot freeze the page */
import { loadPyodide } from './pyodide.mjs';
const ready = (async () => {
  const py = await loadPyodide({ indexURL: new URL('./', import.meta.url).href });
  py.runPython(await (await fetch(new URL('./run.py', import.meta.url))).text());
  return py.runPython('lambda s: (lambda a: run_program(a["code"], a["inputs"], a["files"], a["calls"], a["seed"]))(__import__("json").loads(s))');
})();
ready.then(() => postMessage({ id: 0 }), e => postMessage({ id: -1, error: String(e) }));
onmessage = async e => { const run = await ready; postMessage({ id: e.data.id, start: true }); postMessage({ id: e.data.id, result: JSON.parse(run(JSON.stringify(e.data.job))) }); };
