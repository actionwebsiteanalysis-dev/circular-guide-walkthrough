/* Circular guide navigator. Plain JavaScript, no build step, no network calls.
 * Routes (hash based, so it works on any static host and the Back button behaves):
 *   #/start      guided route: archetype -> product/packaging -> goals -> result
 *   #/framework  the 3 x 4 matrix of strategy pages
 *   #/examples   filterable list of every example in the guide
 *   #/map        the guide's structure, glossary and appendix
 */
(() => {
  "use strict";

  const G = window.GUIDE;
  const C = window.CIRCULAR_CONFIG || {};
  const view = document.getElementById("view");
  const pdfBase = String(C.pdfUrl || "").trim();

  const LEVELS = { easy: ["Easy", 1], medium: ["Medium", 2], hard: ["Hard", 3] };
  const AMBITION = {
    quick:    { label: "Quick wins",  hint: "Only easy changes",                  max: 1 },
    balanced: { label: "Balanced",    hint: "Easy and medium changes",            max: 2 },
    bold:     { label: "Ambitious",   hint: "Everything, including hard changes", max: 3 }
  };
  const KINDS = { product: "Product", packaging: "Packaging", both: "Product and packaging" };
  const A = Object.fromEntries(G.archetypes.map((a) => [a.id, a]));
  const S = Object.fromEntries(G.strategies.map((s) => [s.id, s]));
  const EXAMPLES = G.examples.map(([arch, strategy, kind, level, page, title]) => ({ arch, strategy, kind, level, page, title }));

  /* ---------- helpers ---------- */
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function pageHref(n) { return pdfBase ? `${pdfBase}#page=${n}` : ""; }

  /* A link into the PDF at a given page; plain text if no PDF is configured. */
  function pg(n, label, cls = "") {
    const text = label || `Page ${n}`;
    const h = pageHref(n);
    if (!h) return `<span class="page-link is-plain ${cls}">${esc(text)}</span>`;
    return `<a class="page-link ${cls}" href="${esc(h)}" target="_blank" rel="noopener">${esc(text)}<span class="sr-only"> (opens the guide at page ${n} in a new tab)</span><span aria-hidden="true" class="ext"> ↗</span></a>`;
  }

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, query = ""] = raw.split("?");
    return { path: path || "start", p: Object.fromEntries(new URLSearchParams(query)) };
  }
  function hashFor(path, params = {}) {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return `#/${path}${q ? `?${q}` : ""}`;
  }

  function levelBadge(level) {
    if (!level) return `<span class="badge badge-none">Idea</span>`;
    return `<span class="badge badge-${level}">${LEVELS[level][0]}</span>`;
  }

  function strategyDots() {
    return `<div class="strategies" aria-label="The four circularity strategies">${G.strategies.map((s) =>
      `<span><span class="dot s-${s.id}" aria-hidden="true"></span>${esc(s.name)}</span>`).join("")}</div>`;
  }

  function pageFor(kind, arch, strat) { return G.pages[kind][arch][strat]; }

  function exampleRow(ex, withContext) {
    const ctx = withContext
      ? `<span class="ex-context">${esc(A[ex.arch].name)} · ${esc(S[ex.strategy].name)} · ${ex.kind === "product" ? "Product" : "Packaging"}</span>`
      : "";
    return `<li class="example">
      <div class="ex-main"><span class="ex-title">${esc(ex.title)}</span>${ctx}</div>
      <div class="ex-side">${levelBadge(ex.level)}${pg(ex.page, `p. ${ex.page}`, "compact")}</div>
    </li>`;
  }

  /* ---------- views ---------- */
  function renderStart(p) {
    const a = A[p.a] ? p.a : "";
    const k = KINDS[p.k] ? p.k : "";
    const goals = parseGoals(p.g);
    const level = AMBITION[p.l] ? p.l : "balanced";

    if (!a) return stepArchetype();
    if (!k) return stepKind(a);
    if (!goals.length) return stepGoals(a, k, level);
    return renderResult(a, k, goals, level);
  }

  function parseGoals(g) {
    if (!g) return [];
    if (g === "all") return ["all"];
    return g.split(",").filter((x) => S[x]);
  }

  function progress(step) {
    const names = ["Product type", "Scope", "Where to act", "Your route"];
    return `<ol class="progress" aria-label="Progress">${names.map((n, i) =>
      `<li class="${i < step ? "done" : ""} ${i === step ? "current" : ""}" ${i === step ? 'aria-current="step"' : ""}><span>${i + 1}</span>${n}</li>`).join("")}</ol>`;
  }

  function stepArchetype() {
    view.innerHTML = `
      ${progress(0)}
      <h1 tabindex="-1">How is your product <em>used?</em></h1>
      <p class="lead">The guide starts here. The answer decides which strategies matter most, and which pages to read.</p>
      ${strategyDots()}
      <div class="choice-grid">
        ${G.archetypes.map((a) => `
          <a class="choice" href="${hashFor("start", { a: a.id })}">
            <span class="choice-title">${esc(a.name)}</span>
            <span class="choice-question">${esc(a.question)}</span>
            <span class="choice-examples">${esc(a.examples.slice(0, 4).join(" · "))}</span>
          </a>`).join("")}
      </div>
      <p class="aside">Not sure? A watch is multiple-use, a waste bag is single-use, and a candle is used up as it works. ${pg(6, "See the guide’s overview, page 6")}</p>`;
  }

  function stepKind(a) {
    view.innerHTML = `
      ${progress(1)}
      <p class="crumbs"><a href="${hashFor("start")}">← Change product type</a> <span class="chip">${esc(A[a].name)}</span></p>
      <h1 tabindex="-1">What are you <em>improving?</em></h1>
      <p class="lead">The guide treats the product and its packaging separately, with different ideas for each.</p>
      <div class="choice-grid">
        ${Object.entries(KINDS).map(([id, label]) => `
          <a class="choice" href="${hashFor("start", { a, k: id })}">
            <span class="choice-title">${esc(label)}</span>
            <span class="choice-question">${id === "product" ? "Materials, parts, design and use of the item itself" : id === "packaging" ? "The pack, label, sleeve, tray or box around it" : "Look at both together"}</span>
          </a>`).join("")}
      </div>`;
  }

  function stepGoals(a, k, level) {
    view.innerHTML = `
      ${progress(2)}
      <p class="crumbs"><a href="${hashFor("start", { a })}">← Back</a>
        <span class="chip">${esc(A[a].name)}</span><span class="chip">${esc(KINDS[k])}</span></p>
      <h1 tabindex="-1">Where could you realistically <em>make a change?</em></h1>
      <p class="lead">Tick anything that might be possible in your supply chain, materials or production process. Choose as many as you like.</p>
      <form id="goal-form" class="goal-form">
        <fieldset>
          <legend class="sr-only">Possible changes</legend>
          ${G.strategies.map((s) => `
            <label class="check">
              <input type="checkbox" name="g" value="${s.id}">
              <span><strong><span class="dot s-${s.id}" aria-hidden="true"></span>${esc(s.name)}</strong><span class="check-hint">${esc(s.ask)}</span></span>
            </label>`).join("")}
          <label class="check">
            <input type="checkbox" name="g" value="all">
            <span><strong>I’m not sure yet</strong><span class="check-hint">Show all four strategies, easiest first.</span></span>
          </label>
        </fieldset>
        <fieldset class="ambition">
          <legend>How ambitious do you want to be?</legend>
          ${Object.entries(AMBITION).map(([id, o]) => `
            <label class="radio">
              <input type="radio" name="l" value="${id}" ${id === level ? "checked" : ""}>
              <span><strong>${o.label}</strong><span class="check-hint">${o.hint}</span></span>
            </label>`).join("")}
        </fieldset>
        <p id="goal-error" class="form-error" role="alert" hidden>Choose at least one option to continue.</p>
        <button class="button" type="submit">Show my route</button>
      </form>`;

    document.getElementById("goal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      let g = f.getAll("g");
      if (!g.length) { document.getElementById("goal-error").hidden = false; return; }
      if (g.includes("all")) g = ["all"];
      location.hash = hashFor("start", { a, k, g: g.join(","), l: f.get("l") || "balanced" });
    });
  }

  function renderResult(a, k, goals, level) {
    const all = goals[0] === "all";
    const max = AMBITION[level].max;
    const kinds = k === "both" ? ["product", "packaging"] : [k];
    const ids = G.strategies.map((s) => s.id);

    const pick = (strat) => EXAMPLES.filter((e) =>
      e.arch === a && e.strategy === strat && kinds.includes(e.kind) && (e.level === null || LEVELS[e.level][1] <= max));
    const easyCount = (strat) => pick(strat).filter((e) => e.level === "easy").length;

    const chosen = all ? ids.slice().sort((x, y) => easyCount(y) - easyCount(x)) : ids.filter((s) => goals.includes(s));
    const others = all ? [] : ids.filter((s) => !goals.includes(s));

    const summaryChips = `
      <a class="chip chip-link" href="${hashFor("start")}">${esc(A[a].name)}</a>
      <a class="chip chip-link" href="${hashFor("start", { a })}">${esc(KINDS[k])}</a>
      <a class="chip chip-link" href="${hashFor("start", { a, k, l: level })}">${all ? "All strategies" : chosen.map((s) => esc(S[s].name)).join(", ")}</a>
      <a class="chip chip-link" href="${hashFor("start", { a, k, l: level })}">${AMBITION[level].label}</a>`;

    view.innerHTML = `
      ${progress(3)}
      <h1 tabindex="-1">Your route <em>through the guide</em></h1>
      <p class="chips" aria-label="Your answers (select one to change it)">${summaryChips}</p>
      <p class="lead">${esc(A[a].name)} products: ${esc(A[a].blurb.toLowerCase())} The guide suggests comparing how <em>applicable</em>, <em>impactful</em> and <em>achievable</em> each strategy is for you, then focusing on the best one or two. Start with the pages below. ${pg(7, "How the guide recommends choosing, page 7")}</p>
      <div class="result-actions">
        ${pg(A[a].table, `Open the ${A[a].name.toLowerCase()} strategy table (p. ${A[a].table})`, "button button-secondary")}
        <button class="button button-ghost" type="button" id="copy-link">Copy link to this route</button>
        <a class="button button-ghost" href="${hashFor("start")}">Start over</a>
        <span id="copy-status" class="sr-only" role="status"></span>
      </div>
      <div class="strategy-list">${chosen.map((s) => strategyCard(a, k, kinds, s, pick(s), true)).join("")}</div>
      ${others.length ? `<details class="more"><summary>Other strategies for ${esc(A[a].name.toLowerCase())} products (${others.length})</summary>
        <div class="strategy-list">${others.map((s) => strategyCard(a, k, kinds, s, pick(s), false)).join("")}</div></details>` : ""}
      <section class="notes" aria-labelledby="notes-h">
        <h2 id="notes-h">Before you decide</h2>
        <ul>
          <li>Check any change against function, safety, regulation, affordability and overall environmental impact, so that fixing one thing does not create a bigger problem elsewhere. ${pg(5, "Page 5")}</li>
          <li>Unsure about a term such as bio-based, biodegradable or compostable? ${pg(36, "Glossary table, page 36")}</li>
          <li>Want to see how another supplier did it? ${pg(8, "Worked example, page 8")}</li>
        </ul>
      </section>`;

    document.getElementById("copy-link").addEventListener("click", async () => {
      const status = document.getElementById("copy-status");
      try {
        await navigator.clipboard.writeText(location.href);
        status.textContent = "Link copied.";
        document.getElementById("copy-link").textContent = "Link copied";
      } catch (_) {
        status.textContent = "Copy failed. Copy the address from the browser bar instead.";
        document.getElementById("copy-link").textContent = "Copy from the address bar";
      }
    });
  }

  function strategyCard(a, k, kinds, strat, examples, emphasised) {
    const s = S[strat];
    const principles = G.principles[`${a}.${strat}`];
    const noUse = a === "dissipating" && strat === "use";
    const links = noUse
      ? pg(A[a].table, `Strategy table, page ${A[a].table}`, "button button-secondary")
      : kinds.map((kind) => pg(pageFor(kind, a, strat),
          `${kind === "product" ? "Product" : "Packaging"} page ${pageFor(kind, a, strat)}`, "button button-secondary")).join("");

    let watch = "";
    if (strat === "renewable") {
      watch = `<p class="watch"><strong>Watch out:</strong> bio-based does not automatically mean biodegradable or recyclable. Biodegradable and compostable plastics can disrupt recycling streams, so the guide favours recyclable bio-based options unless local infrastructure and clear disposal instructions exist. ${pg(36, "See page 36")}</p>`;
    }
    if (strat === "use" && a === "multiple") {
      watch = `<p class="watch"><strong>Going deeper:</strong> the appendix covers repairability, disassembly, spare parts, documentation, snap fits, refurbishing and reuse. ${pg(38, "Extended durability guidance, page 38")}</p>`;
    }

    const shown = examples.slice().sort((x, y) => (x.level ? LEVELS[x.level][1] : 9) - (y.level ? LEVELS[y.level][1] : 9));
    const visible = shown.slice(0, 6);
    const rest = shown.length - visible.length;

    return `<article class="strategy ${emphasised ? "is-primary" : ""}">
      <header>
        <h2 class="pill s-${strat}">${esc(s.name)}</h2>
        <span class="pill pill-pale">${esc(A[a].name)} products</span>
        ${emphasised ? '<span class="badge badge-pick">Matches your answer</span>' : ""}
      </header>
      <p class="strategy-idea">${esc(s.idea)}</p>
      ${noUse ? `<p class="watch">Dissipating products have no separate Use chapter. The strategy table points to the Design chapter for easier dosing that prevents overuse (page 31).</p>` : ""}
      ${principles ? `<h3>What the guide asks you to consider</h3><ul class="principles">${principles.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${visible.length ? `<h3>Examples at your chosen level</h3><ul class="examples">${visible.map((e) => exampleRow(e, k === "both")).join("")}</ul>` : ""}
      ${rest > 0 ? `<p class="more-link"><a href="${hashFor("examples", { a, s: strat, k: k === "both" ? "" : k })}">See all ${shown.length} examples</a></p>` : ""}
      ${watch}
      <div class="strategy-links">${links}</div>
    </article>`;
  }

  function renderFramework() {
    const head = G.strategies.map((s) => `<th scope="col" class="s-${s.id}">${esc(s.name)}</th>`).join("");
    const rows = G.archetypes.map((a) => `
      <tr>
        <th scope="row">${esc(a.name)}<span class="row-sub">${esc(a.question)}</span>${pg(a.table, `Table, p. ${a.table}`, "compact")}</th>
        ${G.strategies.map((s) => {
          if (a.id === "dissipating" && s.id === "use") {
            return `<td data-label="${esc(s.name)}"><span class="cell-note">No separate chapter. See the table, and Design for dosing.</span>${pg(a.table, `Table, p. ${a.table}`, "compact")}</td>`;
          }
          return `<td data-label="${esc(s.name)}">
            <span class="cell-line">${pg(pageFor("product", a.id, s.id), `Product p. ${pageFor("product", a.id, s.id)}`, "compact")}</span>
            <span class="cell-line">${pg(pageFor("packaging", a.id, s.id), `Packaging p. ${pageFor("packaging", a.id, s.id)}`, "compact")}</span>
          </td>`;
        }).join("")}
      </tr>`).join("");

    view.innerHTML = `
      <h1 tabindex="-1">The framework <em>at a glance</em></h1>
      <p class="lead">Three kinds of product, four strategies. Each cell opens the matching page in the guide, for the product itself or for its packaging.</p>
      <div class="table-wrap"><table class="matrix">
        <thead><tr><th scope="col"><span class="sr-only">Product type</span></th>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="strategy-key">
        ${G.strategies.map((s) => `<div><h2><span class="dot s-${s.id}" aria-hidden="true"></span>${esc(s.name)}</h2><p>${esc(s.idea)}</p></div>`).join("")}
      </div>
      <p class="aside">New here? <a href="${hashFor("start")}">Let the guided route pick the right cell for you.</a></p>`;
  }

  function renderExamples(p) {
    view.innerHTML = `
      <h1 tabindex="-1">Every example <em>in the guide</em></h1>
      <p class="lead">Filter by product type, strategy and difficulty, then jump straight to the page. Difficulty is the guide’s own estimate for today’s market; packaging ideas are not rated.</p>
      <form class="filters" id="filters" role="search" aria-label="Filter examples">
        ${select("a", "Product type", [["", "Any"], ...G.archetypes.map((x) => [x.id, x.name])], p.a)}
        ${select("s", "Strategy", [["", "Any"], ...G.strategies.map((x) => [x.id, x.name])], p.s)}
        ${select("k", "Product or packaging", [["", "Either"], ["product", "Product"], ["packaging", "Packaging"]], p.k)}
        ${select("l", "Difficulty", [["", "Any"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], p.l)}
        <label class="field field-search"><span>Search</span><input type="search" id="q" placeholder="e.g. refill, mono-material, battery" autocomplete="off"></label>
      </form>
      <p id="count" class="count" role="status" aria-live="polite"></p>
      <ul class="examples examples-wide" id="ex-list"></ul>`;

    const form = document.getElementById("filters");
    const list = document.getElementById("ex-list");
    const count = document.getElementById("count");

    function update() {
      const f = Object.fromEntries(new FormData(form));
      const q = String(f.q || "").trim().toLowerCase();
      const hits = EXAMPLES.filter((e) =>
        (!f.a || e.arch === f.a) && (!f.s || e.strategy === f.s) && (!f.k || e.kind === f.k) &&
        (!f.l || e.level === f.l) && (!q || e.title.toLowerCase().includes(q)));
      hits.sort((x, y) => G.archetypes.findIndex((t) => t.id === x.arch) - G.archetypes.findIndex((t) => t.id === y.arch) ||
        G.strategies.findIndex((t) => t.id === x.strategy) - G.strategies.findIndex((t) => t.id === y.strategy) || x.page - y.page);
      list.innerHTML = hits.map((e) => exampleRow(e, true)).join("");
      count.textContent = hits.length ? `${hits.length} example${hits.length === 1 ? "" : "s"}` : "No examples match. Try removing a filter.";
    }
    form.addEventListener("input", update);
    form.addEventListener("submit", (e) => e.preventDefault());
    update();
  }

  function select(name, label, options, current) {
    return `<label class="field"><span>${esc(label)}</span><select name="${name}">${options.map(([v, t]) =>
      `<option value="${esc(v)}" ${v === (current || "") ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
  }

  function renderMap() {
    view.innerHTML = `
      <h1 tabindex="-1">Map <em>of the guide</em></h1>
      <p class="lead">The whole guide, in order. Every line opens the page it describes.</p>
      ${G.map.map((grp) => `
        <section class="map-group">
          <h2>${esc(grp.group)}</h2>
          <ul class="map-list">${grp.items.map(([title, page, note]) => `
            <li><div><span class="map-title">${esc(title)}</span>${note ? `<span class="map-note">${esc(note)}</span>` : ""}</div>${pg(page, `p. ${page}`, "compact")}</li>`).join("")}
          </ul>
        </section>`).join("")}
      <section class="map-group">
        <h2>Glossary terms</h2>
        <p class="chips">${G.glossary.map(([t, n]) => pg(n, t, "chip-page")).join("")}</p>
      </section>
      <section class="map-group">
        <h2>Appendix topics</h2>
        <ul class="map-list">${G.appendix.map(([t, n]) => `<li><div><span class="map-title">${esc(t)}</span></div>${pg(n, `p. ${n}`, "compact")}</li>`).join("")}</ul>
      </section>`;
  }

  /* ---------- router ---------- */
  const routes = {
    start:     { render: renderStart,     title: "Find your route" },
    framework: { render: renderFramework, title: "Framework" },
    examples:  { render: renderExamples,  title: "Examples" },
    map:       { render: renderMap,       title: "Guide map" }
  };

  function render() {
    const { path, p } = parseHash();
    const key = routes[path] ? path : "start";
    routes[key].render(p);
    document.title = `${routes[key].title} · Action Circular Guide`;
    document.querySelectorAll("[data-route]").forEach((el) => {
      if (el.dataset.route === key) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
    });
    const h1 = view.querySelector("h1");
    window.scrollTo(0, 0);
    if (h1) h1.focus({ preventScroll: true });
  }

  /* footer links */
  const guideLink = document.getElementById("guide-link");
  if (guideLink) {
    if (pdfBase) { guideLink.href = pageHref(1); } else { guideLink.removeAttribute("href"); guideLink.classList.add("is-plain"); }
  }
  const hubLink = document.getElementById("hub-link");
  if (hubLink) {
    if (C.hubUrl) { hubLink.href = C.hubUrl; hubLink.hidden = false; }
  }

  window.addEventListener("hashchange", render);
  render();
})();
