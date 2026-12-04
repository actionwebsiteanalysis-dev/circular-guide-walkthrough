/* Circular guide navigator. Plain JavaScript, no build step, no network calls.
 * Routes (hash based, so it works on any static host and the Back button behaves):
 *   #/start      guided route: archetype -> product/packaging -> standard questions -> result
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
  let savedRoute = ""; // In-memory only: return from reference views without losing the completed route.
  const EXAMPLES = G.examples.map(([arch, strategy, kind, level, page, title]) => ({ arch, strategy, kind, level, page, title }));

  /* ---------- helpers ---------- */
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function pageHref(n) { return pdfBase && Number.isInteger(n) && n >= 1 && n <= G.pageCount ? `${pdfBase.split("#")[0]}#page=${n}` : ""; }

  /* A link into the PDF at a given page; plain text if no PDF is configured. */
  function pg(n, label, cls = "") {
    const text = label || `Page ${n}`;
    const h = pageHref(n);
    if (!h) return `<span class="page-link is-plain ${cls}">${esc(text)}</span>`;
    return `<a class="page-link ${cls}" href="${esc(h)}" target="_blank" rel="noopener">${esc(text)}<span class="sr-only"> (opens the guide at page ${n} in a new tab)</span><span aria-hidden="true" class="ext"> ↗</span></a>`;
  }

  function returnRoute(raw) {
    if (!raw || !raw.startsWith("#/start?")) return "";
    const p = Object.fromEntries(new URLSearchParams(raw.split("?")[1]));
    return A[p.a] && KINDS[p.k] && parseAnswers(p.q) && AMBITION[p.l]
      ? hashFor("start", { a: p.a, k: p.k, q: p.q, l: p.l }) : "";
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
    const q = parseAnswers(p.q);
    const level = AMBITION[p.l] ? p.l : "";

    if (!a) return stepArchetype();
    if (!k) return stepKind(a);
    if (!q || !level || p.edit) return stepQuestions(a, k, q, level || "balanced");
    return renderResult(a, k, q, level);
  }

  /* ---------- the standard question set ---------- */
  const QS = G.questions;
  const ANSWERS = [["y", "Yes", 2], ["p", "Partly", 1], ["n", "No", 0], ["u", "Not sure", 0]];
  const ANSWER_POINTS = Object.fromEntries(ANSWERS.map(([id, , pts]) => [id, pts]));
  const THING = { product: "the product", packaging: "the packaging", both: "the product or its packaging" };

  /* The hash keeps the answers as one letter per question (y, p, n or u), in question order. */
  function parseAnswers(raw) {
    return new RegExp(`^[ypnu]{${QS.length}}$`).test(raw || "") ? raw : "";
  }

  /* Text can differ per product type: a plain string, or { default, single, multiple, dissipating }. */
  function variant(v, a) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[a] || v.default || "";
  }
  const questionText = (qu, a, k) => variant(qu.text, a).replace("{thing}", THING[k]);

  /* The strategy a question counts towards. Dissipating products have no Use chapter: the guide
   * covers dosing and refills under Design (page 31), so those answers count there. */
  const effective = (qu, a) => (a === "dissipating" && qu.strategy === "use" ? "design" : qu.strategy);

  /* "Yes" scores 2, "Partly" 1. The score is shown as a share of the most a strategy could score,
   * so a strategy with four questions is not favoured over one with two. */
  function scoreStrategies(a, answers) {
    const out = Object.fromEntries(G.strategies.map((s) => [s.id, { score: 0, max: 0, share: 0, yes: [], partly: [] }]));
    QS.forEach((qu, i) => {
      const o = out[effective(qu, a)];
      const ans = answers[i];
      o.score += ANSWER_POINTS[ans];
      o.max += 2;
      const why = variant(qu.why, a);
      if (why && ans === "y") o.yes.push(why);
      if (why && ans === "p") o.partly.push(why);
    });
    for (const o of Object.values(out)) o.share = o.max ? o.score / o.max : 0;
    return out;
  }

  function progress(step) {
    const names = ["Product type", "Scope", "Questions", "Your route"];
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

  function answerPills(name, current) {
    return `<div class="answers" role="presentation">${ANSWERS.map(([id, label]) => `
      <label class="answer"><input type="radio" name="${name}" value="${id}" ${id === current ? "checked" : ""}><span>${label}</span></label>`).join("")}</div>`;
  }

  function stepQuestions(a, k, answers, level) {
    let group = "";
    const blocks = QS.map((qu, i) => {
      const groupName = (qu.groupAlt && qu.groupAlt[a]) || qu.group;
      const heading = groupName !== group
        ? `<h2 class="q-group"><span class="dot s-${effective(qu, a)}" aria-hidden="true"></span>${esc(groupName)}</h2>` : "";
      group = groupName;
      const hint = variant(qu.hint, a);
      return `${heading}
        <fieldset class="question">
          <legend><span class="q-num">${i + 1}</span>${esc(questionText(qu, a, k))}</legend>
          ${hint ? `<p class="q-hint">${esc(hint)}</p>` : ""}
          ${answerPills(`q${i}`, answers ? answers[i] : "")}
        </fieldset>`;
    }).join("");

    view.innerHTML = `
      ${progress(2)}
      <p class="crumbs"><a href="${hashFor("start", { a })}">← Back</a>
        <span class="chip">${esc(A[a].name)}</span><span class="chip">${esc(KINDS[k])}</span></p>
      <h1 tabindex="-1">A few questions about <em>${esc(THING[k])}</em></h1>
      <p class="lead">Answer as well as you can. “Not sure” is fine, and nothing here is stored or sent anywhere. Your answers decide which strategies to start with, the same way the guide suggests: how applicable and how achievable each one is for you. ${pg(7, "Page 7")}</p>
      <form id="q-form" class="q-form">
        ${blocks}
        <fieldset class="question scope">
          <legend><span class="q-num">${QS.length + 1}</span>${esc(G.scope.text)}</legend>
          <div class="scope-options">${G.scope.options.map(([id, label, hint]) => `
            <label class="radio">
              <input type="radio" name="l" value="${id}" ${id === level ? "checked" : ""}>
              <span><strong>${esc(label)}</strong><span class="check-hint">${esc(hint)}</span></span>
            </label>`).join("")}
          </div>
        </fieldset>
        <button class="button" type="submit">Show my route</button>
      </form>`;

    document.getElementById("q-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const q = QS.map((_, i) => f.get(`q${i}`) || "u").join("");
      location.hash = hashFor("start", { a, k, q, l: f.get("l") || "balanced" });
    });
  }

  function renderResult(a, k, answers, level) {
    const max = AMBITION[level].max;
    const kinds = k === "both" ? ["product", "packaging"] : [k];
    const ids = G.strategies.map((s) => s.id).filter((s) => !(a === "dissipating" && s === "use"));

    const pick = (strat) => EXAMPLES.filter((e) =>
      e.arch === a && e.strategy === strat && kinds.includes(e.kind) && (e.level === null || LEVELS[e.level][1] <= max));
    const easyCount = (strat) => pick(strat).filter((e) => e.level === "easy").length;

    const scores = scoreStrategies(a, answers);
    /* Highest score first; a tie goes to the strategy with more easy examples, then to the guide's own order. */
    const ranked = ids.slice().sort((x, y) =>
      scores[y].share - scores[x].share || easyCount(y) - easyCount(x) || ids.indexOf(x) - ids.indexOf(y));
    const strong = ranked.filter((s) => scores[s].share >= 0.5);
    const noSignal = strong.length === 0;
    /* The guide advises focusing on the best one or two. */
    const chosen = noSignal ? ranked : strong.slice(0, 2);
    const others = ranked.filter((s) => !chosen.includes(s));
    const topShare = scores[chosen[0]].share;
    const tiedTop = chosen.filter((s) => scores[s].share === topShare).length;
    const fitFor = (s, i) => ({
      rank: noSignal ? "" : scores[s].share < topShare ? "also" : tiedTop > 1 ? "equal" : "best",
      first: i === 0,
      yes: scores[s].yes, partly: scores[s].partly
    });

    const hub = String(C.hubUrl || "").trim();
    const aiHref = hub ? `${hub.replace(/\/?$/, "/")}ai/?${new URLSearchParams({ type: a, scope: k, strategy: noSignal ? "choose" : chosen[0], return: savedRoute })}` : "";

    const summaryChips = `
      <a class="chip chip-link" href="${hashFor("start")}">${esc(A[a].name)}</a>
      <a class="chip chip-link" href="${hashFor("start", { a })}">${esc(KINDS[k])}</a>
      <a class="chip chip-link" href="${hashFor("start", { a, k, q: answers, l: level, edit: "1" })}">Ambition: ${AMBITION[level].label}</a>`;

    const outcome = noSignal
      ? `Your answers did not point clearly to one strategy, so all four are listed, easiest first. Revisit the questions you were unsure about to narrow it down.`
      : `Based on your answers, ${chosen.length === 1 ? "this strategy looks" : "these strategies look"} like the best place to start. The guide suggests focusing on one or two.`;

    view.innerHTML = `
      ${progress(3)}
      <h1 tabindex="-1">Your route <em>through the guide</em></h1>
      <p class="chips" aria-label="Your answers (select one to change it)">${summaryChips}</p>
      <p class="lead">${esc(outcome)} Each card shows why it came up and which pages to read. ${pg(7, "How the guide recommends choosing, page 7")}</p>
      <aside class="callout" role="note"><strong>Use this as guidance, not as the final answer.</strong> Always check with the Action sustainability team before you make any radical change to a product or packaging.</aside>
      <div class="result-actions">
        ${pg(A[a].table, `Open the ${A[a].name.toLowerCase()} strategy table (p. ${A[a].table})`, "button button-secondary")}
        <a class="button button-ghost" href="${hashFor("start", { a, k, q: answers, l: level, edit: "1" })}">Change my answers</a>
        ${aiHref ? `<a class="button button-secondary" href="${esc(aiHref)}" target="_blank" rel="noopener">Discuss this with an AI assistant</a>` : ""}
        <button class="button button-ghost" type="button" id="copy-link">Copy link to this route</button>
        <a class="button button-ghost" href="${hashFor("start")}">Start over</a>
        <span id="copy-status" class="sr-only" role="status"></span>
      </div>
      <div class="strategy-list">${chosen.map((s, i) => strategyCard(a, k, kinds, s, pick(s), fitFor(s, i))).join("")}</div>
      ${others.length ? `<details class="more"><summary>Other strategies for ${esc(A[a].name.toLowerCase())} products (${others.length})</summary>
        <div class="strategy-list">${others.map((s) => strategyCard(a, k, kinds, s, pick(s), { rank: "", yes: scores[s].yes, partly: scores[s].partly, minor: true })).join("")}</div></details>` : ""}
      <section class="notes" aria-labelledby="notes-h">
        <h2 id="notes-h">Before you decide</h2>
        <ul>
          <li>These questions are a quick screen, not an assessment, and an AI assistant can be wrong too. Treat both as guidance rather than absolute truth, and check with the Action sustainability team before you make any radical change. Also check any change against function, safety, regulation, affordability and overall environmental impact, so that fixing one thing does not create a bigger problem elsewhere. ${pg(5, "Page 5")}</li>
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

  /* "Why this fits": the reasons behind the questions answered Yes or Partly. */
  function whyLine(fit) {
    const parts = [...fit.yes, ...fit.partly.map((w) => `${w} (partly)`)];
    if (!parts.length) return fit.minor ? "" : `<p class="why why-none"><strong>From your answers:</strong> nothing pointed here yet. It is still part of the guide, so the pages are below.</p>`;
    const text = parts.join("; ");
    return `<p class="why"><strong>${fit.minor ? "Some signs this could help" : "Why this fits"}:</strong> ${esc(text.charAt(0).toUpperCase() + text.slice(1))}.</p>`;
  }

  function strategyCard(a, k, kinds, strat, examples, fit) {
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
      watch = `<p class="watch"><strong>Going deeper:</strong> read the final guide’s durability and repair guidance, with additional tips for clothing, household products, décor and toys. ${pg(24, "Durability and repair, page 24")} ${pg(26, "Category tips, page 26")}</p>`;
    }

    const shown = examples.slice().sort((x, y) => (x.level ? LEVELS[x.level][1] : 9) - (y.level ? LEVELS[y.level][1] : 9));
    const visible = shown.slice(0, 3);
    const rest = shown.length - visible.length;

    return `<article class="strategy ${fit.rank ? "is-primary" : ""}">
      <header>
        <h2 class="pill s-${strat}">${esc(s.name)}</h2>
        <span class="pill pill-pale">${esc(A[a].name)} products</span>
        ${fit.rank === "best" ? '<span class="badge badge-pick">Best fit</span>' : fit.rank === "also" ? '<span class="badge badge-pick badge-also">Also a good fit</span>' : fit.rank === "equal" ? '<span class="badge badge-pick">Equal fit</span>' : ""}
      </header>
      <p class="strategy-idea">${esc(s.idea)}</p>
      ${whyLine(fit)}
      ${noUse ? `<p class="watch">Dissipating products have no separate Use chapter. The strategy table points to the Design chapter for easier dosing that prevents overuse (page 31).</p>` : ""}
      ${a === "dissipating" && strat === "design" ? `<p class="watch">Dissipating products have no separate Use chapter. The guide covers dosing, concentration and refills here, under Design (page 31).</p>` : ""}
      ${principles ? `<details class="principles-box" ${fit.first ? "open" : ""}><summary>What the guide asks you to consider</summary><ul class="principles">${principles.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
      ${visible.length ? `<h3>Examples at your chosen level</h3><ul class="examples">${visible.map((e) => exampleRow(e, k === "both")).join("")}</ul>` : ""}
      ${rest > 0 ? `<p class="more-link"><a href="${hashFor("examples", { a, s: strat, k: k === "both" ? "" : k, l: parseHash().p.l === "quick" ? "up-to-easy" : parseHash().p.l === "balanced" ? "up-to-medium" : "", return: savedRoute })}">See all ${shown.length} examples</a></p>` : ""}
      ${watch}
      <div class="strategy-links">${links}</div>
    </article>`;
  }

  function renderFramework(p = {}) {
    const focused = S[p.s] ? p.s : "";
    const head = G.strategies.map((s) => `<th scope="col" class="s-${s.id} ${s.id === focused ? "is-focused" : ""}">${esc(s.name)}${s.id === focused ? '<span class="focus-label">Selected strategy</span>' : ""}</th>`).join("");
    const rows = G.archetypes.map((a) => `
      <tr>
        <th scope="row">${esc(a.name)}<span class="row-sub">${esc(a.question)}</span>${pg(a.table, `Table, p. ${a.table}`, "compact")}</th>
        ${G.strategies.map((s) => {
          if (a.id === "dissipating" && s.id === "use") {
            return `<td data-label="${esc(s.name)}" class="${s.id === focused ? "is-focused" : ""}"><span class="cell-note">Dosing and refills are covered under Design.</span>${pg(31, "Design: dosing, p. 31", "compact")}${pg(32, "Packaging, p. 32", "compact")}</td>`;
          }
          return `<td data-label="${esc(s.name)}" class="${s.id === focused ? "is-focused" : ""}">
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
        ${select("l", "Difficulty", [["", "Any"], ["up-to-easy", "Quick wins (Easy + unrated)"], ["up-to-medium", "Easy, Medium + unrated"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], p.l)}
        <label class="field field-search"><span>Search</span><input type="search" id="q" name="q" value="${esc(p.q || "")}" placeholder="e.g. refill, mono-material, battery" autocomplete="off"></label>
      </form>
      <p><a id="clear-filters" href="${hashFor("examples", { return: returnRoute(p.return) || savedRoute })}">Clear filters</a></p>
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
        (!f.l || e.level === f.l || (f.l === "up-to-easy" && (!e.level || LEVELS[e.level][1] <= 1)) || (f.l === "up-to-medium" && (!e.level || LEVELS[e.level][1] <= 2))) && (!q || e.title.toLowerCase().includes(q)));
      hits.sort((x, y) => G.archetypes.findIndex((t) => t.id === x.arch) - G.archetypes.findIndex((t) => t.id === y.arch) ||
        G.strategies.findIndex((t) => t.id === x.strategy) - G.strategies.findIndex((t) => t.id === y.strategy) || x.page - y.page);
      list.innerHTML = hits.map((e) => exampleRow(e, true)).join("");
      count.textContent = hits.length ? `${hits.length} example${hits.length === 1 ? "" : "s"}` : "No examples match. Try removing a filter.";
      const back = returnRoute(p.return) || savedRoute;
      history.replaceState(null, "", hashFor("examples", { ...f, return: back }));
      document.getElementById("clear-filters").href = hashFor("examples", { return: back });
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
            <li><div><span class="map-title">${pg(page, title)}</span>${note ? `<span class="map-note">${esc(note)}</span>` : ""}</div>${pg(page, `p. ${page}`, "compact")}</li>`).join("")}
          </ul>
        </section>`).join("")}
      <section class="map-group">
        <h2>Glossary terms</h2>
        <p class="chips">${G.glossary.map(([t, n]) => pg(n, t, "chip-page")).join("")}</p>
      </section>
      ${G.appendix.length ? `<section class="map-group">
        <h2>Appendix topics</h2>
        <ul class="map-list">${G.appendix.map(([t, n]) => `<li><div><span class="map-title">${pg(n, t)}</span></div>${pg(n, `p. ${n}`, "compact")}</li>`).join("")}</ul>
      </section>` : ""}`;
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
    if (key === "start" && !p.a) savedRoute = "";
    savedRoute = returnRoute(p.return) || (key === "start" ? returnRoute(location.hash) : "") || savedRoute;
    // Set before rendering so result-card links carry the same route.
    routes[key].render(p);
    const resume = document.getElementById("return-route");
    resume.hidden = !savedRoute || (key === "start" && !p.edit);
    resume.href = savedRoute || "#/start";
    if (C.hubUrl) {
      const ai = document.getElementById("ai-link");
      const route = savedRoute ? Object.fromEntries(new URLSearchParams(savedRoute.split("?")[1])) : null;
      ai.href = `${C.hubUrl.replace(/\/?$/, "/")}ai/${route ? "?" + new URLSearchParams({type: route.a, scope: route.k, return: savedRoute}) : ""}`;
    }
    document.title = `${routes[key].title} · Action Circular Guide`;
    document.querySelectorAll("[data-route]").forEach((el) => {
      if (el.dataset.route === "start") el.href = savedRoute || "#/start";
      else el.href = hashFor(el.dataset.route, { return: savedRoute });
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
  document.querySelectorAll("[data-home-link]").forEach((link) => {
    if (C.hubUrl) link.href = C.hubUrl;
  });
  const aiLink = document.getElementById("ai-link");
  if (aiLink && C.hubUrl) aiLink.href = `${C.hubUrl.replace(/\/?$/, "/")}ai/`;

  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    view.setAttribute("tabindex", "-1");
    view.focus();
    view.scrollIntoView({ block: "start" });
  });
  window.addEventListener("hashchange", render);
  render();
})();
