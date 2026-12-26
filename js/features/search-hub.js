/* Search Hub (Cmd/Ctrl+K): commands, functions, every cell, a calculator, open data, papers, reference and web engines in one box.
   - The first tab is local and instant; nothing leaves the computer until an online tab is chosen.
   - Online sources are public, key-free APIs. Each one can fail on its own (timeout, offline) without blocking the others. */
(function(){
  if(window.SOSearchHub) return;
  const S = window.__AmiyoCtx, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plain = s => { const d = new DOMParser().parseFromString(String(s == null ? '' : s), 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); };
  const enc = encodeURIComponent;
  const TIMEOUT = 15000, PER = 8;

  /* ---------- transport ---------- */
  async function get(url, signal, opt, wait){
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), wait || TIMEOUT), stop = () => ac.abort();
    if(signal){ if(signal.aborted) ac.abort(); signal.addEventListener('abort', stop); }
    try{
      const r = await fetch(url, Object.assign({signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer'}, opt || {}));
      if(!r.ok) throw new Error(r.status === 429 ? 'busy, try again in a minute' : 'HTTP ' + r.status);
      return r;
    }catch(e){
      if(signal && signal.aborted) throw e;
      if(e.name === 'AbortError') throw new Error('timed out');
      throw (e instanceof TypeError) ? new Error(navigator.onLine === false ? 'offline' : 'not reachable') : e;
    }finally{ clearTimeout(t); if(signal) signal.removeEventListener('abort', stop); }
  }
  const json = async (u, s, o, wait) => (await get(u, s, o, wait)).json();
  const nativeFetch = () => window.webkit && webkit.messageHandlers && webkit.messageHandlers.soFetch;
  const doiUrl = d => d ? 'https://doi.org/' + d : '';
  const paper = o => Object.assign({kind: 'paper'}, o, {title: plain(o.title) || '(untitled)', authors: (o.authors || []).map(plain).filter(Boolean)});

  /* ---------- engines ---------- */
  const ENGINES = {
    papers: [
      {id: 'openalex', name: 'OpenAlex', run: async (q, s) => (await json('https://api.openalex.org/works?search=' + enc(q) + '&per-page=' + PER + '&select=doi,title,publication_year,authorships,primary_location,cited_by_count,open_access,id', s)).results.map(w => paper({
        title: w.title, authors: (w.authorships || []).map(a => a.author && a.author.display_name), year: w.publication_year,
        venue: w.primary_location && w.primary_location.source && w.primary_location.source.display_name, cites: w.cited_by_count,
        doi: (w.doi || '').replace(/^https?:\/\/doi\.org\//, ''), url: w.doi || w.id, oa: w.open_access && w.open_access.is_oa}))},
      {id: 'crossref', name: 'Crossref', run: async (q, s) => (await json('https://api.crossref.org/works?query=' + enc(q) + '&rows=' + PER + '&filter=type:journal-article&select=DOI,title,author,issued,container-title,is-referenced-by-count,URL', s)).message.items.map(w => paper({
        title: (w.title || [])[0], authors: (w.author || []).map(a => [a.given, a.family].filter(Boolean).join(' ') || a.name), year: ((((w.issued || {})['date-parts'] || [])[0]) || [])[0],
        venue: (w['container-title'] || [])[0], cites: w['is-referenced-by-count'], doi: w.DOI, url: doiUrl(w.DOI)}))},
      {id: 'epmc', name: 'Europe PMC (PubMed)', run: async (q, s) => (await json('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=' + PER + '&query=' + enc(q), s)).resultList.result.map(w => paper({
        title: w.title, authors: (w.authorString || '').replace(/\.$/, '').split(', '), year: w.pubYear || (w.firstPublicationDate || '').slice(0, 4), venue: w.journalTitle, cites: w.citedByCount, doi: w.doi,
        url: 'https://europepmc.org/article/' + w.source + '/' + w.id, oa: w.isOpenAccess === 'Y'}))},
      {id: 'arxiv', name: 'arXiv', run: async (q, s) => {
        const url = 'https://export.arxiv.org/api/query?max_results=' + PER + '&sortBy=relevance&search_query=' + enc('all:' + q.split(/\s+/).join(' AND all:'));
        if(!nativeFetch()) return [{kind: 'link', title: 'Search arXiv for “' + q + '”', sub: 'arXiv blocks in-page results in browsers; the Mac app shows them here', url: 'https://arxiv.org/search/?searchtype=all&query=' + enc(q)}];
        const xml = new DOMParser().parseFromString(await nativeFetch().postMessage(url), 'text/xml'), tx = (e, t) => { const n = e.getElementsByTagName(t)[0]; return n ? n.textContent : ''; };
        if(s.aborted) throw new Error('cancelled');
        return [...xml.getElementsByTagName('entry')].map(e => paper({title: tx(e, 'title'), authors: [...e.getElementsByTagName('author')].map(a => tx(a, 'name')), year: tx(e, 'published').slice(0, 4), venue: 'arXiv preprint', url: tx(e, 'id').replace(/^http:/, 'https:'), oa: true}));
      }},
      {id: 'doaj', name: 'DOAJ (open access)', run: async (q, s) => (await json('https://doaj.org/api/search/articles/' + enc(q) + '?pageSize=' + PER, s)).results.map(r => { const b = r.bibjson, d = (b.identifier || []).find(i => /^doi$/i.test(i.type)); return paper({
        title: b.title, authors: (b.author || []).map(a => a.name), year: b.year, venue: b.journal && b.journal.title, doi: d && d.id, url: d ? doiUrl(d.id) : 'https://doaj.org/article/' + r.id, oa: true}); })}
    ],
    data: [
      {id: 'owid', name: 'Our World in Data', run: async (q, s) => (await json('https://ourworldindata.org/api/search?q=' + enc(q), s)).results.filter(r => r.type === 'chart').slice(0, PER).map(r => ({
        kind: 'series', title: plain(r.title), sub: plain(r.subtitle || r.source), url: 'https://ourworldindata.org/grapher/' + r.slug, load: (c, sg) => loadOwid(r, c, sg)}))},
      {id: 'wb', name: 'World Bank indicators', run: async (q, s) => {
        const all = await wbIndex(s), w = q.toLowerCase().split(/\s+/).filter(Boolean);
        return all.map(i => ({i, n: score(i.name, w) || (score(i.name + ' ' + (i.sourceNote || ''), w) ? 1 : 0)})).filter(x => x.n).sort((a, b) => b.n - a.n || a.i.name.length - b.i.name.length).slice(0, PER)
          .map(({i}) => ({kind: 'series', title: i.name, sub: plain(i.sourceNote).slice(0, 180), url: 'https://data.worldbank.org/indicator/' + i.id, load: (c, sg) => loadWb(i, c, sg)}));
      }},
      {id: 'fx', name: 'Exchange rates (Frankfurter, central banks)', run: async (q, s) => {
        const c = (q.toUpperCase().match(/\b[A-Z]{3}\b/g) || []).filter(x => FX.includes(x)); if(!c.length) return [];
        const to = c[1] && c[1] !== c[0] ? c[1] : '';
        const y = new Date().getFullYear() - 1, out = [{kind: 'series', title: '1 ' + c[0] + ' in all currencies, latest', sub: 'One row per currency', url: 'https://frankfurter.dev/', load: async (_, sg) => { const d = await json('https://api.frankfurter.dev/v1/latest?base=' + c[0], sg); return addTable(c[0] + ' rates ' + d.date, [['Currency', 'Per 1 ' + c[0]], ...Object.entries(d.rates)], 'Frankfurter', false); }}];
        if(to) out.unshift({kind: 'series', title: c[0] + ' to ' + to + ' since January ' + y, sub: 'Daily reference rates', url: 'https://frankfurter.dev/', load: async (_, sg) => { const d = await json('https://api.frankfurter.dev/v1/' + y + '-01-01..?base=' + c[0] + '&symbols=' + to, sg); return addTable(c[0] + ' to ' + to, [['Date', to + ' per ' + c[0]], ...Object.entries(d.rates).map(([k, v]) => [k, v[to]])], 'Frankfurter', true); }});
        return out; }},
      {id: 'meteo', name: 'Weather forecast (Open-Meteo)', run: async (q, s) => {
        const place = q.replace(/\b(weather|forecast|temperature|rain|in)\b/gi, ' ').trim(); if(place.length < 2) return [];
        return ((await json('https://geocoding-api.open-meteo.com/v1/search?count=3&name=' + enc(place), s)).results || []).map(g => ({kind: 'series', title: g.name + ' 16-day forecast', sub: [g.admin1, g.country].filter(Boolean).join(', '), url: 'https://open-meteo.com/', load: async (_, sg) => {
          const d = (await json('https://api.open-meteo.com/v1/forecast?daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=16&latitude=' + g.latitude + '&longitude=' + g.longitude, sg)).daily;
          return addTable(g.name + ' forecast', [['Date', 'High °C', 'Low °C', 'Rain mm'], ...d.time.map((t, i) => [t, d.temperature_2m_max[i], d.temperature_2m_min[i], d.precipitation_sum[i]])], 'Open-Meteo', true); }})); }},
      {id: 'zenodo', name: 'Zenodo', run: async (q, s) => (await json('https://zenodo.org/api/records?type=dataset&size=' + PER + '&q=' + enc(q), s)).hits.hits.map(r => {
        const f = (r.files || []).find(x => /\.(csv|tsv|txt)$/i.test(x.key) && x.size < 3e7), m = r.metadata;
        return {kind: 'data', title: plain(m.title), sub: [(m.publication_date || '').slice(0, 4), (m.creators || []).slice(0, 3).map(c => c.name).join('; '), f && 'has ' + f.key].filter(Boolean).join(' · '), url: 'https://zenodo.org/records/' + r.id, file: f && f.links && {url: f.links.self, name: f.key}}; })},
      {id: 'datacite', name: 'DataCite', run: async (q, s) => (await json('https://api.datacite.org/dois?resource-type-id=dataset&page%5Bsize%5D=' + PER + '&query=' + enc(q), s, null, 45000)).data.map(({attributes: a}) => ({
        kind: 'data', title: plain((a.titles[0] || {}).title), sub: [a.publicationYear, typeof a.publisher === 'string' ? a.publisher : (a.publisher || {}).name].filter(Boolean).join(' · '), url: doiUrl(a.doi)}))},
      {id: 'figshare', name: 'Figshare', run: async (q, s) => (await json('https://api.figshare.com/v2/articles/search', s, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({search_for: q, page_size: PER, item_type: 3})})).map(a => ({
        kind: 'data', title: plain(a.title), sub: [(a.published_date || '').slice(0, 10), a.defined_type_name].filter(Boolean).join(' · '), url: a.url_public_html || doiUrl(a.doi)}))},
      {id: 'hf', name: 'Hugging Face datasets', run: async (q, s) => (await json('https://huggingface.co/api/datasets?limit=' + PER + '&search=' + enc(q), s)).map(d => ({
        kind: 'data', title: d.id, sub: [d.likes != null && d.likes + ' likes', plain(d.description).slice(0, 140)].filter(Boolean).join(' · '), url: 'https://huggingface.co/datasets/' + d.id}))},
      {id: 'github', name: 'GitHub', run: async (q, s) => (await json('https://api.github.com/search/repositories?per_page=' + PER + '&q=' + enc(q + ' dataset'), s)).items.map(d => ({
        kind: 'data', title: d.full_name, sub: ['★ ' + d.stargazers_count, plain(d.description).slice(0, 150)].join(' · '), url: d.html_url}))}
    ],
    reference: [
      {id: 'wiki', name: 'Wikipedia', run: async (q, s) => (await json('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=' + PER + '&srsearch=' + enc(q), s)).query.search.map(r => ({
        kind: 'link', title: r.title, sub: plain(r.snippet), url: 'https://en.wikipedia.org/wiki/' + enc(r.title.replace(/ /g, '_'))}))},
      {id: 'dict', name: 'Dictionary', run: async (q, s) => {
        if(/\s/.test(q)) return [];
        let r; try{ r = await json('https://api.dictionaryapi.dev/api/v2/entries/en/' + enc(q), s); }catch(e){ if(/HTTP 404/.test(e.message)) return []; throw e; }
        return r.slice(0, 1).flatMap(w => w.meanings.slice(0, 4).map(m => ({kind: 'link', title: w.word + ' (' + m.partOfSpeech + ')', sub: m.definitions[0].definition, url: 'https://en.wiktionary.org/wiki/' + enc(w.word), copy: m.definitions[0].definition, copyLabel: 'Copy definition'})));
      }},
      {id: 'wikidata', name: 'Wikidata', run: async (q, s) => (await json('https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&limit=5&search=' + enc(q), s)).search.map(r => ({
        kind: 'link', title: r.label || r.id, sub: r.description || '', side: r.id, url: 'https://www.wikidata.org/wiki/' + r.id}))},
      {id: 'openlib', name: 'Open Library (books)', run: async (q, s) => (await json('https://openlibrary.org/search.json?fields=title,author_name,first_publish_year,key&limit=6&q=' + enc(q), s)).docs.map(b => ({
        kind: 'link', title: b.title, sub: [(b.author_name || []).slice(0, 3).join(', '), b.first_publish_year].filter(Boolean).join(' · '), url: 'https://openlibrary.org' + b.key}))},
      {id: 'pubchem', name: 'PubChem compounds', run: async (q, s) => {
        let r; try{ r = await json('https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/' + enc(q) + '/property/Title,MolecularFormula,MolecularWeight,IUPACName/JSON', s); }catch(e){ if(/HTTP 40[04]/.test(e.message)) return []; throw e; }
        return r.PropertyTable.Properties.slice(0, PER).map(p => ({kind: 'link', title: (p.Title || q) + ' — ' + p.MolecularFormula, sub: p.MolecularWeight + ' g/mol · ' + (p.IUPACName || ''), url: 'https://pubchem.ncbi.nlm.nih.gov/compound/' + p.CID, copy: p.MolecularWeight, copyLabel: 'Copy molar mass'}));
      }}
    ],
    help: [
      {id: 'stack', name: 'Stack Overflow', run: async (q, s) => (await json('https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=stackoverflow&pagesize=' + PER + '&q=' + enc(q), s)).items.map(r => ({
        kind: 'link', title: plain(r.title), sub: r.score + ' votes · ' + r.answer_count + ' answers' + (r.is_answered ? ' · answered' : '') + ' · ' + r.tags.slice(0, 4).join(', '), url: r.link}))},
      {id: 'super', name: 'Super User', run: async (q, s) => (await json('https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=superuser&pagesize=5&q=' + enc(q), s)).items.map(r => ({
        kind: 'link', title: plain(r.title), sub: r.score + ' votes · ' + r.answer_count + ' answers · ' + r.tags.slice(0, 4).join(', '), url: r.link}))},
      {id: 'hn', name: 'Hacker News', run: async (q, s) => (await json('https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=6&query=' + enc(q), s)).hits.map(r => ({
        kind: 'link', title: r.title, sub: (r.points || 0) + ' points · ' + (r.created_at || '').slice(0, 10), url: 'https://news.ycombinator.com/item?id=' + r.objectID}))}
    ]
  };
  const WEB = [
    ['Google', 'https://www.google.com/search?q='], ['Bing', 'https://www.bing.com/search?q='], ['DuckDuckGo', 'https://duckduckgo.com/?q='], ['Brave Search', 'https://search.brave.com/search?q='],
    ['Startpage', 'https://www.startpage.com/sp/search?query='], ['Ecosia', 'https://www.ecosia.org/search?q='], ['Qwant', 'https://www.qwant.com/?q='], ['Yahoo', 'https://search.yahoo.com/search?p='], ['Mojeek', 'https://www.mojeek.com/search?q='], ['Perplexity', 'https://www.perplexity.ai/search?q='],
    ['Google Scholar', 'https://scholar.google.com/scholar?q='], ['Semantic Scholar', 'https://www.semanticscholar.org/search?q='], ['PubMed', 'https://pubmed.ncbi.nlm.nih.gov/?term='], ['arXiv', 'https://arxiv.org/search/?searchtype=all&query='],
    ['Google Dataset Search', 'https://datasetsearch.research.google.com/search?query='], ['Kaggle datasets', 'https://www.kaggle.com/datasets?search='], ['Data.gov', 'https://catalog.data.gov/dataset?q='], ['Wolfram Alpha', 'https://www.wolframalpha.com/input?i='],
    ['Microsoft Support (Excel)', 'https://support.microsoft.com/en-us/search/results?query='], ['YouTube', 'https://www.youtube.com/results?search_query='], ['Wikipedia', 'https://en.wikipedia.org/w/index.php?search=']
  ];

  /* ---------- dataset import ---------- */
  let wbCache = null;
  function wbIndex(s){
    if(!wbCache) wbCache = json('https://api.worldbank.org/v2/source/2/indicator?format=json&per_page=3000', null).then(d => d[1]).catch(e => { wbCache = null; throw e; });
    return new Promise((ok, no) => { s.addEventListener('abort', () => no(new Error('cancelled'))); wbCache.then(ok, no); });
  }
  /* countries in rows -> one X column (Year) and one Y column per country */
  function pivot(rows){
    const years = [...new Set(rows.map(r => r.x))].sort((a, b) => a - b), names = [...new Set(rows.map(r => r.g))], m = new Map(rows.map(r => [r.g + '|' + r.x, r.v]));
    const keep = years.filter(y => names.some(n => m.has(n + '|' + y)));
    return {fields: ['Year', ...names], cols: [keep.map(String), ...names.map(n => keep.map(y => m.has(n + '|' + y) ? String(m.get(n + '|' + y)) : ''))]};
  }
  const pivotMatrix = t => [t.fields, ...t.cols[0].map((_, r) => t.cols.map(c => c[r]))];
  async function loadWb(ind, countries, s){
    const codes = countries.length ? countries : ['WLD'];
    const d = await json('https://api.worldbank.org/v2/country/' + codes.map(enc).join(';') + '/indicator/' + enc(ind.id) + '?format=json&per_page=5000', s);
    if(!Array.isArray(d) || !d[1]) throw new Error((d[0] && d[0].message && d[0].message[0].value) || 'no data for these country codes');
    return addTable(ind.name, pivotMatrix(pivot(d[1].filter(r => r.value !== null).map(r => ({g: r.country.value, x: +r.date, v: r.value})))), 'World Bank ' + ind.id, true);
  }
  async function loadOwid(r, countries, s){
    const codes = countries.map(c => c === 'WLD' ? 'OWID_WRL' : c);
    const txt = await (await get('https://ourworldindata.org/grapher/' + r.slug + '.csv?csvType=filtered&tab=line&time=earliest..latest&country=' + codes.map(enc).join('~'), s)).text();
    const m = AmiyoApp.parseDelimited(txt), f = m[0] || [], data = m.slice(1).map(r => Object.fromEntries(f.map((k, i) => [k, r[i]]))), xk = f.find(k => /^(Year|Day)$/i.test(k)), vk = f.find(k => !/^(Entity|Code|Year|Day)$/i.test(k));
    if(!xk || !vk || !/^Year$/i.test(xk)) return addTable(r.title, m, 'Our World in Data', false);
    return addTable(r.title, pivotMatrix(pivot(data.filter(d => d[vk] !== '' && d[vk] != null && isFinite(+d[vk])).map(d => ({g: d.Entity, x: +d[xk], v: d[vk]})))), 'Our World in Data', true);
  }
  const FX = 'AUD BRL CAD CHF CNY CZK DKK EUR GBP HKD HUF IDR ILS INR ISK JPY KRW MXN MYR NOK NZD PHP PLN RON SEK SGD THB TRY USD ZAR'.split(' ');
  /* Online text goes in as plain values: anything that would run as a formula is escaped first. */
  const safe = v => { const t = v == null ? '' : String(v); return /^[=+\-@\t\r]/.test(t) && !/^[+-]?[\d.,]+(e[+-]?\d+)?%?$/i.test(t) ? "'" + t : t; };
  /* New sheet, never over existing cells. A chart is added when the table is a clean x/y series. */
  function addTable(title, m, source, plot){
    if(m.length < 2) throw new Error('the source returned no rows');
    const name = String(title).replace(/[\\\/?*\[\]:']/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 28) || 'Data';
    AmiyoApp.pushUndo();
    const steps = S.undoStack.length;
    const info = S.loadMatrixAsSheet(name, m.map(r => r.map(safe)), true);
    S.switchSheet(info.name);
    if(plot && m.length > 2){
      try{
        const c = AmiyoApp.chart.create({type: 'line', range: 'A1:' + S.Engine.cellId(Math.min(info.cols, 7) - 1, info.rows - 1), title: title}), sh = S.workbook.sheets[info.name], o = (sh.charts || []).find(x => x.id === c.id);
        if(o){ o.x = 48 + (Math.min(info.cols, 7) + 0.4) * 75; o.y = 40; o.w = 640; o.h = 380; }
      }catch(_){}
    }
    while(S.undoStack.length > steps) S._undoBytes -= S.undoStack.pop().length; /* sheet and chart are one undo step */
    S.renderAll(); S.scheduleSave && S.scheduleSave();
    const msg = info.rows.toLocaleString() + ' rows from ' + source + (info.clipped ? ' (cut to fit; the file is larger)' : '');
    S.showAmiyoToast ? S.showAmiyoToast('Imported ' + msg, 'success') : 0;
    return info.rows;
  }
  async function importFile(file, s){ return addTable(file.name.replace(/\.\w+$/, ''), AmiyoApp.parseDelimited(await (await get(file.url, s)).text()), 'Zenodo', false); }

  /* ---------- ranking ---------- */
  function score(text, words){
    const t = String(text).toLowerCase(); let n = 0;
    for(const w of words){
      const i = t.indexOf(w);
      if(i < 0) return 0;
      const whole = !/[a-z0-9]/.test(t[i + w.length] || ' ');
      n += (i === 0 ? 12 : /[^a-z0-9]/.test(t[i - 1]) ? 8 : 3) + (whole ? 4 : 0);
    }
    return n + 6 / (1 + t.length / 20);
  }
  /* typo tolerance: letters in order, used only when nothing matches properly */
  function fuzzy(text, q){ const t = text.toLowerCase(); let i = 0, gaps = 0, last = -1; for(const c of q){ if(c === ' ') continue; const j = t.indexOf(c, i); if(j < 0) return 0; if(last >= 0) gaps += j - last - 1; last = j; i = j + 1; } return gaps > q.length * 2 ? 0 : 1 / (1 + gaps); }
  const recents = () => { try{ return JSON.parse(localStorage.getItem('so_hub_recent') || '[]'); }catch(_){ return []; } };
  const EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu;
  const ACTIONS = [
    ['File', 'Open a file (CSV, Excel, JSON)', 'import load', () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.csv,.tsv,.txt,.xlsx,.xls,.xlsm,.ods,.json'; i.multiple = true; i.onchange = () => S.importFiles(i.files); i.click(); }],
    ['File', 'New workbook', 'blank clear start', () => SONewWorkbook()],
    ['Sheet', 'Add a sheet', 'new tab', () => S.addSheet()],
    ['View', 'Go to the last used row', 'end bottom jump', () => { const u = S.lastUsed(); goCell(S.workbook.active, S.Engine.cellId(Math.max(0, u.c == null ? 0 : u.c), Math.max(0, u.r == null ? S.numRows - 1 : u.r))); }]
  ].map(([menu, text, kw, run]) => ({menu, text, kw, run}));
  /* every labelled button in the ribbon and menus, read when the hub opens so it never goes stale */
  let cmdList = null;
  function allCommands(){
    if(cmdList) return cmdList;
    const out = ACTIONS.slice();
    (window.AMIYO_COMMANDS || []).forEach(c => out.push({menu: plain(c.category).replace(EMOJI, ''), text: c.title.replace(EMOJI, ''), kw: c.desc || '', run: c.action}));
    document.querySelectorAll('#excelRibbonBar .ribbon-shelf button, #datasetViewsBar button').forEach(b => {
      const label = (b.textContent.replace(EMOJI, '').trim().length > 3 ? b.textContent : (b.title || b.getAttribute('aria-label') || '')).replace(EMOJI, '').replace(/\s+/g, ' ').trim();
      if(label.length < 3 || /^Go to/.test(label)) return;
      const shelf = b.closest('.ribbon-shelf'), grp = b.closest('.ribbon-group'), gl = grp && grp.querySelector('.ribbon-group-label');
      out.push({menu: [shelf ? shelf.id.replace('shelf', '') : 'Views', gl && gl.textContent.trim()].filter(Boolean).join(' › '), text: label, kw: b.title || '', run: () => b.click()});
    });
    return cmdList = out;
  }
  function fnHits(q){
    const u = q.trim().toUpperCase().replace(/^=/, '').replace(/\(.*$/, ''); if(!/^[A-Z][A-Z0-9.]*$/.test(u)) return [];
    return Object.keys(S.Engine.FUNCTIONS).filter(f => f.startsWith(u)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).slice(0, 5).map(f => ({kind: 'fn', fn: f, title: f + '()', side: 'Insert function'}));
  }
  function goCell(sheet, id){ if(sheet !== S.workbook.active) S.switchSheet(sheet); S.selectRangeOrCell(id); }
  /* walk every sheet in short slices, so typing stays smooth in a workbook with a million cells */
  function* cellHits(q){
    const n = q.toLowerCase(), names = [S.workbook.active, ...S.workbook.order.filter(x => x !== S.workbook.active)];
    for(const nm of names){
      const sh = S.workbook.sheets[nm]; if(!sh) continue;
      if(nm.toLowerCase().includes(n)) yield {kind: 'hit', sheet: nm, id: 'A1', title: nm, side: 'Sheet'};
      const cells = sh.cells;
      for(const id in cells){
        const raw = cells[id].raw;
        let text = raw == null ? '' : String(raw), ok = text !== '' && text.toLowerCase().includes(n);
        if(!ok && text[0] === '=' && nm === S.workbook.active){ const v = AmiyoApp.text(id); if(v != null && String(v).toLowerCase().includes(n)){ ok = true; text = String(v) + '   ' + text; } }
        yield ok ? {kind: 'hit', sheet: nm, id, title: text.slice(0, 140), side: nm + ' ' + id} : null;
      }
    }
  }
  function commands(q){
    const list = allCommands(), words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if(!words.length){ const r = recents(); const hit = r.map(k => list.find(c => c.menu + '|' + c.text === k)).filter(Boolean); return hit.concat(list.filter(c => !hit.includes(c)).slice(0, 14 - Math.min(8, hit.length))); }
    let out = list.map(c => ({c, n: score(c.text, words) || (score(c.text + ' ' + c.menu + ' ' + (c.kw || ''), words) ? 1 : 0)})).filter(x => x.n);
    if(!out.length) out = list.map(c => ({c, n: fuzzy(c.text, q.toLowerCase())})).filter(x => x.n > 0.12);
    const seen = new Set();
    return out.sort((a, b) => b.n - a.n).map(x => x.c).filter(c => { const k = c.text.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; });
  }
  function runCommand(c){
    const k = c.menu + '|' + c.text;
    try{ localStorage.setItem('so_hub_recent', JSON.stringify([k, ...recents().filter(x => x !== k)].slice(0, 8))); }catch(_){}
    close(); c.run();
  }

  /* ---------- view ---------- */
  const TABS = [['all', 'Everything here'], ['papers', 'Papers'], ['data', 'Datasets'], ['reference', 'Reference'], ['help', 'How-to'], ['web', 'Web']];
  const PH = {all: 'Search commands, functions, cells, or type a sum…', papers: 'Search 5 paper indexes…', data: 'Search 9 data sources, e.g. co2, population, USD INR, Delhi weather…', reference: 'Search encyclopedia, books, dictionary, compounds…', help: 'Search answers, e.g. xlookup multiple criteria…', web: 'Search the web with…'};
  let ov, inp, list, foot, tab = 'all', items = [], sel = 0, ctl = null, timer = 0;
  function build(){
    ov = document.createElement('div'); ov.id = 'soHub'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Search');
    ov.innerHTML = '<div class="hub-box"><div class="hub-top"><svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg><input id="soHubIn" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="soHubList" aria-label="Search"><kbd>esc</kbd></div>' +
      '<div class="hub-tabs" role="tablist">' + TABS.map(t => '<button type="button" role="tab" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
      '<label class="hub-geo" id="soHubGeo">Countries for import <input id="soHubCountries" type="text" value="IND, USA, CHN, WLD" spellcheck="false" aria-label="Country codes for dataset import"><span>3-letter codes; WLD = world</span></label>' +
      '<div id="soHubList" role="listbox"></div><div class="hub-foot" id="soHubFoot" aria-live="polite"></div></div>';
    document.body.appendChild(ov);
    inp = $('soHubIn'); list = $('soHubList'); foot = $('soHubFoot');
    ov.addEventListener('mousedown', e => { if(e.target === ov) close(); });
    ov.querySelector('.hub-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if(b){ setTab(b.dataset.t); inp.focus(); } });
    inp.addEventListener('input', () => refresh(false));
    ov.addEventListener('keydown', e => {
      e.stopPropagation();
      if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); close(); return; }
      if(e.target !== inp){ if(e.target.id === 'soHubCountries' && e.key === 'Enter') inp.focus(); return; }
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(items.length) pick((sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length); }
      else if(e.key === 'Tab'){ e.preventDefault(); const i = TABS.findIndex(t => t[0] === tab); setTab(TABS[(i + (e.shiftKey ? TABS.length - 1 : 1)) % TABS.length][0]); }
      else if(e.key === 'Enter'){ e.preventDefault(); if(items[sel]) act(items[sel]); }
    });
    list.addEventListener('mousemove', e => { const r = e.target.closest('.hub-it'); if(r && +r.dataset.i !== sel) pick(+r.dataset.i, true); });
    list.addEventListener('click', e => {
      const r = e.target.closest('.hub-it'); if(!r) return;
      const it = items[+r.dataset.i], b = e.target.closest('button[data-a]');
      act(it, b ? b.dataset.a : '');
    });
  }
  function pick(i, quiet){
    sel = i; list.querySelectorAll('.hub-it').forEach(el => { const on = +el.dataset.i === i; el.classList.toggle('on', on); el.setAttribute('aria-selected', on); if(on && !quiet) el.scrollIntoView({block: 'nearest'}); });
  }
  function setTab(t){
    tab = t; ov.querySelectorAll('.hub-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
    inp.placeholder = PH[t]; $('soHubGeo').style.display = t === 'data' ? '' : 'none'; refresh(true);
  }
  const countries = () => $('soHubCountries').value.toUpperCase().split(/[\s,;]+/).filter(c => /^[A-Z]{3}$/.test(c));
  const cite = p => { const a = p.authors.length > 3 ? p.authors[0] + ' et al.' : p.authors.join(', '); return [a, p.year ? '(' + p.year + ').' : '', p.title.replace(/\.$/, '') + '.', p.venue ? p.venue + '.' : '', p.doi ? doiUrl(p.doi) : p.url].filter(Boolean).join(' '); };
  const bib = p => { const k = ((p.authors[0] || 'ref').split(' ').pop() + (p.year || '')).replace(/[^\w]/g, ''); return '@article{' + k + ',\n  title = {' + p.title + '},\n  author = {' + p.authors.join(' and ') + '},\n' + (p.venue ? '  journal = {' + p.venue + '},\n' : '') + (p.year ? '  year = {' + p.year + '},\n' : '') + (p.doi ? '  doi = {' + p.doi + '},\n' : '') + '  url = {' + p.url + '}\n}'; };
  async function copy(text, what){ try{ await navigator.clipboard.writeText(text); foot.textContent = what + ' copied.'; }catch(_){ foot.textContent = 'Clipboard access was blocked.'; } }
  const openUrl = u => { if(/^https:\/\//.test(u)) window.open(u, '_blank', 'noopener'); };
  async function act(it, a){
    if(it.kind === 'cmd') return runCommand(it.cmd);
    if(it.kind === 'hit'){ close(); return goCell(it.sheet, it.id); }
    if(it.kind === 'fn'){ close(); const f = $('formulaInput'); f.focus(); f.value = '=' + it.fn + '('; f.dispatchEvent(new Event('input', {bubbles: true})); f.setSelectionRange(f.value.length, f.value.length); return; }
    if(it.kind === 'calc') return copy(String(it.value), 'Result');
    if(a === 'cite') return copy(cite(it), 'Citation');
    if(a === 'bib') return copy(bib(it), 'BibTeX');
    if(a === 'copy') return copy(it.copy, 'Value');
    if((it.load || it.file) && a !== 'open'){
      foot.textContent = 'Importing “' + it.title + '”…';
      try{ await (it.load ? it.load(countries(), null) : importFile(it.file, null)); close(); }
      catch(e){ foot.textContent = 'Import failed: ' + e.message; }
      return;
    }
    openUrl(it.url);
  }
  function row(it, i){
    const btn = (a, t) => '<button type="button" tabindex="-1" data-a="' + a + '">' + t + '</button>';
    let main = esc(it.title), sub = esc(it.sub || ''), side = '';
    if(it.kind === 'paper'){
      const au = it.authors.length > 3 ? it.authors.slice(0, 3).join(', ') + ' et al.' : it.authors.join(', ');
      sub = esc([au, it.venue, it.year].filter(Boolean).join(' · ')) + (it.cites ? ' · ' + it.cites.toLocaleString() + ' citations' : '') + (it.oa ? ' <i>open access</i>' : '');
      side = btn('cite', 'Cite') + btn('bib', 'BibTeX');
    }else if(it.load || it.file) side = btn('load', 'Import') + btn('open', 'Open page');
    else if(it.copy) side = btn('copy', it.copyLabel);
    else if(it.side) side = '<small>' + esc(it.side) + '</small>';
    return '<div class="hub-it' + (i === sel ? ' on' : '') + '" role="option" aria-selected="' + (i === sel) + '" data-i="' + i + '"><div class="t"><b>' + main + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div><div class="s">' + side + '</div></div>';
  }
  function draw(groups){
    items = []; let h = '';
    groups.forEach(g => {
      if(!g.items.length && !g.note) return;
      h += '<div class="hub-grp">' + esc(g.name) + (g.note ? ' <em>' + esc(g.note) + '</em>' : '') + '</div>';
      g.items.forEach(it => { h += row(it, items.length); items.push(it); });
    });
    if(sel >= items.length) sel = 0;
    const top = list.scrollTop; list.innerHTML = h || '<div class="hub-empty">' + esc(emptyText()) + '</div>'; list.scrollTop = top;
  }
  const emptyText = () => { const q = inp.value.trim(); return q.length < 2 && tab !== 'all' ? 'Type at least two letters.' : 'Nothing matches “' + q + '”.' + (tab === 'all' ? ' Try the Papers, Datasets or Web tab.' : ''); };
  function calc(q){
    if(!/\d/.test(q) || !/[-+*/^(%]/.test(q) || !/^=?[\d\s.+\-*/^()a-z,%:]+$/i.test(q) || /^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(q)) return null;
    try{ const v = S.Engine.evaluateFormula(q.replace(/^=?/, '='), S.workbook.active, 'ZZ99', S.getValue); return typeof v === 'number' && isFinite(v) ? +v.toPrecision(12) : null; }catch(_){ return null; }
  }
  function refresh(now){
    if(ctl){ ctl.abort(); ctl = null; } clearTimeout(timer);
    const q = inp.value.trim(); sel = 0; list.scrollTop = 0; foot.textContent = '';
    if(tab === 'all'){
      const v = calc(q), g = [{name: 'Calculator', items: v === null ? [] : [{kind: 'calc', value: v, title: q + ' = ' + v, side: 'Enter to copy'}]}, {name: 'Functions', items: q ? fnHits(q) : []},
        {name: q ? 'Commands' : 'Recent and suggested', items: commands(q).slice(0, q ? 10 : 14).map(c => ({kind: 'cmd', cmd: c, title: c.text, side: c.menu}))}];
      draw(g); foot.textContent = '↑↓ move · Enter open · Tab next source · everything here stays on this computer';
      if(q.length > 1){
        const it = cellHits(q), hits = {name: 'This workbook', items: [], note: ''}; g.push(hits); ctl = new AbortController(); const my = ctl;
        const step = () => {
          if(my.signal.aborted) return;
          const t0 = performance.now(), had = hits.items.length; let r;
          do{ for(let k = 0; k < 400; k++){ r = it.next(); if(r.done) break; if(r.value && hits.items.push(r.value) >= 40) break; } }while(!r.done && hits.items.length < 40 && performance.now() - t0 < 7);
          const end = r.done || hits.items.length >= 40; hits.note = end ? (hits.items.length >= 40 ? 'first 40 matches' : '') : 'searching…';
          if(end || hits.items.length !== had) draw(g);
          if(!end) setTimeout(step, 0);
        };
        timer = setTimeout(step, 60);
      }
      return;
    }
    if(tab === 'web'){ draw([{name: 'Open in your browser', items: q ? WEB.map(w => ({kind: 'link', title: w[0], sub: 'Search for “' + q + '”', url: w[1] + enc(q)})) : []}]); if(!q) list.innerHTML = '<div class="hub-empty">Type a query, then choose a search engine.</div>'; return; }
    const engines = ENGINES[tab];
    if(q.length < 2) return draw([]);
    ctl = new AbortController(); const my = ctl, state = engines.map(e => ({name: e.name, items: [], note: 'searching…'}));
    draw(state); foot.textContent = 'Sent only when you use this tab. Your query is sent to: ' + engines.map(e => e.name).join(', ');
    timer = setTimeout(() => engines.forEach((e, i) => {
      e.run(q, my.signal).then(r => { state[i] = {name: e.name, items: r, note: r.length ? '' : 'no results'}; }, x => { state[i] = {name: e.name, items: [], note: x.message}; })
        .then(() => { if(my === ctl && !my.signal.aborted) draw(state); });
    }), now ? 0 : 450);
  }
  let back = null;
  function open(t, q){
    if(!ov) build();
    cmdList = null;
    if(!ov.classList.contains('show')) back = document.activeElement;
    ov.classList.add('show'); if(q != null) inp.value = q; setTab(t || 'all'); inp.focus(); inp.select();
  }
  function close(){ if(!isOpen()) return; ov.classList.remove('show'); if(ctl){ ctl.abort(); ctl = null; } clearTimeout(timer); if(back && back.isConnected && back !== document.body) try{ back.focus({preventScroll: true}); }catch(_){} }
  const isOpen = () => !!ov && ov.classList.contains('show');
  window.addEventListener('keydown', e => { if((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && !isOpen()){ e.preventDefault(); e.stopImmediatePropagation(); open('all'); } }, true);
  window.SOSearchHub = {open, close, isOpen, commands, engines: ENGINES, web: WEB, addTable, calc};
})();
