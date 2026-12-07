/* NycheKit frontend bootstrap.
 * Fetches all content from the backend (/api/content) and renders the sidebar,
 * disease panels, global-search index, and trade-drug table — reproducing the
 * original markup/classes so styling is unchanged. The page-logic functions
 * (selectDisease, switchMgmtTab, showMgmt, renderTradrugs, ...) come from the
 * inline scripts in index.html; this file only feeds them data. */
(function () {
  'use strict';

  // ── helpers ──────────────────────────────────────────────────────────
  // Replace an element's markup. Interpolated values below are escaped via esc().
  function setHTML(el, html) {
    if (!el) return;
    el.textContent = '';
    el.insertAdjacentHTML('beforeend', html);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Re-wrap the emphasised word(s) of a title in <em>, e.g. ("Heart Failure","Failure") -> "Heart <em>Failure</em>".
  function emphasize(name, em) {
    if (!em) return esc(name);
    const i = name.indexOf(em);
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<em>' + esc(em) + '</em>' + esc(name.slice(i + em.length));
  }

  const catClass = (slug) => 'cat-' + slug;
  const nameClass = (slug) => (slug === 'emergency' ? 'disease-name emergency-title' : 'disease-name');
  const alertClass = (kind) =>
    kind === 'emergency' ? 'alert-box emergency-alert' : kind === 'peds' ? 'alert-box peds-alert' : 'alert-box default';

  // ── markup builders ──────────────────────────────────────────────────
  function tagHTML(t) {
    const style = t.color ? ` style="color:${esc(t.color)}"` : '';
    return `<span class="disease-tag"${style}>${esc(t.text)}</span>`;
  }

  function alertHTML(a) {
    const title = a.title ? `<strong>${esc(a.title)}:</strong> ` : '';
    return `<div class="${alertClass(a.kind)}">${title}${esc(a.body)}</div>`;
  }

  function diagItemHTML(d) {
    const label = d.label ? `<strong>${esc(d.label)}:</strong> ` : '';
    return `<div class="diag-item"><div class="diag-dot"></div><div class="diag-text">${label}${esc(d.text)}</div></div>`;
  }

  // ── drug-card → EDA registry cross-reference ─────────────────────────
  // Every treatment drug card (adult / peds / emergency) links into the EDA
  // drug registry: a "Drug DB" chip opens the Drugs overlay pre-searched with
  // the drug's name. Once the registry has loaded, annotateDrugCards() swaps
  // the chip label for the live brand count (and removes it for non-drug
  // entries like "Lifestyle" that have no registry match).

  // Tokens that are dose / route / form noise, not part of the searchable name.
  const DRUG_STOP =
    /^(?:mg|mcg|g|ml|iu|%|iv|po|im|sc|od|bd|tds|qid|prn|mr|xl|sr|cr|la|mmx|hct|plus|trio|combo|oral|topical|intranasal|inhaled|gel|cream|oint|ointment|shampoo|spray|drops?|syrup|susp|suspension|solution|inhaler|patch|tabs?|caps?|capsule|sachets?|therapy|trial|high-intensity|low-dose|prescription)$/i;

  function cleanDrugTerm(seg) {
    return String(seg || '')
      .replace(/[®™]/g, '')
      .trim()
      .split(/\s+/)
      .filter((w) => !/^\d/.test(w) && !DRUG_STOP.test(w))
      .join(' ')
      .toLowerCase();
  }

  // Treatment cards that are general measures, not medications — never get a
  // registry reference (searching "hygiene" would match unrelated products).
  const NON_DRUG =
    /hygiene|supportive|lifestyle|dietary|diet\b|education|reassurance|observation|monitoring|referral|surgery|surgical|drainage|biofeedback|counsel|physiotherapy|compression|elevation|fluids?\b|precipitant|resuscitation|underlying|barrier cream|keep dry|prophylaxis\b|eradication|modification|measures|therapy alone|watchful/i;

  // Abbreviated card names → the term the registry actually indexes.
  const DRUG_ALIAS = {
    ppi: 'proton pump',
    ufh: 'heparin',
    bbc: 'b.b.c',
    asa: 'aspirin',
    gtn: 'nitroglycerin',
    tnk: 'tenecteplase',
    ors: 'rehydration',
    nac: 'acetylcysteine',
    hctz: 'hydrochlorothiazide',
  };

  // Registry search candidates for a card name, best first — handles combos
  // ("Sacubitril / Valsartan"), trade names ("Aldactone® (Spironolactone)"),
  // dose suffixes ("Captopril 25 mg PO") and form words ("Miconazole Gel").
  function drugQueries(name) {
    if (NON_DRUG.test(String(name || ''))) return [];
    let s = String(name || '').replace(/[®™]/g, '');
    const paren = (s.match(/\(([^)]*)\)/) || [])[1] || '';
    s = s.replace(/\([^)]*\)/g, ' ');
    const segs = s.split(/\s*(?:\/|\+|→|,|&|\bor\b)\s*/i);
    const out = [];
    const push = (t) => {
      if (t && t.length >= 4 && out.indexOf(t) < 0) out.push(t);
    };
    push(cleanDrugTerm(segs[0]));
    push(cleanDrugTerm(paren));
    push(cleanDrugTerm(segs[1]));
    // Single-word fallbacks for multi-word terms ("bismuth subsalicylate" → "bismuth").
    out.slice(0, 3).forEach((t) => push(t.split(' ')[0]));
    // Clinical abbreviations the registry only knows by full name/class.
    String(name).toLowerCase().split(/[^a-z.]+/).forEach((w) => {
      if (DRUG_ALIAS[w]) push(DRUG_ALIAS[w]);
    });
    return out.slice(0, 6);
  }

  // Open the Drugs overlay pre-searched with the card's drug (called from the chip).
  window.nuraDrugLookup = function (btn) {
    let q = btn.dataset.best || '';
    if (!q) {
      try {
        q = JSON.parse(btn.dataset.q || '[]')[0] || '';
      } catch (e) {
        /* malformed */
      }
    }
    if (!q) return;
    buzz(6);
    window.openTradrugs();
    // Reset the dosage-form filter so no matches are hidden.
    drugFilter = null;
    const bar = document.getElementById('tradrugs-filters');
    if (bar)
      bar.querySelectorAll('.drug-filter-chip').forEach((c) =>
        c.classList.toggle('active', c.dataset.key === 'all')
      );
    const input = document.getElementById('tradrugs-search');
    if (input) input.value = q;
    window.filterTradrugs(q);
  };

  // Once the registry is ready, resolve each chip in `scope` to its first
  // matching candidate query and show the live brand count; chips with no
  // match at all (non-drug entries) are removed.
  const drugDbCounts = new Map();
  function annotateDrugCards(scope) {
    if (edaState !== 'ready' || !scope) return;
    scope.querySelectorAll('.drug-db-btn:not([data-done])').forEach((btn) => {
      btn.dataset.done = '1';
      let queries = [];
      try {
        queries = JSON.parse(btn.dataset.q || '[]');
      } catch (e) {
        /* malformed */
      }
      let best = '';
      let n = 0;
      for (const q of queries) {
        let c = drugDbCounts.get(q);
        if (c == null) {
          c = searchEda(q, null).total;
          drugDbCounts.set(q, c);
        }
        if (c > 0) {
          best = q;
          n = c;
          break;
        }
      }
      if (!best) {
        btn.remove();
        return;
      }
      btn.dataset.best = best;
      btn.textContent = (n > 999 ? '999+' : n) + (n === 1 ? ' brand ›' : ' brands ›');
    });
  }

  // ── Approach pathways → EDA registry cross-reference ─────────────────
  // Every diagnostic-pathway result card gets a "Drug DB" chip row: trade
  // names (marked with ®) and scientific names found in the result text are
  // matched against the registry and open the Drugs overlay pre-searched.
  let edaWordSet = null; // lowercase composition words (≥6 chars) from the registry
  // Ingredient-index words that also occur in plain clinical prose — never chip these.
  const FLOW_CHIP_STOP = new Set([
    'sodium', 'calcium', 'potassium', 'chloride', 'glucose', 'water', 'alcohol',
    'oxygen', 'caffeine', 'vitamin', 'lactate', 'saline', 'acetate', 'citrate',
    'sulfate', 'sulphate', 'protein', 'extract', 'powder', 'soluble', 'solution',
    'injection', 'infusion', 'syringe', 'tablet', 'tablets', 'capsule', 'capsules',
    'sachet', 'sachets', 'complex', 'balanced', 'natural', 'formula',
    'control', 'hormone', 'routine',
  ]);

  // A prose word only becomes a chip if it also LOOKS like a drug name —
  // classic pharmacological suffixes. Keeps "coffee"/"weight"/"common" out.
  const DRUG_SUFFIX =
    /(?:ine|ol|one|ide|azole|prazole|pril|sartan|statin|mycin|cycline|cillin|floxacin|oxacin|epam|olam|azine|idone|dipine|olol|setron|triptan|teplase|parin|formin|zide|semide|mab|nib|vir|platin|taxel|gliptin|glitazone|gliflozin|lukast|terol|onide|dopa|in)$/;

  function buildEdaWordSet() {
    edaWordSet = new Set();
    edaDrugs.forEach((r) => {
      String(r[2] || '').toLowerCase().split(/[^a-z]+/).forEach((w) => {
        if (w.length >= 6) edaWordSet.add(w);
      });
    });
  }

  // Does this word reference the registry? Returns { q, n } or null.
  // marked = the word carries a ® (trade name) — those skip the morphology gate.
  function flowDrugQuery(word, marked) {
    let w = word.toLowerCase();
    if (!marked) {
      // Hyphenated mentions like "N-acetylcysteine" — match on the longest part.
      if (/[^a-z]/.test(w)) w = w.split(/[^a-z]+/).sort((a, b) => b.length - a.length)[0] || '';
      if (w.length < 6 || FLOW_CHIP_STOP.has(w) || !DRUG_SUFFIX.test(w)) return null;
      if (!edaWordSet || !edaWordSet.has(w)) return null;
    } else if (w.length < 3) {
      return null;
    }
    let n = drugDbCounts.get(w);
    if (n == null) {
      n = searchEda(w, null).total;
      drugDbCounts.set(w, n);
    }
    return n > 0 ? { q: w, n } : null;
  }

  // Turn drug mentions inside the pathway result text into tappable registry
  // lookups — the drug name itself becomes the link (no extra list).
  function annotateFlowResult() {
    const box = document.getElementById('flow-result-box');
    if (!box || box.style.display !== 'block' || edaState !== 'ready') return;
    const interp = box.querySelector('.score-result-interp');
    if (!interp || interp.dataset.drugLinked) return;
    interp.dataset.drugLinked = '1';
    const walker = document.createTreeWalker(interp, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      if (!text || text.length < 4) return;
      const re = /([A-Za-z][A-Za-z0-9.\-]*)(\s?®)?/g;
      let m;
      let last = 0;
      let frag = null;
      while ((m = re.exec(text))) {
        if (!m[0]) {
          re.lastIndex++;
          continue;
        }
        const hit = flowDrugQuery(m[1], !!m[2]);
        if (!hit) continue;
        if (!frag) frag = document.createDocumentFragment();
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const span = document.createElement('span');
        span.className = 'drug-db-link';
        span.dataset.best = hit.q;
        span.title = hit.n + ' product' + (hit.n === 1 ? '' : 's') + ' in the Egyptian drug registry — tap to view';
        span.textContent = m[0];
        span.addEventListener('click', () => window.nuraDrugLookup(span));
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (frag) {
        frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
    });
  }

  function drugCardHTML(g) {
    const queries = drugQueries(g.name);
    const ref = queries.length
      ? `<button class="drug-db-btn" data-q="${esc(JSON.stringify(queries))}" onclick="nuraDrugLookup(this)" title="Reference — Egyptian Drug Registry (EDA)">Drug DB ›</button>`
      : '';
    let h = `<div class="drug-card"><div class="drug-name"><span>${esc(g.name)}</span>${ref}</div>`;
    if (g.drugClass) h += `<div class="drug-class">${esc(g.drugClass)}</div>`;
    if (g.dose) h += `<div class="drug-dose">${esc(g.dose)}</div>`;
    if (g.note) h += `<div class="drug-note">${esc(g.note)}</div>`;
    return h + '</div>';
  }

  function sectionHTML(s) {
    const items = (s.diagItems || []).map(diagItemHTML).join('') + (s.drugs || []).map(drugCardHTML).join('');
    return `<div class="mgmt-box"><div class="mgmt-box-title">${esc(s.title)}</div>${items}</div>`;
  }

  function panelHTML(d) {
    const cls = nameClass(d.categorySlug);
    const tags = (d.tags || []).map(tagHTML).join('');
    const alerts = (d.alerts || []).map(alertHTML).join('');
    const sections = (d.sections || []).map(sectionHTML).join('');
    // Image rendered as its own card inside the sections grid, matching the
    // Diagnostic / Treatment boxes.
    const imageBox = d.image
      ? `<div class="mgmt-box"><div class="mgmt-box-title">Clinical Image</div>` +
        `<img class="disease-image" src="${esc(d.image)}" alt="${esc(d.name)}" loading="lazy"></div>`
      : '';
    return (
      `<div class="disease-panel" id="panel-${esc(d.slug)}">` +
      `<div class="${cls}">${emphasize(d.name, d.nameEmphasis)}</div>` +
      (tags ? `<div class="disease-tags">${tags}</div>` : '') +
      alerts +
      `<div class="mgmt-sections">${imageBox}${sections}</div>` +
      `</div>`
    );
  }

  // ── sidebar (grouped by category, then clinical system) ───────────────
  function buildSidebar(data) {
    const host = document.getElementById('sidebar-sections');
    if (!host) return;
    const byCat = {};
    data.diseases.forEach((d) => {
      (byCat[d.categorySlug] = byCat[d.categorySlug] || []).push(d);
    });

    let html = '';
    data.categories.forEach((cat) => {
      const list = byCat[cat.slug] || [];
      // Group by clinical system, preserving each system's first-appearance order
      // and disease order within it. This merges same-system diseases even if they
      // are not adjacent in displayOrder.
      const order = [];
      const groups = {};
      list.forEach((d) => {
        const key = d.system || '';
        if (!(key in groups)) {
          groups[key] = [];
          order.push(key);
        }
        groups[key].push(d);
      });
      order.forEach((sysKey) => {
        html += `<div class="sidebar-section" data-category="${esc(cat.slug)}">`;
        if (sysKey) html += `<div class="sidebar-section-label">${esc(sysKey)}</div>`;
        groups[sysKey].forEach((d) => {
          html += `<button class="disease-btn" data-category="${esc(cat.slug)}" data-slug="${esc(d.slug)}" onclick="selectDisease('${esc(d.slug)}',this)">${esc(d.name)}</button>`;
        });
        html += '</div>';
      });
    });
    setHTML(host, html);
  }

  function buildPanels(diseases) {
    const host = document.getElementById('disease-panels');
    if (!host) return;
    setHTML(host, diseases.map(panelHTML).join(''));
  }

  // ── global search index ───────────────────────────────────────────────
  function searchTextFor(d) {
    const parts = [d.name, d.summary];
    (d.tags || []).forEach((t) => parts.push(t.text));
    (d.alerts || []).forEach((a) => parts.push(a.title, a.body));
    (d.sections || []).forEach((s) => {
      parts.push(s.title);
      (s.diagItems || []).forEach((i) => parts.push(i.label, i.text));
      (s.drugs || []).forEach((g) => parts.push(g.name, g.drugClass, g.dose, g.note));
    });
    return parts.filter(Boolean).join(' ').toLowerCase();
  }

  // Score calculators live in the page (not the DB) — keep them searchable.
  const SCORES = [
    ['CHA₂DS₂-VASc', 'Stroke risk in atrial fibrillation', 'chadsvasc', 0],
    ['Wells DVT', 'Pre-test probability of deep vein thrombosis', 'wells-dvt', 1],
    ['CURB-65', 'Community-acquired pneumonia severity', 'curb65', 2],
    ['HEART Score', 'MACE risk in chest pain', 'heart', 3],
    ['Child-Pugh', 'Liver cirrhosis severity', 'childpugh', 4],
    ['SOFA Score', 'ICU organ failure mortality', 'sofa', 5],
    ['GCS', 'Glasgow Coma Scale — level of consciousness', 'gcs', 6],
    ['PREVENT Score', 'AHA 2023 10-year cardiovascular risk', 'prevent', 7],
    ['WHO CVD Risk (MENA)', 'WHO 2019 non-laboratory 10-year CVD risk — N. Africa & Middle East', 'who-cvd', 8],
    ['BMI Calculator', 'Body Mass Index and ideal body weight', 'bmi', 9],
    ['Maintenance Fluids', 'Holliday-Segar paediatric fluid calculation', 'fluids', 10],
    ['HOMA-IR', 'Insulin resistance assessment', 'homaIR', 11],
    ['Insulin Dose', 'Diabetes insulin dosing — total daily dose, basal-bolus, correction factor, carb ratio', 'insulin', 12],
    ['Diabetes Risk (FINDRISC)', '10-year type 2 diabetes risk self-assessment — no blood test', 'findrisc', 13],
    ['Centor Score', 'Group A strep pharyngitis probability', 'centor', 14],
    ['Alvarado Score', 'Acute appendicitis probability', 'alvarado', 15],
  ];

  function scoreSearchData() {
    return SCORES.map(([name, desc, tab, idx]) => ({
      name,
      desc,
      cat: 'scores',
      catClass: 'cat-scores',
      text: (name + ' ' + desc).toLowerCase(),
      action: () => {
        showPage('scores');
        switchTab(tab, document.querySelectorAll('.score-tab')[idx]);
      },
    }));
  }

  // ── Simple Procedures ────────────────────────────────────────────────
  // Each card carries a written step-by-step guide in the page markup, so the
  // technique is readable with no connection (the videos need one).
  window.toggleProcSteps = function (btn) {
    const steps = btn.parentNode.querySelector('.proc-steps');
    if (!steps) return;
    const open = steps.classList.toggle('open');
    btn.classList.toggle('open', open);
    buzz(6);
    return open;
  };

  function openProcSteps(card) {
    const btn = card.querySelector('.proc-steps-btn');
    const steps = card.querySelector('.proc-steps');
    if (btn && steps && !steps.classList.contains('open')) {
      steps.classList.add('open');
      btn.classList.add('open');
    }
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Index the procedures — including their written steps, so searching
  // "phenol", "tourniquet", or "suture removal" finds the right card.
  function procSearchData() {
    return Array.prototype.map.call(
      document.querySelectorAll('#procedures-page .proc-card'),
      (card) => {
        const name = (card.querySelector('.proc-title') || {}).textContent || '';
        const desc = (card.querySelector('.proc-desc') || {}).textContent || '';
        const steps = (card.querySelector('.proc-steps') || {}).textContent || '';
        return {
          name,
          desc,
          cat: 'procedures',
          catClass: 'cat-scores',
          text: (name + ' ' + desc + ' ' + steps).toLowerCase(),
          action: () => {
            showPage('procedures');
            setTimeout(() => openProcSteps(card), 60);
          },
        };
      }
    );
  }

  function buildSearchData(data) {
    return scoreSearchData().concat(procSearchData()).concat(data.diseases.map((d) => ({
      name: d.name,
      desc: d.summary || (d.tags[0] ? d.tags[0].text : ''),
      cat: d.categorySlug,
      catClass: catClass(d.categorySlug),
      text: searchTextFor(d),
      action: () => {
        showMgmt(d.categorySlug);
        selectDisease(d.slug, null);
      },
    })));
  }

  // Escape text and wrap the first case-insensitive match of q in <mark>.
  function highlight(text, q) {
    const s = String(text == null ? '' : text);
    if (!q) return esc(s);
    const i = s.toLowerCase().indexOf(q);
    if (i < 0) return esc(s);
    return (
      esc(s.slice(0, i)) +
      '<mark class="nura-hl">' + esc(s.slice(i, i + q.length)) + '</mark>' +
      esc(s.slice(i + q.length))
    );
  }

  // Override the inline renderSearchResults so search matches ALL content
  // (drug names, doses, diagnostic text, ...), not just name/desc/category.
  window.renderSearchResults = function (q) {
    const list = document.getElementById('search-results-list');
    if (!list) return;
    const query = (q || '').toLowerCase().trim();
    // Rank: name match (prefix beats substring) > summary match > deep-content match.
    const rank = (d) => {
      const name = d.name.toLowerCase();
      if (name.startsWith(query)) return 0;
      if (name.includes(query)) return 1;
      if ((d.desc || '').toLowerCase().includes(query) || d.cat.toLowerCase().includes(query)) return 2;
      return 3;
    };
    const results =
      query === ''
        ? window.searchData
        : window.searchData
            .filter(
              (d) =>
                d.name.toLowerCase().includes(query) ||
                (d.desc || '').toLowerCase().includes(query) ||
                d.cat.toLowerCase().includes(query) ||
                (d.text || '').includes(query)
            )
            .map((d, i) => [rank(d), i, d])
            .sort((a, b) => a[0] - b[0] || a[1] - b[1])
            .map((x) => x[2]);
    if (!results.length) {
      setHTML(list, '<div class="search-empty">No results found for "' + esc(q) + '"</div>');
      return;
    }
    setHTML(
      list,
      results
        .map(
          (r) => `
      <div class="search-result-item">
        <span class="search-result-cat ${r.catClass}">${esc(r.cat)}</span>
        <div><div class="search-result-name">${highlight(r.name, query)}</div><div class="search-result-desc">${highlight(r.desc, query)}</div></div>
      </div>`
        )
        .join('')
    );
    list.querySelectorAll('.search-result-item').forEach((el, i) => {
      el.onclick = () => {
        results[i].action();
        closeSearch();
      };
    });
  };

  // Update the home-page cards with real counts from the database.
  function updateHomeCounts(data) {
    const counts = {};
    data.diseases.forEach((d) => {
      counts[d.categorySlug] = (counts[d.categorySlug] || 0) + 1;
    });
    const noun = { adult: 'Conditions', peds: 'Conditions', emergency: 'Emergencies' };
    document.querySelectorAll('.choice-card').forEach((card) => {
      // Cards are anchors now (href="#mgmt/adult", "#scores", …) so deep links can
      // open them in a new tab; read the destination from href rather than onclick.
      const dest = card.getAttribute('href') || card.getAttribute('onclick') || '';
      const badge = card.querySelector('.pill-badge');
      if (!badge) return;
      const m = dest.match(/(?:#mgmt\/|showMgmt\(')(adult|peds|emergency)/);
      if (m && counts[m[1]] != null) {
        badge.textContent = counts[m[1]] + ' ' + noun[m[1]];
      } else if (dest.includes('#scores') || dest.includes("showPage('scores')")) {
        badge.textContent = SCORES.length + ' Calculators';
      }
    });
  }

  // Flatten every disease's treatment drug cards into trade-table row shape,
  // so they can be found via the Drugs icon search.
  function diseaseDrugRows(data) {
    const rows = [];
    data.diseases.forEach((d) => {
      (d.sections || []).forEach((s) => {
        (s.drugs || []).forEach((g) => {
          rows.push({
            cat: d.name + ' — Treatment',
            trade: g.name || '',
            sci: g.drugClass || '',
            dose: g.dose || '',
            ind: g.note || s.title || '',
          });
        });
      });
    });
    return rows;
  }

  // ── Full Egyptian drug registry (EDA / EDDB snapshot, CC0) ────────────────
  // ~25,000 registered drugs (trade EN/AR, composition, manufacturer, class,
  // route, EGP price), shipped as public/eda-drugs.json and lazy-loaded so it
  // never delays boot. Regenerate with: node scripts/fetch-eda-drugs.mjs
  const EDA_RESULT_CAP = 250; // max registry rows rendered per search
  let edaDrugs = null; // array of [en, ar, sci, mfr, class, route, price]
  let edaHay = null; //   parallel lowercase haystacks for substring search
  let edaForms = null; // parallel form-family key per drug (tab/liq/inj/...)
  let edaState = 'idle'; // idle | loading | ready | failed
  let drugFilter = null; // active dosage-form filter: { key, label, forms:Set } | null

  function loadEdaDrugs() {
    if (edaState !== 'idle') return;
    edaState = 'loading';
    (async () => {
      for (const url of ['/eda-drugs.json', 'eda-drugs.json']) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          if (!data || !Array.isArray(data.drugs)) continue;
          edaDrugs = data.drugs;
          edaHay = edaDrugs.map((r) =>
            (r[0] + '\n' + r[1] + '\n' + r[2] + '\n' + r[3] + '\n' + r[4]).toLowerCase()
          );
          // Precompute each drug's dosage-form family once, for cheap filtering.
          edaForms = edaDrugs.map((r) => ROUTE_FORM[r[5]] || inferForm(r[0]));
          edaState = 'ready';
          break;
        } catch (e) {
          /* try the next source */
        }
      }
      if (edaState !== 'ready') edaState = 'failed';
      if (edaState === 'ready') buildEdaWordSet();
      // Annotate the open disease panel's drug cards with registry brand counts,
      // and any pathway result that is already on screen.
      annotateDrugCards(document.querySelector('.disease-panel.active'));
      annotateFlowResult();
      // Refresh the overlay if it is open, so the status line / results update.
      const overlay = document.getElementById('tradrugs-overlay');
      const input = document.getElementById('tradrugs-search');
      if (overlay && input && overlay.classList.contains('open')) {
        window.filterTradrugs(input.value);
      }
    })();
  }

  function edaStatusLine() {
    if (edaState === 'ready')
      return `Egyptian Drug Registry (EDA) — ${edaDrugs.length.toLocaleString()} drugs. Type 2+ letters, or pick a form above to browse.`;
    if (edaState === 'loading') return 'Loading the full Egyptian Drug Registry (EDA)…';
    if (edaState === 'failed') return 'EDA registry unavailable.';
    return '';
  }

  // Search the registry, optionally restricted to a dosage-form family.
  // With no query but a form filter, browses all drugs of that form (alphabetical).
  // Returns { rows, total } — trade-name prefix matches first when searching.
  function searchEda(q, forms) {
    const hasQ = q && q.length >= 2;
    const starts = [];
    const rest = [];
    for (let i = 0; i < edaHay.length; i++) {
      if (forms && !forms.has(edaForms[i])) continue;
      if (hasQ) {
        const pos = edaHay[i].indexOf(q);
        if (pos === -1) continue;
        (pos === 0 ? starts : rest).push(i);
      } else {
        starts.push(i); // browse-by-form (already alphabetical)
      }
    }
    const idx = starts.concat(rest);
    const rows = idx.slice(0, EDA_RESULT_CAP).map((i) => {
      const r = edaDrugs[i];
      return { eda: true, i, trade: r[0], ar: r[1], sci: r[2], mfr: r[3], cls: r[4], route: r[5], price: r[6] };
    });
    return { rows, total: idx.length };
  }

  // Drugs overlay now searches the EDA registry ONLY (the curated trade list and
  // disease treatment drugs were retired — see archive/*.json). Combines a text
  // query with the active dosage-form filter.
  window.filterTradrugs = function (query) {
    const q = (query || '').toLowerCase().trim();
    if (edaState !== 'ready') {
      renderTradrugs([], { status: edaStatusLine() });
      return;
    }
    const forms = drugFilter ? drugFilter.forms : null;
    // Nothing to show yet: no query and no form filter → prompt + colour legend.
    if (!q && !forms) {
      renderTradrugs([], { status: edaStatusLine() });
      return;
    }
    if (q && q.length === 1 && !forms) {
      renderTradrugs([], { status: edaStatusLine(), note: 'Type at least 2 letters to search the registry.' });
      return;
    }
    const found = searchEda(q, forms);
    const scope = drugFilter ? drugFilter.label : 'Egyptian Drug Registry';
    const header = `${scope} — ${found.total.toLocaleString()} match${found.total === 1 ? '' : 'es'}`;
    found.rows.forEach((r) => (r.cat = header));
    let note = '';
    if (found.total > found.rows.length) {
      note = `Showing the first ${found.rows.length} — narrow with a search term or form filter.`;
    } else if (!found.rows.length) {
      note = 'No drugs found. Try a different spelling or form filter.';
    }
    renderTradrugs(found.rows, { note });
  };

  // ── Dosage-form filter chips (Oral / Topical / Injection / …) ─────────────
  const FILTER_CHIPS = [
    ['all', 'All', null],
    ['tabs', 'Tabs/Caps', new Set(['tab', 'eff'])],
    ['syrup', 'Syrup/Susp', new Set(['liq'])],
    ['topical', 'Topical', new Set(['top'])],
    ['inj', 'Injection', new Set(['inj'])],
    ['spray', 'Spray / Inhaler', new Set(['spr'])],
    ['eye', 'Eye / Ear', new Set(['eye'])],
    ['supp', 'Vaginal / Rectal', new Set(['sup'])],
  ];

  // Build the persistent filter bar inside the Drugs overlay (survives body
  // re-renders because it sits above #tradrugs-body).
  function buildDrugFilters() {
    const body = document.getElementById('tradrugs-body');
    if (!body || document.getElementById('tradrugs-filters')) return;
    const bar = document.createElement('div');
    bar.id = 'tradrugs-filters';
    bar.className = 'tradrugs-filters';
    FILTER_CHIPS.forEach(([key, label, forms]) => {
      const b = document.createElement('button');
      b.className = 'drug-filter-chip' + (key === 'all' ? ' active' : '');
      b.dataset.key = key;
      b.textContent = label;
      b.addEventListener('click', () => {
        drugFilter = forms ? { key, label: label + ' drugs', forms } : null;
        bar.querySelectorAll('.drug-filter-chip').forEach((c) =>
          c.classList.toggle('active', c.dataset.key === key)
        );
        const input = document.getElementById('tradrugs-search');
        window.filterTradrugs(input ? input.value : '');
      });
      bar.appendChild(b);
    });
    body.parentNode.insertBefore(bar, body);
  }

  // ── Dosage-form color coding ──────────────────────────────────────────────
  // Every row gets a colored badge + left edge by form family (non-blue palette,
  // to stay legible on the light-blue theme): injection red, tabs graphite,
  // syrup amber, effervescent teal, topical green, spray violet, eye magenta, supp rose.
  const DRUG_FORMS = {
    inj: 'Injection',
    tab: 'Tabs/Caps',
    liq: 'Syrup/Susp',
    eff: 'Efferv.',
    top: 'Topical',
    spr: 'Spray/Inhaler',
    eye: 'Eye/Ear',
    sup: 'Suppository',
  };
  // Registry route → form family / short badge label.
  const ROUTE_FORM = {
    'Injection': 'inj', 'Oral · Solid': 'tab', 'Oral · Liquid': 'liq', 'Eff': 'eff',
    'Topical': 'top', 'Soap': 'top', 'Mouth': 'top', 'Spray': 'spr',
    'Eye': 'eye', 'Ear': 'eye', 'Vaginal': 'sup', 'Rectal': 'sup',
  };
  const ROUTE_LABEL = {
    'Oral · Solid': 'Tabs/Caps', 'Oral · Liquid': 'Syrup/Susp', 'Eff': 'Efferv.',
    'Eye': 'Eye', 'Ear': 'Ear', 'Vaginal': 'Vaginal', 'Rectal': 'Rectal',
    'Mouth': 'Mouth', 'Soap': 'Soap', 'Spray': 'Spray', 'Injection': 'Injection',
    'Topical': 'Topical',
  };

  // Guess the form family from free text (trade name, dose, indication) —
  // used for "Unknown" registry routes and for the curated/disease rows.
  function inferForm(text) {
    const t = ' ' + String(text || '').toLowerCase() + ' ';
    if (/\b(amp|amps|ampoule|vial|inj|infusion|syringe|i\.v|i\.m)\b|prefilled/.test(t)) return 'inj';
    if (/efferv|\beff\b/.test(t)) return 'eff';
    if (/\b(spray|inhaler|inhal|nebul|aerosol|puffs?)\b/.test(t)) return 'spr';
    if (/\b(eye|ophth|ear|otic)\b/.test(t)) return 'eye';
    if (/\b(supp|suppository|ovule|pess|pessary|vaginal|rectal|enema)\b/.test(t)) return 'sup';
    if (/\b(cream|oint|ointment|gel|lotion|soap|shampoo|paste|patch|mouthwash|gargle|topical)\b/.test(t)) return 'top';
    if (/\b(syrup|susp|suspension|elixir|drops|solution|oral sol)\b/.test(t)) return 'liq';
    if (/\b(tab|tabs|f\.c|caplet|caps?|capsule|chewable|sachets?|lozenge|granules)\b/.test(t)) return 'tab';
    return '';
  }

  function formBadge(key, label) {
    if (!key) return '';
    return `<span class="form-badge fb-${key}">${esc(label || DRUG_FORMS[key])}</span>`;
  }

  // ── Therapeutic-use color coding ──────────────────────────────────────────
  // The drug's USE (EDA class / curated indication) is classified into a
  // therapeutic family by keywords, and rendered in that family's color.
  const USE_NAMES = {
    abx: 'Anti-infective',
    cvs: 'Cardiovascular',
    cns: 'CNS / Psych',
    git: 'GI',
    resp: 'Respiratory',
    pain: 'Analgesic',
    endo: 'Endocrine',
    vit: 'Vitamins',
    derm: 'Dermatology',
    alg: 'Allergy',
    onc: 'Oncology / Immune',
  };
  const USE_RULES = [
    ['abx', /antibiotic|antibacterial|anti-infect|penicillin|cephalosporin|macrolide|quinolone|aminoglycoside|tetracycline|sulfonamide|carbapenem|antifung|antiviral|antiprotozo|anthelmin|antiparasit|amoeb|tubercul|antiseptic|disinfect/],
    ['onc', /antineoplast|cytotoxic|chemother|immunosuppress|oncolog|cancer|tumou?r|interferon|monoclonal/],
    ['cvs', /hypertens|beta blocker|ace inhibitor|\barbs?\b|calcium channel|statin|lipid|cholesterol|diuretic|anticoag|antiplatelet|fibrinolytic|cardiac|angina|arrhythm|heart|vasodilat|nitrates?|haemosta|hemosta/],
    ['cns', /antidepress|anxiolytic|antipsychot|anticonvuls|antiepilept|hypnotic|sedativ|parkinson|alzheimer|migraine|neuropath|nootropic|psycho|dementia|epilep|vertigo/],
    ['endo', /diabet|insulin|hypoglyc|thyroid|hormon|corticoster|contracept|estrogen|progest|testoster|osteopor|gonad|fertility|erectile/],
    ['resp', /cough|cold product|expector|mucolytic|bronch|asthma|copd|respirat|decongest|nasal|rhinitis|sinusitis/],
    ['alg', /antihistamin|allerg/],
    ['git', /antacid|ulcer|proton pump|\bppi\b|laxativ|antidiarr|anti-?emet|antispasmod|gastro|digestiv|hepat|liver|bile|colic|\bibs\b|flatulen|haemorrhoid|hemorrhoid/],
    ['pain', /analgesic|nsaid|antipyretic|\bpain\b|anti-?inflammat|rheumat|gout|muscle relax|antispastic/],
    ['vit', /vitamin|mineral|supplement|\biron\b|zinc|calcium\b|tonic|nutri|amino acid|omega|immunomodulat|immunity|immune support/],
    ['derm', /dermat|acne|psoria|eczema|\bskin\b|scar|wart|keratolytic|emollient|moistur|corn|callus/],
  ];
  function classifyUse(text) {
    const t = String(text || '').toLowerCase();
    if (!t) return '';
    for (const [key, re] of USE_RULES) if (re.test(t)) return key;
    return '';
  }

  function formLegend() {
    return (
      '<div class="tradrugs-legend">' +
      Object.keys(DRUG_FORMS).map((k) => formBadge(k)).join('') +
      '</div>' +
      '<div class="tradrugs-legend tradrugs-legend-uses">' +
      Object.keys(USE_NAMES)
        .map((k) => `<span class="use-chip uc-${k}">● ${esc(USE_NAMES[k])}</span>`)
        .join('') +
      '</div>'
    );
  }

  // Override the renderer so registry rows (Arabic name, composition,
  // manufacturer, route, EGP price) display alongside the curated rows.
  // All field values pass through esc() before insertion.
  window.renderTradrugs = function (data, opts) {
    // openTradrugs() in the page calls renderTradrugs(TRADRUGS_DATA) directly —
    // treat that as the default view so the registry status line still shows.
    if (!opts && data === window.TRADRUGS_DATA) opts = { status: edaStatusLine() };
    opts = opts || {};
    const body = document.getElementById('tradrugs-body');
    if (!body) return;
    let html = opts.status
      ? `<div class="tradrugs-status">${esc(opts.status)}</div>` + formLegend()
      : '';
    if (!data.length) {
      // Default view (status line present) = nothing searched yet, not a miss.
      const msg = opts.status
        ? 'Type a drug name above to search the full Egyptian Drug Registry.'
        : 'No drugs found matching your search.';
      setHTML(body, html + `<div class="tradrugs-empty">${msg}</div>`);
      return;
    }
    let lastCat = null;
    data.forEach((d) => {
      if (d.cat !== lastCat) {
        html += `<div class="tradrugs-category">${esc(d.cat)}</div>`;
        lastCat = d.cat;
      }
      if (d.eda) {
        const meta = [d.mfr, d.cls].filter(Boolean).join(' · ');
        const price = d.price != null && d.price !== '' ? `EGP ${esc(d.price)}` : '';
        const form = ROUTE_FORM[d.route] || inferForm(d.trade);
        const label = ROUTE_LABEL[d.route] || (form && DRUG_FORMS[form]);
        const use = classifyUse(d.cls);
        html += `
      <div class="tradrug-row${form ? ' fb-row-' + form : ''}" title="${esc(meta)}">
          <div>
              <div class="tradrug-trade">${esc(d.trade)}</div>
              ${d.ar ? `<div class="tradrug-ar" dir="rtl">${esc(d.ar)}</div>` : ''}
          </div>
          <div class="tradrug-scientific">${esc(d.sci)}${
            d.cls ? `<span class="tradrug-use${use ? ' uc-' + use : ''}">${esc(d.cls)}</span>` : ''
          }${d.mfr ? `<span class="tradrug-mfr">${esc(d.mfr)}</span>` : ''}</div>
          <div class="tradrug-dose"><span class="tradrug-price">${price}</span>${formBadge(form, label)}</div>
      </div>`;
      } else {
        const form = inferForm(d.trade + ' ' + d.sci + ' ' + d.dose + ' ' + d.ind);
        const use = classifyUse(d.ind + ' ' + d.sci + ' ' + d.cat);
        html += `
      <div class="tradrug-row${form ? ' fb-row-' + form : ''}" title="${esc(d.ind)}">
          <div>
              <div class="tradrug-trade">${esc(d.trade)}</div>
              <div class="tradrug-ind${use ? ' uc-' + use : ''}">${esc(d.ind)}</div>
          </div>
          <div class="tradrug-scientific">${esc(d.sci)}</div>
          <div class="tradrug-dose">${esc(d.dose)}${formBadge(form)}</div>
      </div>`;
      }
    });
    if (opts.note) html += `<div class="tradrugs-note">${esc(opts.note)}</div>`;
    setHTML(body, html);
  };

  // ── Approach pathway navigation ─────────────────────────────────────────
  // Adds "← Previous Step" / "All Pathways" / "Home" controls to every step of
  // every diagnostic pathway, and a "← Back" button on result cards, so any
  // flow can be retraced without starting over. Wraps the page's own
  // renderFlowStep/showFlowResult (defined in index.html inline scripts, which
  // run before app.js).
  (function () {
    const origRender = window.renderFlowStep;
    const origResult = window.showFlowResult;
    if (!origRender || !origResult) return;

    window.prevFlowStep = function () {
      if (typeof flowState === 'undefined' || !flowState || flowState.step <= 1) {
        window.resetApproach();
        return;
      }
      flowState.answers.pop();
      flowState.step--;
      window.renderFlowStep();
    };

    // Back from a result card: re-show the current step's question. If the step
    // auto-resolves straight back into the result (branches that fire a result
    // from the previous answer), undo that answer and land on the question
    // before it instead.
    window.backFromResult = function () {
      window.renderFlowStep();
      const rb = document.getElementById('flow-result-box');
      if (rb && rb.style.display === 'block') window.prevFlowStep();
    };

    window.renderFlowStep = function () {
      origRender();
      const contentEl = document.getElementById('flow-content');
      const rb = document.getElementById('flow-result-box');
      if (!contentEl || !contentEl.childElementCount) return; // step resolved straight to a result
      if (rb && rb.style.display === 'block') return;
      const prev =
        typeof flowState !== 'undefined' && flowState && flowState.step > 1
          ? '<button class="back-btn" onclick="prevFlowStep()">← Previous Step</button>'
          : '';
      contentEl.insertAdjacentHTML(
        'beforeend',
        `<div class="flow-nav" style="display:flex;flex-wrap:wrap;gap:0.8rem;margin-top:1.8rem;padding-top:1.2rem;border-top:0.5px solid var(--border)">
          ${prev}
          <button class="back-btn" onclick="resetApproach()">All Pathways</button>
          <button class="back-btn" onclick="resetApproach(); goHome()">Home</button>
        </div>`
      );
    };

    window.showFlowResult = function (title, desc, severity) {
      origResult(title, desc, severity);
      const firstBtn = document.querySelector('#flow-result-box .back-btn');
      if (firstBtn) {
        firstBtn.insertAdjacentHTML(
          'beforebegin',
          '<button class="back-btn" onclick="backFromResult()">← Back</button>'
        );
      }
      annotateFlowResult();
    };
  })();

  // Styles for new frontend features (kept here so they survive index.html regeneration).
  function injectStyles() {
    if (document.getElementById('nura-app-styles')) return;
    const style = document.createElement('style');
    style.id = 'nura-app-styles';
    style.textContent = `
.disease-image{display:block;width:100%;height:auto;border-radius:8px;border:0.5px solid var(--border)}
@media (min-width:681px){header>nav{position:absolute;left:50%;transform:translateX(-50%)}}

/* ── global polish ── */
*{-webkit-tap-highlight-color:transparent}
body{overscroll-behavior-y:none}
:focus-visible{outline:1.5px solid var(--gold);outline-offset:2px;border-radius:4px}
*::-webkit-scrollbar{width:8px;height:8px}
*::-webkit-scrollbar-thumb{background:var(--border-hover);border-radius:4px}
*::-webkit-scrollbar-track{background:transparent}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}

/* ── drug-card → EDA registry reference chip ── */
.drug-name{display:flex;align-items:baseline;justify-content:space-between;gap:0.6rem;flex-wrap:wrap}
.drug-db-btn{flex-shrink:0;font-family:'Inter',sans-serif;font-size:0.56rem;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:var(--gold);background:rgba(var(--gold-rgb),0.07);border:1px solid rgba(var(--gold-rgb),0.35);border-radius:12px;padding:2px 9px;cursor:pointer;white-space:nowrap;line-height:1.6;transition:background .15s,transform .15s}
.drug-db-btn:hover{background:rgba(var(--gold-rgb),0.16)}
.drug-db-btn:active{transform:scale(.95)}

/* ── Simple Procedures page ── */
#procedures-page{padding-top:56px;min-height:100vh}
@media(max-width:680px){#procedures-page{padding-top:96px}}
.proc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));align-items:start;gap:1.1rem;max-width:900px;margin:0 auto;padding:1.6rem 2rem 3.5rem}
@media(max-width:680px){.proc-grid{grid-template-columns:1fr;padding:1.2rem 1rem 3rem}}
.proc-card{display:block;background:var(--surface2);border:0.5px solid var(--border);border-radius:12px;overflow:hidden;text-decoration:none;color:inherit;transition:border-color .2s,transform .2s,box-shadow .2s}
.proc-card:hover{border-color:var(--gold);transform:translateY(-3px);box-shadow:0 12px 32px var(--shadow)}
.proc-card:active{transform:scale(.985)}
/* background-COLOR (not the gradient shorthand) so it still shows when the
   inline YouTube thumbnail URL fails to load — i.e. offline in the APK. */
.proc-thumb{position:relative;aspect-ratio:16/9;background-color:var(--surface);background-size:cover;background-position:center;border-bottom:0.5px solid var(--border)}
.proc-thumb::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(0,0,0,.4))}
.proc-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2}
.proc-play span{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:rgba(0,0,0,.55);border:1.5px solid rgba(255,255,255,.85);backdrop-filter:blur(3px);transition:transform .2s,background .2s}
.proc-card:hover .proc-play span{transform:scale(1.12);background:rgba(var(--gold-rgb),.85)}
.proc-play svg{width:17px;height:17px;fill:#fff;margin-left:3px}
.proc-body{padding:0.95rem 1.05rem 1.15rem}
.proc-title{font-family:'Manrope',sans-serif;font-size:1.18rem;color:var(--text)}
.proc-tag{display:inline-block;font-size:0.58rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);border:1px solid rgba(var(--gold-rgb),0.35);background:rgba(var(--gold-rgb),0.07);border-radius:10px;padding:1px 8px;margin:0.4rem 0 0.45rem}
.proc-desc{font-size:0.74rem;color:var(--text-muted);line-height:1.55}
/* offline step-by-step guide (collapsed by default) */
.proc-thumb-link{display:block;text-decoration:none}
.proc-steps-btn{display:flex;align-items:center;gap:0.45rem;width:100%;margin-top:0.85rem;padding:0.5rem 0.7rem;font-family:'Inter',sans-serif;font-size:0.66rem;letter-spacing:0.06em;text-transform:uppercase;font-weight:600;color:var(--gold);background:rgba(var(--gold-rgb),0.07);border:1px solid rgba(var(--gold-rgb),0.32);border-radius:8px;cursor:pointer;transition:background .15s}
.proc-steps-btn:hover{background:rgba(var(--gold-rgb),0.15)}
.proc-steps-btn:active{transform:scale(.98)}
.proc-steps-btn svg{width:13px;height:13px;flex-shrink:0}
.proc-caret{margin-left:auto;font-size:0.7rem;transition:transform .22s}
.proc-steps-btn.open .proc-caret{transform:rotate(180deg)}
.proc-steps{display:none;margin:0.9rem 0 0;padding:0 0 0 1.15rem;font-size:0.75rem;line-height:1.65;color:var(--text-muted)}
.proc-steps.open{display:block;animation:nuraBoxIn .3s ease}
.proc-steps li{margin-bottom:0.6rem;padding-left:0.15rem}
.proc-steps li::marker{color:var(--gold);font-weight:600;font-size:0.72rem}
.proc-steps strong{color:var(--text);font-weight:600}

/* ── inline drug-name links in pathway results ── */
.drug-db-link{color:var(--gold);font-weight:600;cursor:pointer;border-bottom:1px dashed rgba(var(--gold-rgb),0.55);white-space:nowrap;transition:background .15s}
.drug-db-link:hover{background:rgba(var(--gold-rgb),0.12)}

/* ── EDA registry rows in the Drugs overlay ── */
.tradrugs-status{padding:0.55rem 1.4rem;font-size:0.68rem;color:var(--text-dim);border-bottom:0.5px solid var(--border);letter-spacing:0.02em}
.tradrug-ar{font-size:0.74rem;color:var(--text-dim);margin-top:1px;text-align:left}
.tradrug-mfr{display:block;font-size:0.62rem;font-style:normal;color:var(--text-dim);margin-top:2px;letter-spacing:0.02em}
.tradrug-price{color:var(--gold);font-weight:600;white-space:nowrap}
.tradrug-route{display:block;font-size:0.6rem;color:var(--text-dim);margin-top:2px;letter-spacing:0.04em}
.tradrugs-note{padding:0.7rem 1.4rem 1rem;font-size:0.66rem;color:var(--text-dim);text-align:center}

/* ── dosage-form color coding ── */
.form-badge{display:inline-block;font-size:0.56rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;padding:1px 7px;border-radius:9px;border:1px solid;white-space:nowrap;line-height:1.5}
.tradrug-dose .form-badge{display:block;width:fit-content;margin-left:auto;margin-top:3px}
.tradrugs-legend{display:flex;flex-wrap:wrap;gap:5px;padding:0.55rem 1.4rem;border-bottom:0.5px solid var(--border)}
.tradrug-row{border-left:3px solid transparent}
/* Palette avoids blue/cyan — they clash with the light-blue theme background. */
.fb-inj{color:#cf5050;background:rgba(207,80,80,0.1);border-color:rgba(207,80,80,0.35)}
.fb-tab{color:#6b6058;background:rgba(107,96,88,0.12);border-color:rgba(107,96,88,0.4)}
.fb-liq{color:#c9822a;background:rgba(201,130,42,0.1);border-color:rgba(201,130,42,0.35)}
.fb-eff{color:#2f9e80;background:rgba(47,158,128,0.1);border-color:rgba(47,158,128,0.35)}
.fb-top{color:#4f9e5f;background:rgba(79,158,95,0.1);border-color:rgba(79,158,95,0.35)}
.fb-spr{color:#8a6cc9;background:rgba(138,108,201,0.1);border-color:rgba(138,108,201,0.35)}
.fb-eye{color:#a24d9e;background:rgba(162,77,158,0.1);border-color:rgba(162,77,158,0.35)}
.fb-sup{color:#c65478;background:rgba(198,84,120,0.1);border-color:rgba(198,84,120,0.35)}
.fb-row-inj{border-left-color:#cf5050}
.fb-row-tab{border-left-color:#6b6058}
.fb-row-liq{border-left-color:#c9822a}
.fb-row-eff{border-left-color:#2f9e80}
.fb-row-top{border-left-color:#4f9e5f}
.fb-row-spr{border-left-color:#8a6cc9}
.fb-row-eye{border-left-color:#a24d9e}
.fb-row-sup{border-left-color:#c65478}
/* dosage-form filter chips */
.tradrugs-filters{display:flex;flex-wrap:wrap;gap:6px;padding:0.6rem 1.4rem;border-bottom:0.5px solid var(--border);background:var(--surface2);flex-shrink:0}
.drug-filter-chip{font-family:'Inter',sans-serif;font-size:0.68rem;letter-spacing:0.03em;padding:0.3rem 0.8rem;border-radius:20px;border:0.5px solid var(--border);background:transparent;color:var(--text-muted);cursor:pointer;transition:all 0.15s;white-space:nowrap}
.drug-filter-chip:hover{border-color:var(--border-hover);color:var(--text)}
.drug-filter-chip.active{background:var(--gold);border-color:var(--gold);color:var(--surface);font-weight:600}

/* ── therapeutic-use color coding ── */
.tradrug-use{display:block;font-size:0.64rem;font-style:normal;font-weight:600;letter-spacing:0.03em;color:var(--text-dim);margin-top:2px}
.tradrug-ind{font-size:0.68rem;color:var(--text-dim);margin-top:1px}
.tradrugs-legend-uses{padding-top:0}
.use-chip{font-size:0.6rem;font-weight:600;letter-spacing:0.03em;white-space:nowrap}
.uc-abx{color:#c04b4b}
.uc-cvs{color:#b34a68}
.uc-cns{color:#8a6cc9}
.uc-git{color:#c9822a}
.uc-resp{color:#3a8f82}
.uc-pain{color:#b8563a}
.uc-endo{color:#2f9e80}
.uc-vit{color:#4f9e5f}
.uc-derm{color:#96903a}
.uc-alg{color:#c977b5}
.uc-onc{color:#7a4fa0}

/* breathing hero orb */
@keyframes nuraOrb{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.07)}}
.hero-orb{animation:nuraOrb 9s ease-in-out infinite}

/* content choreography — title, alerts, then boxes cascade in when a condition opens */
@keyframes nuraBoxIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.disease-panel.active .disease-name{animation:nuraBoxIn .32s ease backwards}
.disease-panel.active .disease-tags{animation:nuraBoxIn .32s ease .04s backwards}
.disease-panel.active .alert-box{animation:nuraBoxIn .36s cubic-bezier(.2,.7,.3,1) .07s backwards}
.disease-panel.active .mgmt-box{animation:nuraBoxIn .42s cubic-bezier(.2,.7,.3,1) backwards}
.disease-panel.active .mgmt-box:nth-child(1){animation-delay:.08s}
.disease-panel.active .mgmt-box:nth-child(2){animation-delay:.13s}
.disease-panel.active .mgmt-box:nth-child(3){animation-delay:.18s}
.disease-panel.active .mgmt-box:nth-child(4){animation-delay:.23s}
.disease-panel.active .mgmt-box:nth-child(5){animation-delay:.28s}
.disease-panel.active .mgmt-box:nth-child(6){animation-delay:.33s}

/* alerts read as flags — stronger left accent */
.alert-box{border-left-width:3px;border-left-style:solid}

/* search match highlight */
mark.nura-hl{background:rgba(var(--gold-rgb),0.18);color:var(--gold);border-radius:3px;padding:0 1px}

/* WHO CVD risk chart (MENA) — focused mini grid + full reference chart */
.who-mini-cap{font-size:0.72rem;color:var(--text-muted);margin:1rem 0 0.4rem}
.who-mini{border-collapse:collapse;font-size:0.7rem;width:100%}
.who-mini th{background:var(--surface2);color:var(--text-muted);font-weight:500;padding:4px 5px;border:1px solid var(--border);white-space:nowrap}
.who-mini td{border:1px solid var(--border);padding:5px 4px;text-align:center;font-weight:600}
.who-mini td.sel{outline:3px solid var(--text);outline-offset:-3px;box-shadow:0 0 0 2px var(--surface) inset}
#who-cvd-chart{overflow-x:auto;margin-top:0.8rem;-webkit-overflow-scrolling:touch}
.who-chart-head{font-family:'Manrope',sans-serif;font-size:1.1rem;color:var(--text);margin-bottom:0.3rem}
.who-legend{display:flex;flex-wrap:wrap;gap:0.7rem;font-size:0.66rem;color:var(--text-muted);margin:0.4rem 0 0.8rem}
.who-legend span{display:inline-flex;align-items:center;gap:0.35rem}
.who-legend i{width:13px;height:13px;border-radius:2px;display:inline-block}
.who-tbl-title{font-size:0.66rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);margin:0.9rem 0 0.3rem}
.who-tbl{border-collapse:collapse;font-size:0.6rem}
.who-tbl th{background:var(--surface2);color:var(--text-muted);font-weight:500;padding:3px 4px;border:1px solid var(--border);white-space:nowrap}
.who-tbl td{border:1px solid var(--border);padding:3px 5px;text-align:center;font-weight:600;min-width:20px}
.who-tbl td.who-age{writing-mode:vertical-rl;transform:rotate(180deg);background:var(--surface2);color:var(--text);font-size:0.62rem;letter-spacing:0.04em}
.who-tbl td.who-sbp{background:var(--surface2);color:var(--text-muted);white-space:nowrap;font-weight:500}

/* recently-viewed condition chips (sidebar / conditions sheet) */
#nura-recent{padding:0 0.75rem 0.45rem}
#nura-recent .nura-recent-label{font-size:0.6rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--text-dim);padding:0.15rem 0.35rem 0.35rem;display:flex;align-items:center;gap:0.35rem}
#nura-recent .nura-recent-label svg{width:11px;height:11px;opacity:0.7}
#nura-recent .nura-recent-row{display:flex;gap:0.4rem;overflow-x:auto;scrollbar-width:none;padding-bottom:0.15rem}
#nura-recent .nura-recent-row::-webkit-scrollbar{display:none}
.nura-recent-chip{flex-shrink:0;max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:var(--surface2);border:0.5px solid var(--border);border-radius:16px;padding:0.32rem 0.8rem;font-family:'Inter',sans-serif;font-size:0.72rem;color:var(--text-muted);cursor:pointer;transition:color .15s,border-color .15s,transform .15s}
.nura-recent-chip:hover{color:var(--gold);border-color:var(--border-hover)}
.nura-recent-chip:active{transform:scale(.96)}

/* score result springs in */
@keyframes nuraResultIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.score-result.show{animation:nuraResultIn .35s cubic-bezier(.2,.8,.3,1.1)}

/* staggered home-card entrance */
@keyframes nuraCardIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.choice-grid .choice-card{animation:nuraCardIn .55s cubic-bezier(.2,.7,.3,1) backwards}
.choice-grid .choice-card:nth-child(1){animation-delay:.06s}
.choice-grid .choice-card:nth-child(2){animation-delay:.12s}
.choice-grid .choice-card:nth-child(3){animation-delay:.18s}
.choice-grid .choice-card:nth-child(4){animation-delay:.24s}
.choice-grid .choice-card:nth-child(5){animation-delay:.30s}

/* tactile press feedback */
.choice-card:active{transform:scale(.985)}
.disease-btn:active,.mgmt-tab:active,.score-tab:active,.flow-path-card:active,.icon-btn:active{transform:scale(.97)}
.calc-btn:active{transform:scale(.97)}

/* ── mobile app chrome (bottom nav + conditions sheet) ── */
#nura-bottomnav{display:none}
#nura-conditions-btn{display:none}
#nura-sheet-backdrop{display:none}

@media (max-width:${CHROME_BP}px){
  /* compact single-row header — primary nav moves to the bottom bar */
  header{flex-wrap:nowrap;height:calc(56px + env(safe-area-inset-top));min-height:0;padding:env(safe-area-inset-top) 1rem 0}
  header>nav{display:none}
  /* collapse the 230px sidebar column — it becomes the slide-up sheet, so the
     grid must not reserve a gap for it (matters on wide tablets in app mode) */
  .mgmt-layout{display:block}
  #home-page,#scores-page,#mgmt-page,#approach-page,#procedures-page{padding-top:calc(56px + env(safe-area-inset-top))}
  .page{padding-bottom:calc(72px + env(safe-area-inset-bottom))}
  #home-hero{min-height:calc(100vh - 132px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}

  #nura-bottomnav{position:fixed;left:0;right:0;bottom:0;z-index:420;display:flex;align-items:stretch;justify-content:space-around;background:var(--header-bg);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:0.5px solid var(--border);padding:0.4rem 0.25rem calc(0.45rem + env(safe-area-inset-bottom));box-shadow:0 -8px 28px var(--shadow)}
  .bnav-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;color:var(--text-dim);font-family:'Inter',sans-serif;font-size:0.56rem;letter-spacing:0.08em;text-transform:uppercase;padding:0.25rem 0;cursor:pointer;transition:color .2s,transform .15s;position:relative}
  .bnav-btn svg{width:19px;height:19px}
  .bnav-btn:active{transform:scale(.92)}
  .bnav-btn.active{color:var(--gold)}
  .bnav-btn.active::before{content:'';position:absolute;top:-0.45rem;left:50%;transform:translateX(-50%);width:18px;height:2px;border-radius:2px;background:var(--gold)}

  /* the Drugs tab replaces the floating FAB */
  #tradrugs-fab{display:none}

  /* conditions list becomes a slide-up bottom sheet */
  .mgmt-sidebar{position:fixed!important;left:0;right:0;bottom:0;top:auto!important;z-index:480;height:auto!important;max-height:76vh;border-radius:18px 18px 0 0;border:0.5px solid var(--border-hover);border-bottom:none;transform:translateY(103%);transition:transform .32s cubic-bezier(.3,.8,.3,1);box-shadow:0 -24px 60px rgba(0,0,0,.35);padding-bottom:calc(0.75rem + env(safe-area-inset-bottom));overflow-y:auto}
  .mgmt-sidebar.sheet-open{transform:translateY(0)}
  .mgmt-sidebar::before{content:'';display:block;width:40px;height:4px;border-radius:2px;background:var(--border-hover);margin:0.25rem auto 0.6rem}
  #nura-sheet-backdrop{display:block;position:fixed;inset:0;z-index:470;background:rgba(0,0,0,.45);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .3s}
  #nura-sheet-backdrop.show{opacity:1;pointer-events:auto}
  #nura-conditions-btn{position:fixed;bottom:calc(76px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:430;display:inline-flex;align-items:center;gap:0.45rem;background:linear-gradient(135deg,var(--gold-dark),var(--gold));color:var(--deep);padding:0.6rem 1.25rem;border-radius:24px;border:none;font-family:'Inter',sans-serif;font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer;white-space:nowrap}
  #nura-conditions-btn:active{transform:translateX(-50%) scale(.96)}
  #nura-conditions-btn svg{width:13px;height:13px}
  .mgmt-main{padding-bottom:7.5rem}

  /* keep search + category tabs pinned ABOVE the scrolling condition list — the
     high z-index + opaque background stop disease buttons painting over them */
  .mgmt-sidebar .search-wrap{position:sticky;top:0;z-index:30;background:var(--sidebar-bg)}
  .mgmt-sidebar .mgmt-tabs{position:sticky;top:51px;z-index:30;background:var(--sidebar-bg);margin-bottom:0}
  .mgmt-sidebar #sidebar-sections,.mgmt-sidebar #nura-recent{position:relative;z-index:1}

  /* desktop-only keyboard hints */
  .hero-search-kbd{display:none}

  /* roomier touch targets in the sheet */
  .disease-btn{padding:0.68rem 1.1rem}
  .mgmt-tab{padding:0.55rem 0.25rem}

  /* bottom-nav icon pop on tab switch */
  .bnav-btn svg{transition:transform .2s}
  @keyframes nuraNavPop{0%{transform:scale(1)}45%{transform:scale(1.22)}100%{transform:scale(1)}}
  .bnav-btn.active svg{animation:nuraNavPop .32s ease}

  /* conditions sheet — finger-follow drag + contained scroll */
  .mgmt-sidebar{overscroll-behavior:contain;touch-action:pan-y}
  .mgmt-sidebar.dragging{transition:none}

  /* global search becomes a full-screen sheet */
  #search-overlay{padding-top:0;align-items:stretch}
  @keyframes nuraSearchIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  .search-modal{width:100vw;max-width:none;height:100%;max-height:none;border-radius:0;border:none;padding-top:env(safe-area-inset-top);animation:nuraSearchIn .26s cubic-bezier(.2,.8,.3,1)}
  .search-results{max-height:none;flex:1;overscroll-behavior:contain;padding-bottom:calc(1rem + env(safe-area-inset-bottom))}
  #global-search-input{font-size:1rem}

  /* drugs table becomes a slide-up bottom sheet */
  #tradrugs-overlay{padding-top:0;align-items:flex-end}
  @keyframes nuraSheetUp{from{transform:translateY(48px);opacity:.5}to{transform:none;opacity:1}}
  .tradrugs-panel{width:100vw;max-height:88vh;border-radius:18px 18px 0 0;border-bottom:none;animation:nuraSheetUp .3s cubic-bezier(.3,.8,.3,1)}
  .tradrugs-panel::before{content:'';display:block;width:40px;height:4px;border-radius:2px;background:var(--border-hover);margin:0.5rem auto 0}
  .tradrugs-header{flex-wrap:wrap;row-gap:0.55rem;padding:0.75rem 1rem}
  #tradrugs-search{flex:1 1 100%;order:3;font-size:1rem;padding:0.55rem 0.85rem}
  .tradrugs-body{overscroll-behavior:contain;padding-bottom:calc(0.75rem + env(safe-area-inset-bottom))}
  .tradrug-row{padding:0.55rem 1rem}
  .tradrugs-col-heads{padding:0.35rem 1rem}

  /* score tabs stay reachable while scrolling a long calculator */
  .scores-tabs{position:sticky;top:calc(56px + env(safe-area-inset-top));z-index:90;background:var(--deep)}

  /* drugs sheet — finger-follow drag like the conditions sheet */
  .tradrugs-panel{transition:transform .28s cubic-bezier(.3,.8,.3,1)}
  .tradrugs-panel.dragging{transition:none}

  /* reading progress — thin gold bar under the header on long protocols */
  #nura-progress{position:fixed;top:calc(56px + env(safe-area-inset-top));left:0;height:2px;width:0;z-index:419;background:linear-gradient(90deg,var(--gold-dark),var(--gold));opacity:0;transition:opacity .3s;pointer-events:none}
  #nura-progress.on{opacity:1}
}` + (IS_NATIVE ? `
/* hide the scrollbar inside the native app — content still scrolls, no visible bar */
*{scrollbar-width:none!important;-ms-overflow-style:none!important}
*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
` : '');
    document.head.appendChild(style);
  }

  // ── NycheKit identity + tool-first home ───────────────────────────────
  // Loaded after the feature styles so it wins the cascade. Palette lives in
  // index.html (:root[data-theme]); this layer sets type, shape and the home.
  function injectBrandStyles() {
    if (document.getElementById('nk-brand-styles')) return;
    const style = document.createElement('style');
    style.id = 'nk-brand-styles';
    style.textContent = `
body{font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased;font-feature-settings:'cv11','ss01'}
/* type: confident sans headings, no italic serif flourishes */
.page-title,.disease-name,.score-card-title,.flow-path-title,.choice-card h2{font-family:'Manrope',sans-serif;font-weight:700;letter-spacing:-0.02em}
.page-title{font-size:1.9rem}
.disease-name{font-size:1.85rem}
.score-card-title{font-size:1.2rem}
.score-result-num{font-family:'Manrope',sans-serif;font-weight:800;letter-spacing:-0.03em}
.drug-name{font-family:'Manrope',sans-serif;font-weight:700;font-size:0.98rem}
.page-title em,.disease-name em,.score-card-title em,h1 em,h2 em{font-style:normal;color:var(--gold)}
/* header + logo */
header{border-bottom:1px solid var(--border)}
/* Signal logo: outlined wordmark, ink (or paper in dark) with the highlighter y */
.logo{color:#0B0B0B;--nk-kit-ink:#55565C;line-height:0}
:root[data-theme="dark"] .logo{color:#FFFFFF;--nk-kit-ink:#C3CEFF}
.nk-logo{height:30px;width:auto;display:block}
.nav-btn{border-radius:999px;text-transform:none;letter-spacing:0;font-size:0.84rem;font-weight:500;padding:0.42rem 0.9rem;border:none}
.nav-btn:hover{background:var(--surface2)}
.nav-btn.active{background:rgba(var(--gold-rgb),0.12);color:var(--gold)}
.icon-btn{border-radius:10px;font-size:0.8rem;font-weight:500;padding:0.42rem 0.75rem;border:1px solid var(--border);background:var(--surface)}
.back-btn{border-radius:10px;text-transform:none;letter-spacing:0;font-size:0.8rem;font-weight:500;border:1px solid var(--border)}
/* surfaces: softer radius, real borders, quiet shadow */
.score-card,.mgmt-box,.alert-box,.flow-path-card,.proc-card,.drug-card{border-radius:14px}
.score-card,.mgmt-box{box-shadow:0 1px 2px var(--shadow)}
.score-tab,.mgmt-tab{border-radius:999px;text-transform:none;letter-spacing:0;font-weight:500}
.calc-btn{background:var(--gold);color:var(--deep);border:none;border-radius:12px;font-weight:600;letter-spacing:0;text-transform:none}
.calc-btn:hover{background:var(--gold-dark);color:var(--deep)}
input,select{border-radius:10px}
.search-modal{border-radius:18px}
.search-result-cat{border-radius:999px;letter-spacing:0.04em;font-weight:600}
.cat-peds{background:var(--peds-bg);color:var(--peds)}
.cat-adult{background:rgba(var(--gold-rgb),0.1);color:var(--gold)}

/* ── tool-first home ── */
#home-hero.nk-home{min-height:0;display:block;text-align:left;max-width:1100px;margin:0 auto;padding:2.2rem 1.75rem 3rem;overflow:visible}
.nk-greet{font-size:0.78rem;font-weight:600;color:var(--gold);margin-bottom:0.3rem}
.nk-title{font-family:'Manrope',sans-serif;font-weight:800;font-size:clamp(1.55rem,3.6vw,2.3rem);letter-spacing:-0.03em;line-height:1.15;color:var(--text);margin-bottom:1.2rem}
.nk-search{width:100%;display:flex;align-items:center;gap:0.8rem;height:56px;padding:0 1.1rem;background:var(--surface);border:1px solid var(--border);border-radius:16px;color:var(--text-dim);cursor:text;font:inherit;text-align:left;box-shadow:0 6px 24px var(--shadow);transition:border-color .2s,box-shadow .2s}
.nk-search:hover{border-color:var(--border-hover);box-shadow:0 8px 30px rgba(var(--gold-rgb),0.14)}
.nk-search svg{color:var(--gold);flex-shrink:0}
.nk-search-ph{flex:1;font-size:0.98rem;color:var(--text-dim)}
.nk-block{margin-top:1.7rem}
.nk-label{font-size:0.72rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted);margin-bottom:0.7rem}
.nk-quick,.nk-recent{display:flex;gap:0.5rem;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px;margin:0 -2px}
.nk-quick::-webkit-scrollbar,.nk-recent::-webkit-scrollbar{display:none}
.nk-chip{flex-shrink:0;display:inline-flex;align-items:center;gap:0.45rem;height:38px;padding:0 0.95rem;border-radius:999px;background:var(--surface);border:1px solid var(--border);color:var(--text);font-family:'Manrope',sans-serif;font-weight:600;font-size:0.84rem;cursor:pointer;white-space:nowrap;transition:border-color .2s,background .2s,transform .12s}
.nk-chip:hover{border-color:var(--border-hover);background:rgba(var(--gold-rgb),0.05)}
.nk-chip:active{transform:scale(.96)}
.nk-chip i{width:7px;height:7px;border-radius:50%;background:var(--nk-c,var(--gold));flex-shrink:0}
.nk-chip[data-cat="peds"]{--nk-c:var(--peds)}
.nk-chip[data-cat="emergency"]{--nk-c:var(--emergency)}
.choice-grid.nk-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0.8rem;max-width:none}
.choice-card.nk-tile{--nk-c:var(--gold);display:flex;flex-direction:column;gap:0.75rem;padding:1.05rem;border-radius:18px;border:1px solid var(--border);background:var(--surface);min-height:150px;text-decoration:none;color:inherit;overflow:hidden}
.choice-card.nk-tile::before{display:none}
.choice-card.nk-tile:hover{border-color:color-mix(in srgb,var(--nk-c) 45%,transparent);transform:translateY(-2px);box-shadow:0 10px 30px var(--shadow)}
.nk-tile-icon{width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:var(--nk-c);background:color-mix(in srgb,var(--nk-c) 12%,transparent)}
.nk-tile-body{flex:1}
.choice-card.nk-tile h2{font-size:1.05rem;margin:0 0 0.15rem;color:var(--text)}
.choice-card.nk-tile p{font-size:0.8rem;color:var(--text-muted);line-height:1.4;font-weight:400}
.choice-card.nk-tile .pill-badge{align-self:flex-start;margin:0;border:none;border-radius:999px;text-transform:none;letter-spacing:0;font-size:0.72rem;font-weight:600;padding:0.22rem 0.6rem;color:var(--nk-c);background:color-mix(in srgb,var(--nk-c) 10%,transparent)}
.nk-t-peds{--nk-c:var(--peds)!important}
.nk-t-em{--nk-c:var(--emergency)!important}
.nk-t-drugs{--nk-c:#C2410C!important}
.nk-t-approach{--nk-c:#4F46E5!important}
.nk-t-proc{--nk-c:#0E7490!important}
:root[data-theme="dark"] .nk-t-drugs{--nk-c:#FB923C!important}
:root[data-theme="dark"] .nk-t-approach{--nk-c:#818CF8!important}
:root[data-theme="dark"] .nk-t-proc{--nk-c:#67E8F9!important}
.choice-grid .choice-card:nth-child(6){animation-delay:.36s}
.choice-grid .choice-card:nth-child(7){animation-delay:.42s}
.nk-home .attribution{margin-top:2.5rem;max-width:none;text-align:left;border-top:1px solid var(--border)}
.nk-home .attribution-contact{letter-spacing:0;font-size:0.74rem;line-height:1.5}
@media (max-width:${CHROME_BP}px){
  #home-hero.nk-home{min-height:0;padding:1.2rem 1rem 1.5rem}
  .nk-title{margin-bottom:0.9rem}
  .nk-search{height:52px;border-radius:14px}
  .nk-block{margin-top:1.35rem}
  .choice-grid.nk-tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:0.6rem}
  .choice-card.nk-tile{min-height:132px;padding:0.9rem;border-radius:16px;gap:0.55rem}
  .nk-tile-icon{width:38px;height:38px;border-radius:12px}
  .choice-card.nk-tile p{font-size:0.74rem}
  .bnav-btn{text-transform:none;letter-spacing:0;font-size:0.66rem;font-weight:500}
  .nk-logo{height:27px}
}

/* ── Conditions: index ── */
#mgmt-page>.page-header{display:none}
#mgmt-page:not(.nk-detail) .mgmt-layout{display:none}
#mgmt-page.nk-detail #nk-cond-index{display:none}
#nk-cond-index{max-width:1100px;margin:0 auto;padding:1.8rem 1.75rem 3rem}
.nk-ci-title{font-family:'Manrope',sans-serif;font-weight:800;font-size:clamp(1.6rem,3.4vw,2.2rem);letter-spacing:-0.03em;color:var(--text)}
.nk-ci-sub{font-size:0.86rem;color:var(--text-muted);margin:0.2rem 0 1rem}
.nk-ci-search,.nk-dh-search{display:flex;align-items:center;gap:0.7rem;height:50px;padding:0 1rem;background:var(--surface);border:1px solid var(--border);border-radius:14px;color:var(--gold);transition:border-color .2s,box-shadow .2s;cursor:text}
.nk-ci-search:focus-within,.nk-dh-search:focus-within{border-color:var(--border-hover);box-shadow:0 0 0 4px rgba(var(--gold-rgb),0.1)}
.nk-ci-search svg,.nk-dh-search svg{width:18px;height:18px;flex-shrink:0}
.nk-ci-search input,.nk-dh-search input{flex:1;min-width:0;border:none;outline:none;background:transparent;color:var(--text);font:inherit;font-size:0.98rem;height:100%;padding:0;border-radius:0}
.nk-ci-search input::placeholder,.nk-dh-search input::placeholder{color:var(--text-dim)}
.nk-seg{display:flex;gap:4px;padding:4px;margin-top:0.8rem;background:var(--surface2);border-radius:13px;transition:opacity .2s}
.nk-seg.dim{opacity:.45}
.nk-seg-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:0.4rem;height:38px;border:none;border-radius:10px;background:transparent;color:var(--text-muted);font-family:'Manrope',sans-serif;font-weight:700;font-size:0.86rem;cursor:pointer;transition:background .2s,color .2s}
.nk-seg-btn span{font-family:'Inter',sans-serif;font-weight:600;font-size:0.7rem;padding:1px 7px;border-radius:999px;background:var(--surface3);color:var(--text-muted)}
.nk-seg-btn.active{background:var(--surface);color:var(--text);box-shadow:0 1px 3px var(--shadow)}
.nk-seg-btn.active span{background:rgba(var(--gold-rgb),0.14);color:var(--gold)}
.nk-seg-btn[data-cat="emergency"].active span{background:var(--emergency-bg);color:var(--emergency)}
.nk-seg-btn[data-cat="peds"].active span{background:var(--peds-bg);color:var(--peds)}
.nk-ci-body{margin-top:1.4rem}
.nk-ci-recent{margin-bottom:1.2rem}
.nk-groups{columns:2 380px;column-gap:1rem}
.nk-group{break-inside:avoid;margin-bottom:1rem;background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;--nk-c:var(--gold)}
.nk-cat-peds .nk-group{--nk-c:var(--peds)}
.nk-cat-emergency .nk-group{--nk-c:var(--emergency)}
.nk-group-head{display:flex;align-items:center;gap:0.65rem;padding:0.85rem 1rem 0.6rem}
.nk-group-icon{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:var(--nk-c);background:color-mix(in srgb,var(--nk-c) 12%,transparent);flex-shrink:0}
.nk-group-icon svg{width:18px;height:18px}
.nk-group-name{flex:1;font-family:'Manrope',sans-serif;font-weight:800;font-size:0.98rem;color:var(--text);letter-spacing:-0.01em}
.nk-group-count{font-size:0.72rem;font-weight:600;color:var(--text-dim)}
.nk-group-list{display:flex;flex-direction:column}
.nk-ci-results .nk-group-list{background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden}
.nk-cond-row{display:flex;align-items:center;gap:0.7rem;width:100%;min-height:56px;padding:0.6rem 1rem;border:none;border-top:1px solid var(--border);background:transparent;color:var(--text);text-align:left;font:inherit;cursor:pointer;transition:background .15s}
.nk-group-list .nk-cond-row:first-child{border-top-color:transparent}
.nk-ci-results .nk-cond-row:first-child{border-top:none}
.nk-cond-row:hover{background:color-mix(in srgb,var(--nk-c,var(--gold)) 6%,transparent)}
.nk-cond-row:active{background:color-mix(in srgb,var(--nk-c,var(--gold)) 10%,transparent)}
.nk-cond-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.nk-cond-name{font-family:'Manrope',sans-serif;font-weight:700;font-size:0.92rem;line-height:1.3}
.nk-cond-sum{font-size:0.76rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nk-cond-sub{flex-shrink:0;max-width:34%;font-size:0.66rem;font-weight:600;color:var(--text-dim);background:var(--surface2);border-radius:999px;padding:2px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nk-cond-thumb{width:38px;height:38px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid var(--border)}
.nk-cond-chev{width:16px;height:16px;color:var(--text-dim);flex-shrink:0}
.nk-ci-recent .nk-chip.nk-cond-row{width:auto;min-height:0;border:1px solid var(--border);padding:0 0.95rem}
.nk-empty{padding:2.5rem 1rem;text-align:center;color:var(--text-muted);font-size:0.88rem}

/* ── Conditions: detail ── */
#mgmt-page.nk-detail .mgmt-layout{display:block}
@media (min-width:${CHROME_BP + 1}px){#mgmt-page .mgmt-sidebar{display:none}}
#mgmt-page.nk-detail .mgmt-main{max-width:1100px;margin:0 auto;padding-top:1.2rem}
#nk-detail-bar{display:flex;align-items:center;gap:0.8rem;margin-bottom:1.1rem;flex-wrap:wrap}
.nk-back{display:inline-flex;align-items:center;gap:0.3rem;height:36px;padding:0 0.85rem 0 0.55rem;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit;font-size:0.82rem;font-weight:600;cursor:pointer}
.nk-back svg{width:17px;height:17px;color:var(--gold)}
.nk-back:hover{border-color:var(--border-hover)}
.nk-crumb{font-size:0.78rem;color:var(--text-dim);font-weight:500}

/* ── Drugs: full page ── */
#tradrugs-fab{display:none!important}
body.nk-drugs-open{overflow:hidden}
#tradrugs-overlay{top:56px;z-index:95;background:var(--deep);backdrop-filter:none;-webkit-backdrop-filter:none;padding:0;align-items:stretch;justify-content:center}
.tradrugs-panel{width:100%;max-width:920px;height:100%;max-height:none;border:none;border-radius:0;background:transparent;box-shadow:none;animation:fadeIn .25s ease;display:flex;flex-direction:column}
.tradrugs-panel::before{display:none!important}
.tradrugs-header{display:block;padding:1.3rem 1.5rem 0.4rem;border:none;background:transparent}
.nk-dh-top{display:flex;align-items:center;gap:0.6rem;margin-bottom:0.9rem}
.tradrugs-close{width:38px;height:38px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text)}
.tradrugs-header-title{font-family:'Manrope',sans-serif;font-weight:800;font-size:1.6rem;letter-spacing:-0.03em;color:var(--text);line-height:1.1}
.nk-dh-sub{font-size:0.78rem;color:var(--text-muted);margin-top:2px}
#tradrugs-search{flex:1;border:none;background:transparent;padding:0;font-size:0.98rem;width:auto;order:0}
.tradrugs-col-heads{display:none!important}
.tradrugs-filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;background:transparent;border:none;padding:0.55rem 1.5rem 0.7rem;gap:6px}
.tradrugs-filters::-webkit-scrollbar{display:none}
.drug-filter-chip{flex-shrink:0;height:34px;padding:0 0.9rem;border-radius:999px;border:1px solid var(--border);background:var(--surface);font-size:0.8rem;font-weight:500;letter-spacing:0;color:var(--text-muted)}
.drug-filter-chip.active{background:var(--text);border-color:var(--text);color:var(--deep);font-weight:600}
.tradrugs-body{padding:0 1.5rem 2rem;overscroll-behavior:contain}
.nk-dres-head{margin:0.3rem 0 0.6rem}
.nk-drug-list{display:flex;flex-direction:column;gap:0.5rem}
.nk-drug{display:grid;grid-template-columns:1fr auto;column-gap:0.8rem;row-gap:2px;align-items:baseline;width:100%;padding:0.8rem 1rem 0.8rem 1.05rem;border:1px solid var(--border);border-left:4px solid var(--border);border-radius:14px;background:var(--surface);color:var(--text);text-align:left;font:inherit;cursor:pointer;transition:border-color .15s,transform .12s,box-shadow .15s}
.nk-drug:hover{box-shadow:0 6px 20px var(--shadow)}
.nk-drug:active{transform:scale(.99)}
.nk-drug-name{font-family:'Manrope',sans-serif;font-weight:700;font-size:0.95rem;line-height:1.3}
.nk-drug-price{font-family:'Manrope',sans-serif;font-weight:800;font-size:0.92rem;color:var(--gold);white-space:nowrap;text-align:right}
.nk-drug-sci{font-size:0.8rem;color:var(--text-muted);line-height:1.35}
.nk-drug-form{text-align:right}
.nk-drug-form .form-badge{margin:0}
.nk-drug-meta{font-size:0.72rem;color:var(--text-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nk-drug-meta b{font-weight:600}
.nk-drug-ar{font-size:0.78rem;color:var(--text-dim);text-align:right;white-space:nowrap}
.nk-dhome{padding-top:0.6rem}
.nk-dhome .nk-label{margin:1rem 0 0.6rem}
.nk-chip-wrap{display:flex;flex-wrap:wrap;gap:0.45rem}
.nk-dhome-hint{margin-top:1.6rem;font-size:0.82rem;color:var(--text-dim);line-height:1.55;max-width:520px}
/* drug detail sheet */
#nk-drug-sheet{position:fixed;inset:0;z-index:600;pointer-events:none}
.nk-ds-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.45);backdrop-filter:blur(3px);opacity:0;transition:opacity .2s}
.nk-ds-panel{position:absolute;left:50%;top:50%;width:min(600px,94vw);max-height:86vh;overflow-y:auto;transform:translate(-50%,-46%);opacity:0;background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:1.5rem 1.5rem 1.2rem;box-shadow:0 30px 80px rgba(0,0,0,.3);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.3,1)}
#nk-drug-sheet.open{pointer-events:auto}
#nk-drug-sheet.open .nk-ds-backdrop{opacity:1}
#nk-drug-sheet.open .nk-ds-panel{opacity:1;transform:translate(-50%,-50%)}
.nk-ds-close{position:absolute;top:0.9rem;right:0.9rem;width:36px;height:36px;border-radius:50%;border:none;background:var(--surface2);color:var(--text-muted);display:flex;align-items:center;justify-content:center;cursor:pointer}
.nk-ds-close svg{width:18px;height:18px}
.nk-ds-tags{display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;padding-right:2.5rem}
.nk-ds-tags .form-badge{margin:0}
.nk-ds-class{font-size:0.74rem;font-weight:600;color:var(--text-muted)}
.nk-ds-name{font-family:'Manrope',sans-serif;font-weight:800;font-size:1.45rem;letter-spacing:-0.02em;line-height:1.2;color:var(--text);margin:0.6rem 0 0.15rem}
.nk-ds-ar{font-size:0.95rem;color:var(--text-muted);text-align:left}
.nk-ds-price{font-family:'Manrope',sans-serif;font-weight:800;font-size:1.3rem;color:var(--gold);margin-top:0.5rem}
.nk-ds-facts{display:grid;grid-template-columns:auto 1fr;gap:0.55rem 1rem;margin:1.1rem 0 0;padding:1rem;background:var(--surface2);border-radius:14px;font-size:0.84rem}
.nk-ds-facts dt{color:var(--text-dim);font-size:0.76rem;font-weight:600;padding-top:2px}
.nk-ds-facts dd{color:var(--text);display:flex;flex-wrap:wrap;gap:0.35rem}
.nk-ing{background:var(--surface);border:1px solid var(--border);border-radius:999px;padding:1px 9px;font-size:0.8rem}
.nk-ds-alt-head{margin:1.3rem 0 0.2rem}
.nk-ds-note{font-size:0.76rem;color:var(--text-dim);margin-bottom:0.6rem}
.nk-alt-list{display:flex;flex-direction:column;border:1px solid var(--border);border-radius:14px;overflow:hidden}
.nk-alt-list:empty{display:none}
.nk-alt{display:grid;grid-template-columns:1fr auto;gap:2px 0.8rem;align-items:baseline;width:100%;padding:0.7rem 0.95rem;border:none;border-top:1px solid var(--border);background:transparent;color:var(--text);font:inherit;text-align:left;cursor:pointer}
.nk-alt:first-child{border-top:none}
.nk-alt:hover{background:var(--surface2)}
.nk-alt.self{background:rgba(var(--gold-rgb),0.07);cursor:default}
.nk-alt-name{font-weight:600;font-size:0.86rem}
.nk-alt-name em{font-style:normal;font-size:0.66rem;font-weight:700;color:var(--gold);background:rgba(var(--gold-rgb),0.12);border-radius:999px;padding:1px 7px;margin-left:4px;white-space:nowrap}
.nk-alt-price{font-family:'Manrope',sans-serif;font-weight:800;font-size:0.86rem;text-align:right;white-space:nowrap}
.nk-alt-mfr{font-size:0.72rem;color:var(--text-dim)}
.nk-alt-mfr b{color:var(--gold);font-weight:600}
.nk-alt-save,.nk-alt-more{font-size:0.7rem;font-weight:700;text-align:right;white-space:nowrap}
.nk-alt-save{color:#16a34a}
:root[data-theme="dark"] .nk-alt-save{color:#4ade80}
.nk-alt-more{color:var(--text-dim)}

@media (max-width:${CHROME_BP}px){
  #nk-cond-index{padding:1rem 1rem 1.5rem}
  .nk-groups{columns:1}
  .nk-cond-row{min-height:58px;padding:0.6rem 0.9rem}
  .nk-cond-sub{display:none}
  #mgmt-page.nk-detail .mgmt-main{padding-top:0.9rem}
  #tradrugs-overlay{top:calc(56px + env(safe-area-inset-top));bottom:0;padding:0;align-items:stretch}
  .tradrugs-panel{width:100%;max-height:none;border-radius:0;animation:fadeIn .25s ease;padding-bottom:calc(64px + env(safe-area-inset-bottom))}
  .tradrugs-header{padding:1rem 1rem 0.2rem}
  .nk-dh-top{margin-bottom:0.75rem}
  #tradrugs-search{flex:1;font-size:1rem;padding:0}
  .tradrugs-filters{padding:0.5rem 1rem 0.6rem}
  .tradrugs-body{padding:0 1rem 1.2rem}
  .nk-drug{padding:0.7rem 0.85rem 0.7rem 0.9rem}
  .nk-drug-ar{display:none}
  .nk-drug-meta{grid-column:1 / -1}
  .nk-ds-panel{left:0;right:0;top:auto;bottom:0;width:100%;max-height:88vh;border-radius:22px 22px 0 0;transform:translateY(100%);padding:1.3rem 1.1rem calc(1.2rem + env(safe-area-inset-bottom))}
  #nk-drug-sheet.open .nk-ds-panel{transform:none}
}
`;
    document.head.appendChild(style);
  }

  // Calculators most used at the bedside — one tap from home.
  const QUICK_SCORES = ['heart', 'curb65', 'wells-dvt', 'chadsvasc', 'gcs', 'centor', 'bmi', 'insulin'];

  function openScore(tab) {
    const row = SCORES.find((s) => s[2] === tab);
    if (!row) return;
    window.showPage('scores');
    window.switchTab(tab, document.querySelectorAll('.score-tab')[row[3]]);
  }

  function buildHomeDashboard() {
    const greet = document.getElementById('nk-greet');
    if (greet) {
      const hr = new Date().getHours();
      greet.textContent = hr < 5 ? 'On call tonight' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    }
    const quick = document.getElementById('nk-quick');
    if (quick) {
      setHTML(
        quick,
        QUICK_SCORES.map((t) => SCORES.find((s) => s[2] === t))
          .filter(Boolean)
          .map(([name, , tab]) => `<button type="button" class="nk-chip" data-tab="${esc(tab)}"><i></i>${esc(name)}</button>`)
          .join('')
      );
      quick.querySelectorAll('.nk-chip').forEach((c) => {
        c.onclick = () => {
          buzz(8);
          openScore(c.dataset.tab);
        };
      });
    }
  }

  function renderHomeRecents() {
    const block = document.getElementById('nk-recent-block');
    const host = document.getElementById('nk-recent');
    if (!block || !host) return;
    const list = getRecents().filter((x) => (window.__diseaseIndex || {})[x.slug]);
    block.hidden = !list.length;
    setHTML(
      host,
      list
        .map((x) => `<button type="button" class="nk-chip" data-slug="${esc(x.slug)}" data-cat="${esc(x.cat)}"><i></i>${esc(x.name)}</button>`)
        .join('')
    );
    host.querySelectorAll('.nk-chip').forEach((c) => {
      c.onclick = () => {
        buzz(8);
        openCondition(c.dataset.slug, c.dataset.cat, true);
      };
    });
  }

  // ── Conditions: browse index → full-width condition page ──────────────
  // #mgmt/<cat> shows the index for a category; #mgmt/<cat>/<slug> shows one
  // condition. The old sidebar survives only as the mobile quick-switch sheet.
  const COND_CATS = [
    ['adult', 'Adult'],
    ['peds', 'Paediatrics'],
    ['emergency', 'Emergency'],
  ];
  let condTab = 'adult';
  let origSelectDisease = function () {};
  let silentCloseDrugs = function () {};
  let condQuery = '';
  const svgI = (p) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  // Static markup only. Matched against the system name, first hit wins.
  const SYSTEM_ICONS = [
    [/cardi|vascular|lipid/i, '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>'],
    [/respir|airway|breath/i, '<path d="M12 4v8"/><path d="M12 12c-2 0-3-1.5-3-3"/><path d="M12 12c2 0 3-1.5 3-3"/><path d="M8.5 8C6 8 4 11 4 15c0 3 1 5 3 5s3-2 3-4v-5"/><path d="M15.5 8C18 8 20 11 20 15c0 3-1 5-3 5s-3-2-3-4v-5"/>'],
    [/gastro|git|hepat|anorectal|nutrition/i, '<path d="M9 3v4a4 4 0 0 0 4 4h1a5 5 0 0 1 0 10H9a4 4 0 0 1-4-4v-2"/>'],
    [/derm|exanthem/i, '<circle cx="8" cy="9" r="1.5"/><circle cx="15" cy="7" r="1"/><circle cx="16" cy="14" r="1.8"/><circle cx="9" cy="16" r="1"/><rect x="3" y="3" width="18" height="18" rx="5"/>'],
    [/neuro|headache/i, '<path d="M12 5a3 3 0 0 0-5.8-1A3 3 0 0 0 4 9a3 3 0 0 0 0 6 3 3 0 0 0 3 4 3 3 0 0 0 5 1V5z"/><path d="M12 5a3 3 0 0 1 5.8-1A3 3 0 0 1 20 9a3 3 0 0 1 0 6 3 3 0 0 1-3 4 3 3 0 0 1-5 1"/>'],
    [/ophthal|eye/i, '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'],
    [/ent|throat|ear/i, '<path d="M6 8.5a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 17 12.5 19a3 3 0 0 1-5-1"/><path d="M10 9a2 2 0 1 1 4 0c0 1.5-2 2-2 3.5"/>'],
    [/oral|dental/i, '<path d="M7 3c-2 0-4 1.5-4 4.5 0 4 2 5 2.5 9S7 21 8 21s1.5-2 2-4 1-3 2-3 1.5 1 2 3 1 4 2 4 2-1 2.5-4.5S21 11.5 21 7.5C21 4.5 19 3 17 3s-3 1-5 1-3-1-5-1z"/>'],
    [/endocr|diabet|metabol/i, '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'],
    [/haemat|hemat/i, '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>'],
    [/nephro|renal/i, '<path d="M8 3C5 3 3 6 3 10s2 8 5.5 8c2 0 2.5-1.5 2.5-3.5V12c0-1-1-1.5-1-3 0-2 1.5-2.5 1.5-4S10 3 8 3z"/><path d="M16 3c3 0 5 3 5 7s-2 8-5.5 8c-2 0-2.5-1.5-2.5-3.5V12c0-1 1-1.5 1-3 0-2-1.5-2.5-1.5-4S14 3 16 3z"/>'],
    [/infect|parasit/i, '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2 19 19M5 19l2.8-2.8M16.2 7.8 19 5"/>'],
    [/obstet|gyna/i, '<circle cx="12" cy="6" r="3"/><path d="M12 9c-3 0-4 3-4 6h2l1 6h2l1-6h2c0-3-1-6-4-6z"/>'],
    [/neonat/i, '<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.5c.8.6 2.2.6 3 0"/><path d="M7 21c0-3 2.2-5 5-5s5 2 5 5"/>'],
    [/rheum|bone|procedure/i, '<path d="M17 3a2.8 2.8 0 0 1 4 4l-1.5 1.5-1.5-.5L9 17l.5 1.5L8 20a2.8 2.8 0 0 1-4-4l1.5-1.5L7 15l9-9-.5-1.5z"/>'],
  ];
  const DEFAULT_SYS_ICON = '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>';
  function systemIcon(sys) {
    const hit = SYSTEM_ICONS.find(([re]) => re.test(sys));
    return svgI(hit ? hit[1] : DEFAULT_SYS_ICON);
  }
  function mainSystem(sys) {
    return String(sys || 'General').split(' — ')[0].trim() || 'General';
  }
  function subSystem(sys) {
    const p = String(sys || '').split(' — ');
    return p.length > 1 ? p.slice(1).join(' — ') : '';
  }

  function condRowHTML(d, showCat) {
    const sub = showCat ? (COND_CATS.find((c) => c[0] === d.categorySlug) || [0, ''])[1] + ' · ' + mainSystem(d.system) : subSystem(d.system);
    return (
      `<button type="button" class="nk-cond-row" data-slug="${esc(d.slug)}" data-cat="${esc(d.categorySlug)}">` +
      `<span class="nk-cond-text"><span class="nk-cond-name">${esc(d.name)}</span>` +
      (d.summary ? `<span class="nk-cond-sum">${esc(d.summary)}</span>` : '') +
      `</span>` +
      (sub ? `<span class="nk-cond-sub">${esc(sub)}</span>` : '') +
      (d.image ? `<img class="nk-cond-thumb" src="${esc(d.image)}" alt="" loading="lazy">` : '') +
      `<svg class="nk-cond-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>` +
      `</button>`
    );
  }

  function buildConditionIndex(data) {
    const page = document.getElementById('mgmt-page');
    if (!page || document.getElementById('nk-cond-index')) return;
    const idx = document.createElement('div');
    idx.id = 'nk-cond-index';
    const counts = {};
    data.diseases.forEach((d) => (counts[d.categorySlug] = (counts[d.categorySlug] || 0) + 1));
    setHTML(
      idx,
      `<div class="nk-ci-head">
        <h1 class="nk-ci-title">Conditions</h1>
        <p class="nk-ci-sub">${data.diseases.length} management protocols · diagnosis, red flags and treatment</p>
        <label class="nk-ci-search">${svgI('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>')}
          <input type="search" id="nk-ci-q" placeholder="Find a condition, symptom or drug…" autocomplete="off"></label>
        <div class="nk-seg" role="tablist">` +
        COND_CATS.map(
          ([k, label]) =>
            `<button type="button" class="nk-seg-btn" data-cat="${k}" role="tab">${label}<span>${counts[k] || 0}</span></button>`
        ).join('') +
        `</div>
      </div>
      <div class="nk-ci-body" id="nk-ci-body"></div>`
    );
    page.insertBefore(idx, page.querySelector('.mgmt-layout'));

    idx.querySelectorAll('.nk-seg-btn').forEach((b) => {
      b.onclick = () => {
        buzz(6);
        condQuery = '';
        document.getElementById('nk-ci-q').value = '';
        window.setHash('#mgmt/' + b.dataset.cat);
      };
    });
    let t;
    document.getElementById('nk-ci-q').addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => {
        condQuery = e.target.value.trim().toLowerCase();
        renderConditionIndex();
      }, 90);
    });
    idx.addEventListener('click', (e) => {
      const row = e.target.closest('.nk-cond-row');
      if (!row) return;
      buzz(6);
      openCondition(row.dataset.slug, row.dataset.cat, true);
    });

    // Detail top bar: back to the index + where this condition sits.
    const main = document.getElementById('mgmt-main');
    if (main && !document.getElementById('nk-detail-bar')) {
      const bar = document.createElement('div');
      bar.id = 'nk-detail-bar';
      setHTML(
        bar,
        `<button type="button" class="nk-back" id="nk-back-index">${svgI('<path d="M15 18l-6-6 6-6"/>')}<span>All conditions</span></button><span class="nk-crumb" id="nk-crumb"></span>`
      );
      main.insertBefore(bar, main.firstChild);
      document.getElementById('nk-back-index').onclick = () => {
        buzz(6);
        window.setHash('#mgmt/' + condTab);
      };
    }
  }

  function renderConditionIndex() {
    const body = document.getElementById('nk-ci-body');
    const data = window.__nkData;
    if (!body || !data) return;
    document.querySelectorAll('.nk-seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.cat === condTab);
      b.setAttribute('aria-selected', b.dataset.cat === condTab ? 'true' : 'false');
    });
    const seg = document.querySelector('.nk-seg');
    if (seg) seg.classList.toggle('dim', !!condQuery);

    // Search spans every category and the full protocol text.
    if (condQuery) {
      const q = condQuery;
      const scored = [];
      data.diseases.forEach((d) => {
        const name = d.name.toLowerCase();
        let s = -1;
        if (name.startsWith(q)) s = 0;
        else if (name.includes(q)) s = 1;
        else if ((d.system || '').toLowerCase().includes(q) || (d.summary || '').toLowerCase().includes(q)) s = 2;
        else if (searchTextFor(d).includes(q)) s = 3;
        if (s >= 0) scored.push([s, d]);
      });
      scored.sort((a, b) => a[0] - b[0]);
      setHTML(
        body,
        scored.length
          ? `<div class="nk-ci-results"><div class="nk-label">${scored.length} match${scored.length === 1 ? '' : 'es'}</div><div class="nk-group-list">` +
              scored.map(([, d]) => condRowHTML(d, true)).join('') +
              '</div></div>'
          : '<div class="nk-empty">No condition matches that. Try a symptom, a drug, or a shorter word.</div>'
      );
      return;
    }

    const groups = new Map();
    data.diseases
      .filter((d) => d.categorySlug === condTab)
      .forEach((d) => {
        const k = mainSystem(d.system);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(d);
      });
    // Largest groups first; a catch-all "Other" always goes last.
    const order = [...groups.keys()].sort((a, b) => {
      if (a === 'Other') return 1;
      if (b === 'Other') return -1;
      return groups.get(b).length - groups.get(a).length;
    });
    const recents = getRecents().filter((x) => (window.__diseaseIndex || {})[x.slug] && x.cat === condTab);
    let html = '';
    if (recents.length) {
      html +=
        '<div class="nk-ci-recent"><div class="nk-label">Recently viewed</div><div class="nk-quick">' +
        recents
          .map((x) => `<button type="button" class="nk-chip nk-cond-row" data-slug="${esc(x.slug)}" data-cat="${esc(x.cat)}"><i></i>${esc(x.name)}</button>`)
          .join('') +
        '</div></div>';
    }
    html += `<div class="nk-groups nk-cat-${esc(condTab)}">`;
    order.forEach((k) => {
      const list = groups.get(k);
      html +=
        `<section class="nk-group"><div class="nk-group-head"><span class="nk-group-icon">${systemIcon(k)}</span>` +
        `<span class="nk-group-name">${esc(k)}</span><span class="nk-group-count">${list.length}</span></div>` +
        `<div class="nk-group-list">${list.map((d) => condRowHTML(d, false)).join('')}</div></section>`;
    });
    html += '</div>';
    setHTML(body, html);
  }

  function setConditionView(detail) {
    const page = document.getElementById('mgmt-page');
    if (page) page.classList.toggle('nk-detail', !!detail);
    const pill = document.getElementById('nura-conditions-btn');
    if (pill) pill.style.display = detail ? '' : 'none';
  }

  function updateCrumb(slug) {
    const d = (window.__nkData ? window.__nkData.diseases : []).find((x) => x.slug === slug);
    const el = document.getElementById('nk-crumb');
    if (el && d) {
      const cat = (COND_CATS.find((c) => c[0] === d.categorySlug) || [0, ''])[1];
      el.textContent = cat + ' · ' + mainSystem(d.system);
    }
  }

  // Route-level entry: show a category index, or a single condition.
  function routeConditions(tab, slug) {
    condTab = COND_CATS.some((c) => c[0] === tab) ? tab : condTab;
    if (typeof window.switchMgmtTab === 'function') window.switchMgmtTab(condTab, null);
    const panel = slug && document.getElementById('panel-' + slug);
    if (panel) {
      if (!panel.classList.contains('active') || !document.getElementById('mgmt-page').classList.contains('nk-detail')) {
        const btn = document.querySelector('.disease-btn[data-slug="' + slug + '"]');
        origSelectDisease(slug, btn);
        annotateDrugCards(panel);
        window.scrollTo(0, 0);
      }
      updateCrumb(slug);
      setConditionView(true);
    } else {
      setConditionView(false);
      renderConditionIndex();
    }
  }

  // Open a condition from anywhere (index row, search, recents, home).
  function openCondition(slug, cat, deliberate) {
    if (deliberate) recordRecent(slug);
    window.setHash('#mgmt/' + cat + '/' + slug);
  }

  // ── Drugs page ────────────────────────────────────────────────────────
  const DRUG_RECENT_KEY = 'nk-drug-recent';
  const POPULAR_DRUGS = ['Paracetamol', 'Amoxicillin', 'Ibuprofen', 'Diclofenac', 'Omeprazole', 'Metformin', 'Amlodipine', 'Atorvastatin', 'Azithromycin', 'Cetirizine', 'Salbutamol', 'Fluconazole'];
  let compIndex = null; // normalized composition + form → [registry indices]

  function compKey(i) {
    const sci = String(edaDrugs[i][2] || '')
      .toLowerCase()
      .split('+')
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .sort()
      .join(' + ');
    return sci ? sci + '|' + (edaForms[i] || '') : '';
  }
  function strengthOf(name) {
    const m = String(name || '').match(/(\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|g|iu|ml|%)(?:\s?\/\s?\d*(?:[.,]\d+)?\s?(?:ml|g|mg|dose|puff))?)/i);
    return m ? m[1].replace(/\s+/g, '').toLowerCase() : '';
  }
  function packOf(name) {
    const m = String(name || '').match(/(\d+)\s*(?:f\.?\s?c\.?\s*)?(tab|tablet|cap|capsule|sachet|amp|ampoule|vial|supp|suppositor|lozenge|pc|piece|ovule|patch|strip)s?\b/i);
    if (!m) return '';
    // Tablets and capsules are the same "solid dose" unit for comparison.
    const unit = m[2].toLowerCase().slice(0, 3);
    return m[1] + (unit === 'cap' ? 'tab' : unit);
  }
  function alternativesFor(i) {
    if (!compIndex) {
      compIndex = new Map();
      for (let j = 0; j < edaDrugs.length; j++) {
        const k = compKey(j);
        if (!k) continue;
        if (!compIndex.has(k)) compIndex.set(k, []);
        compIndex.get(k).push(j);
      }
    }
    const list = (compIndex.get(compKey(i)) || []).slice();
    const price = (j) => {
      const p = parseFloat(edaDrugs[j][6]);
      return isNaN(p) ? Infinity : p;
    };
    return list.sort((a, b) => price(a) - price(b));
  }

  function getDrugRecents() {
    try {
      return JSON.parse(localStorage.getItem(DRUG_RECENT_KEY)) || [];
    } catch (e) {
      return [];
    }
  }
  function recordDrugRecent(name) {
    const list = [name].concat(getDrugRecents().filter((x) => x !== name)).slice(0, 8);
    try {
      localStorage.setItem(DRUG_RECENT_KEY, JSON.stringify(list));
    } catch (e) {
      /* storage unavailable */
    }
  }

  function priceText(p) {
    return p != null && p !== '' ? 'EGP ' + p : '—';
  }

  function drugCardHTMLRow(r) {
    const form = ROUTE_FORM[r.route] || inferForm(r.trade);
    const label = ROUTE_LABEL[r.route] || (form && DRUG_FORMS[form]);
    const use = classifyUse(r.cls);
    return (
      `<button type="button" class="nk-drug${form ? ' fb-row-' + form : ''}" data-i="${r.i}">` +
      `<span class="nk-drug-name">${esc(r.trade)}</span>` +
      `<span class="nk-drug-price">${esc(priceText(r.price))}</span>` +
      `<span class="nk-drug-sci">${esc(r.sci)}</span>` +
      `<span class="nk-drug-form">${formBadge(form, label)}</span>` +
      `<span class="nk-drug-meta">${r.cls ? `<b class="${use ? 'uc-' + use : ''}">${esc(r.cls)}</b>` : ''}${r.cls && r.mfr ? ' · ' : ''}${esc(r.mfr || '')}</span>` +
      (r.ar ? `<span class="nk-drug-ar" dir="rtl">${esc(r.ar)}</span>` : '') +
      `</button>`
    );
  }

  function drugHomeHTML() {
    const recents = getDrugRecents();
    const chip = (q, cls) => `<button type="button" class="nk-chip ${cls}" data-q="${esc(q)}"><i></i>${esc(q)}</button>`;
    return (
      '<div class="nk-dhome">' +
      (edaState === 'loading' ? '<div class="nk-empty">Loading the Egyptian Drug Registry…</div>' : '') +
      (edaState === 'failed' ? '<div class="nk-empty">The drug registry could not be loaded.</div>' : '') +
      (recents.length
        ? '<div class="nk-label">Recently opened</div><div class="nk-chip-wrap">' + recents.map((q) => chip(q, 'nk-dq-recent')).join('') + '</div>'
        : '') +
      '<div class="nk-label">Common searches</div><div class="nk-chip-wrap">' +
      POPULAR_DRUGS.map((q) => chip(q, 'nk-dq')).join('') +
      '</div>' +
      '<p class="nk-dhome-hint">Search by trade name (English or Arabic), active ingredient, class or manufacturer. Tap a drug to see its composition and cheaper alternatives.</p>' +
      '</div>'
    );
  }

  // Replaces the old table renderer. Same signature: (rows, {status, note}).
  window.renderTradrugs = function (data, opts) {
    if (!opts && data === window.TRADRUGS_DATA) opts = { status: edaStatusLine() };
    opts = opts || {};
    const body = document.getElementById('tradrugs-body');
    if (!body) return;
    const sub = document.getElementById('nk-drug-sub');
    if (sub && edaState === 'ready') sub.textContent = 'Egyptian Drug Registry · ' + edaDrugs.length.toLocaleString() + ' drugs';
    if (!data.length) {
      setHTML(body, opts.note ? `<div class="nk-empty">${esc(opts.note)}</div>` : drugHomeHTML());
      return;
    }
    const head = data[0].cat ? `<div class="nk-label nk-dres-head">${esc(data[0].cat)}</div>` : '';
    setHTML(
      body,
      head +
        '<div class="nk-drug-list">' +
        data.map(drugCardHTMLRow).join('') +
        '</div>' +
        (opts.note ? `<div class="tradrugs-note">${esc(opts.note)}</div>` : '')
    );
  };

  function openDrugDetail(i) {
    if (edaState !== 'ready' || !edaDrugs[i]) return;
    const r = edaDrugs[i];
    recordDrugRecent(r[0]);
    const form = ROUTE_FORM[r[5]] || inferForm(r[0]);
    const label = ROUTE_LABEL[r[5]] || (form && DRUG_FORMS[form]);
    const use = classifyUse(r[4]);
    const myPrice = parseFloat(r[6]);
    const myStrength = strengthOf(r[0]);
    const alts = alternativesFor(i);
    const ingredients = String(r[2] || '').split('+').map((s) => s.trim()).filter(Boolean);
    // Price differences are only meaningful between true equivalents: same
    // strength AND same pack size. Those are listed first.
    const myPack = packOf(r[0]);
    const isEquiv = (j) => !!myStrength && !!myPack && strengthOf(edaDrugs[j][0]) === myStrength && packOf(edaDrugs[j][0]) === myPack;
    alts.sort((a, b) => (isEquiv(b) ? 1 : 0) - (isEquiv(a) ? 1 : 0));
    const altRows = alts
      .map((j) => {
        const a = edaDrugs[j];
        const p = parseFloat(a[6]);
        const st = strengthOf(a[0]);
        const eq = j !== i && isEquiv(j);
        const diff = eq && !isNaN(p) && !isNaN(myPrice) ? p - myPrice : 0;
        return (
          `<button type="button" class="nk-alt${j === i ? ' self' : ''}" data-i="${j}">` +
          `<span class="nk-alt-name">${esc(a[0])}${j === i ? ' <em>This drug</em>' : ''}</span>` +
          `<span class="nk-alt-price">${esc(priceText(a[6]))}</span>` +
          `<span class="nk-alt-mfr">${esc(a[3] || '')}${eq ? ' · <b>same strength &amp; pack</b>' : st && myStrength && st === myStrength && j !== i ? ' · same strength' : ''}</span>` +
          (diff < 0 ? `<span class="nk-alt-save">Save ${esc(String(Math.round(-diff * 100) / 100))}</span>` : diff > 0 ? `<span class="nk-alt-more">+${esc(String(Math.round(diff * 100) / 100))}</span>` : '<span></span>') +
          `</button>`
        );
      })
      .join('');
    const sheet = ensureDrugSheet();
    setHTML(
      sheet.querySelector('.nk-ds-body'),
      `<div class="nk-ds-tags">${formBadge(form, label)}${r[4] ? `<span class="nk-ds-class${use ? ' uc-' + use : ''}">${esc(r[4])}</span>` : ''}</div>
       <h2 class="nk-ds-name">${esc(r[0])}</h2>
       ${r[1] ? `<div class="nk-ds-ar" dir="rtl">${esc(r[1])}</div>` : ''}
       <div class="nk-ds-price">${esc(priceText(r[6]))}</div>
       <dl class="nk-ds-facts">
         <dt>Active ingredient${ingredients.length > 1 ? 's' : ''}</dt><dd>${ingredients.map((x) => `<span class="nk-ing">${esc(x)}</span>`).join('') || '—'}</dd>
         <dt>Manufacturer</dt><dd>${esc(r[3] || '—')}</dd>
         <dt>Route / form</dt><dd>${esc(r[5] && r[5] !== 'Unknown' ? r[5] : label || '—')}</dd>
       </dl>
       <div class="nk-label nk-ds-alt-head">Same composition &amp; form · ${alts.length} product${alts.length === 1 ? '' : 's'}</div>
       ${alts.length > 1 ? '<p class="nk-ds-note">Same strength &amp; pack size first, then by price. Savings are shown only for true equivalents.</p>' : '<p class="nk-ds-note">No other registered product with this exact composition and form.</p>'}
       <div class="nk-alt-list">${alts.length > 1 ? altRows : ''}</div>`
    );
    sheet.querySelector('.nk-ds-panel').scrollTop = 0;
    if (!sheet.classList.contains('open')) {
      sheet.classList.add('open');
      overlayOpened('drugsheet', rawCloseDrugSheet);
    }
  }
  function rawCloseDrugSheet() {
    const s = document.getElementById('nk-drug-sheet');
    if (s) s.classList.remove('open');
  }
  function closeDrugSheet() {
    const s = document.getElementById('nk-drug-sheet');
    if (!s || !s.classList.contains('open')) return;
    rawCloseDrugSheet();
    overlayClosedByUI('drugsheet');
  }
  function ensureDrugSheet() {
    let s = document.getElementById('nk-drug-sheet');
    if (s) return s;
    s = document.createElement('div');
    s.id = 'nk-drug-sheet';
    setHTML(
      s,
      `<div class="nk-ds-backdrop"></div><div class="nk-ds-panel" role="dialog" aria-modal="true"><button type="button" class="nk-ds-close" aria-label="Close">${svgI('<path d="M18 6 6 18M6 6l12 12"/>')}</button><div class="nk-ds-body"></div></div>`
    );
    document.body.appendChild(s);
    s.querySelector('.nk-ds-backdrop').onclick = closeDrugSheet;
    s.querySelector('.nk-ds-close').onclick = closeDrugSheet;
    s.addEventListener('click', (e) => {
      const alt = e.target.closest('.nk-alt');
      if (alt && !alt.classList.contains('self')) {
        buzz(6);
        openDrugDetail(+alt.dataset.i);
      }
    });
    return s;
  }

  function wireDrugsPage() {
    const body = document.getElementById('tradrugs-body');
    if (!body || body.dataset.nk) return;
    body.dataset.nk = '1';
    body.addEventListener('click', (e) => {
      const card = e.target.closest('.nk-drug');
      if (card) {
        buzz(6);
        openDrugDetail(+card.dataset.i);
        return;
      }
      const chip = e.target.closest('.nk-chip[data-q]');
      if (chip) {
        buzz(6);
        const q = chip.dataset.q;
        if (chip.classList.contains('nk-dq-recent') && edaState === 'ready') {
          const i = edaDrugs.findIndex((r) => r[0] === q);
          if (i >= 0) return openDrugDetail(i);
        }
        const input = document.getElementById('tradrugs-search');
        input.value = q;
        window.filterTradrugs(q);
      }
    });
    // Esc closes the detail sheet first, then the page.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const s = document.getElementById('nk-drug-sheet');
      if (s && s.classList.contains('open')) {
        e.stopImmediatePropagation();
        closeDrugSheet();
      }
    }, true);
  }

  // ── mobile app chrome ─────────────────────────────────────────────────
  // Inside the real Capacitor app (the APK), always show the touch app chrome —
  // tablets are wider than the phone breakpoint, so a width-only rule would leave
  // them on the desktop "website" layout. On the web we keep the 680px breakpoint.
  const IS_NATIVE = (function () {
    try {
      const C = window.Capacitor;
      if (!C) return false;
      if (typeof C.isNativePlatform === 'function') return C.isNativePlatform();
      return !!(C.platform && C.platform !== 'web');
    } catch (e) {
      return false;
    }
  })();
  // A huge max-width always matches, so the chrome media query is effectively
  // "always on" in the app, and width-driven on the web.
  const CHROME_BP = IS_NATIVE ? 100000 : 680;
  const MOBILE_MQ = window.matchMedia('(max-width:' + CHROME_BP + 'px)');

  // Subtle haptic tap on key interactions (Android WebView; needs VIBRATE permission).
  function buzz(ms) {
    if (!MOBILE_MQ.matches || !navigator.vibrate) return;
    try {
      navigator.vibrate(ms || 8);
    } catch (e) {
      /* not supported */
    }
  }

  // ── Android hardware back button ──────────────────────────────────────
  // Each open overlay (search, drugs sheet, conditions sheet) pushes a history
  // entry, so the WebView's back navigation closes the overlay instead of
  // leaving the page. Closing via the UI consumes that entry with history.back().
  const overlayStack = [];
  let suppressPop = false;

  function overlayOpened(type, rawClose) {
    overlayStack.push({ type, rawClose });
    try {
      history.pushState({ nuraOverlay: type }, '');
    } catch (e) {
      /* history unavailable */
    }
  }

  function overlayClosedByUI(type) {
    const i = overlayStack.map((o) => o.type).lastIndexOf(type);
    if (i < 0) return;
    overlayStack.splice(i, 1);
    // Only unwind history if our entry is still topmost (a result click may
    // have pushed a hash entry on top of it — then the orphan is skipped later).
    if (history.state && history.state.nuraOverlay === type) {
      suppressPop = true;
      history.back();
    }
  }

  window.addEventListener('popstate', (e) => {
    if (suppressPop) {
      suppressPop = false;
      return;
    }
    const top = overlayStack.pop();
    if (top) {
      top.rawClose();
      return;
    }
    // Landed on an orphaned overlay entry (its overlay was already closed) — skip it.
    if (e.state && e.state.nuraOverlay) history.back();
  });

  // ── recently-viewed conditions ────────────────────────────────────────
  const RECENT_KEY = 'nura-recent';

  function getRecents() {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function recordRecent(slug) {
    const meta = (window.__diseaseIndex || {})[slug];
    if (!meta) return;
    const list = [{ slug, name: meta.name, cat: meta.cat }].concat(
      getRecents().filter((x) => x.slug !== slug)
    ).slice(0, 6);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch (e) {
      /* storage unavailable */
    }
    renderRecents();
  }

  function gotoDisease(slug, cat) {
    if (typeof window.switchMgmtTab === 'function') window.switchMgmtTab(cat, null);
    const btn = document.querySelector('.disease-btn[data-slug="' + slug + '"]');
    if (btn) {
      btn.click();
      // The programmatic click above is skipped by the recents filter — bump it here.
      recordRecent(slug);
      buzz(6);
    }
  }

  function renderRecents() {
    renderHomeRecents();
    const sections = document.getElementById('sidebar-sections');
    if (!sections) return;
    let host = document.getElementById('nura-recent');
    if (!host) {
      host = document.createElement('div');
      host.id = 'nura-recent';
      sections.parentNode.insertBefore(host, sections);
    }
    // Drop entries whose condition no longer exists in the content.
    const list = getRecents().filter((x) => (window.__diseaseIndex || {})[x.slug]);
    if (!list.length) {
      host.style.display = 'none';
      return;
    }
    host.style.display = '';
    setHTML(
      host,
      '<div class="nura-recent-label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Recent</div>' +
        '<div class="nura-recent-row">' +
        list
          .map(
            (x) =>
              `<button class="nura-recent-chip" data-slug="${esc(x.slug)}" data-cat="${esc(x.cat)}">${esc(x.name)}</button>`
          )
          .join('') +
        '</div>'
    );
    host.querySelectorAll('.nura-recent-chip').forEach((c) => {
      c.onclick = () => gotoDisease(c.dataset.slug, c.dataset.cat);
    });
  }

  // Static markup only — never interpolate untrusted content into these.
  const NAV_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    scores: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>',
    mgmt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    approach:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>',
    drugs:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="6" rx="3"/><line x1="12" y1="9" x2="12" y2="15"/></svg>',
  };

  function rawCloseConditionsSheet() {
    const sb = document.getElementById('mgmt-sidebar');
    const bd = document.getElementById('nura-sheet-backdrop');
    if (sb) sb.classList.remove('sheet-open');
    if (bd) bd.classList.remove('show');
  }

  function openConditionsSheet() {
    const sb = document.getElementById('mgmt-sidebar');
    const bd = document.getElementById('nura-sheet-backdrop');
    if (!sb || sb.classList.contains('sheet-open')) return;
    sb.classList.add('sheet-open');
    if (bd) bd.classList.add('show');
    if (MOBILE_MQ.matches) overlayOpened('sheet', rawCloseConditionsSheet);
  }

  function closeConditionsSheet() {
    const sb = document.getElementById('mgmt-sidebar');
    if (!sb || !sb.classList.contains('sheet-open')) return;
    rawCloseConditionsSheet();
    overlayClosedByUI('sheet');
  }

  function syncBottomNav(key) {
    document
      .querySelectorAll('#nura-bottomnav .bnav-btn')
      .forEach((b) => b.classList.toggle('active', b.dataset.nav === key));
  }

  // Swipe-down on the conditions sheet to dismiss it (finger-follow drag;
  // only when the sheet's own scroll is at the top so list scrolling still works).
  function enableSheetSwipe() {
    const sb = document.getElementById('mgmt-sidebar');
    const bd = document.getElementById('nura-sheet-backdrop');
    if (!sb) return;
    let y0 = 0, dy = 0, tracking = false;
    sb.addEventListener('touchstart', (e) => {
      if (!sb.classList.contains('sheet-open')) return;
      y0 = e.touches[0].clientY;
      dy = 0;
      tracking = sb.scrollTop <= 0;
    }, { passive: true });
    sb.addEventListener('touchmove', (e) => {
      if (!tracking) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) {
        sb.classList.add('dragging');
        sb.style.transform = 'translateY(' + dy + 'px)';
        if (bd) bd.style.opacity = String(Math.max(0, 1 - dy / 320));
      }
    }, { passive: true });
    const release = () => {
      if (!tracking) return;
      sb.classList.remove('dragging');
      sb.style.transform = '';
      if (bd) bd.style.opacity = '';
      if (dy > 90) closeConditionsSheet();
      tracking = false;
      dy = 0;
    };
    sb.addEventListener('touchend', release);
    sb.addEventListener('touchcancel', release);
  }

  // Swipe-down on the drugs sheet to dismiss it (same finger-follow behaviour
  // as the conditions sheet; only when the drug list is scrolled to the top).
  function enableTradrugsSwipe() {
    const panel = document.querySelector('.tradrugs-panel');
    const body = document.getElementById('tradrugs-body');
    if (!panel) return;
    let y0 = 0, dy = 0, tracking = false;
    panel.addEventListener('touchstart', (e) => {
      if (!MOBILE_MQ.matches) return;
      y0 = e.touches[0].clientY;
      dy = 0;
      tracking = !body || body.scrollTop <= 0;
    }, { passive: true });
    panel.addEventListener('touchmove', (e) => {
      if (!tracking) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) {
        panel.classList.add('dragging');
        panel.style.transform = 'translateY(' + dy + 'px)';
      }
    }, { passive: true });
    const release = () => {
      if (!tracking) return;
      panel.classList.remove('dragging');
      panel.style.transform = '';
      if (dy > 100 && typeof window.closeTradrugs === 'function') window.closeTradrugs();
      tracking = false;
      dy = 0;
    };
    panel.addEventListener('touchend', release);
    panel.addEventListener('touchcancel', release);
  }

  // Thin gold reading-progress bar under the header while scrolling a long protocol.
  function buildProgressBar() {
    if (document.getElementById('nura-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'nura-progress';
    document.body.appendChild(bar);
    let ticking = false;
    function update() {
      ticking = false;
      const mgmt = document.getElementById('mgmt-page');
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (!MOBILE_MQ.matches || !mgmt || !mgmt.classList.contains('active') || max < 600) {
        bar.classList.remove('on');
        bar.style.width = '0';
        return;
      }
      bar.classList.add('on');
      bar.style.width = Math.min(100, (window.scrollY / max) * 100) + '%';
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  // Bottom tab bar + conditions bottom sheet (mobile only; CSS hides them on desktop).
  function buildMobileChrome() {
    if (document.getElementById('nura-bottomnav')) return;

    const nav = document.createElement('nav');
    nav.id = 'nura-bottomnav';
    const items = [
      ['home', 'Home', () => window.goHome()],
      ['scores', 'Scores', () => window.showPage('scores')],
      // Re-tapping Manage while already on it opens the conditions sheet.
      ['mgmt', 'Conditions', () => {
        const pg = document.getElementById('mgmt-page');
        // Re-tap on a condition page returns to the index.
        if (pg && pg.classList.contains('active') && pg.classList.contains('nk-detail')) window.setHash('#mgmt/' + condTab);
        else window.showPage('mgmt');
      }],
      ['approach', 'Approach', () => window.showPage('approach')],
      ['drugs', 'Drugs', () => { closeConditionsSheet(); window.openTradrugs(); }],
    ];
    items.forEach(([key, label, go]) => {
      const b = document.createElement('button');
      b.className = 'bnav-btn' + (key === 'home' ? ' active' : '');
      b.dataset.nav = key;
      setHTML(b, NAV_ICONS[key] + '<span>' + esc(label) + '</span>');
      b.onclick = () => {
        buzz(8);
        go();
      };
      nav.appendChild(b);
    });
    document.body.appendChild(nav);

    const backdrop = document.createElement('div');
    backdrop.id = 'nura-sheet-backdrop';
    backdrop.onclick = closeConditionsSheet;
    document.body.appendChild(backdrop);

    // Floating "Conditions" pill — lives inside #mgmt-page so it shows/hides with it.
    const mgmtPage = document.getElementById('mgmt-page');
    if (mgmtPage) {
      const pill = document.createElement('button');
      pill.id = 'nura-conditions-btn';
      setHTML(
        pill,
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>Conditions'
      );
      pill.onclick = openConditionsSheet;
      mgmtPage.appendChild(pill);
    }

    // The default panel tells users to look at the sidebar — on mobile it's a sheet.
    if (MOBILE_MQ.matches) {
      const hint = document.querySelector('#panel-default div > div:last-child');
      if (hint) hint.textContent = 'Tap the Conditions button below to browse the protocol library';
      // "ESC" is a keyboard hint — meaningless on touch.
      const sc = document.querySelector('.search-close');
      if (sc) sc.textContent = 'Close';
    }

    enableSheetSwipe();
    buildProgressBar();
  }

  // Wrap the page-logic globals from index.html so the bottom nav stays in sync,
  // the sheet closes on navigation, and the chosen theme persists across launches.
  function wrapPageFunctions() {
    const origShowPage = window.showPage;
    if (origShowPage)
      window.showPage = function (p, fromRoute) {
        // Conditions remembers its last category: route through showMgmt.
        if (p === 'mgmt' && !fromRoute) return window.showMgmt(condTab);
        silentCloseDrugs();
        origShowPage(p, fromRoute);
        syncBottomNav(p);
        closeConditionsSheet();
      };
    // Index-first Conditions: no auto-selected first disease any more.
    window.showMgmt = function (tab, fromRoute) {
      window.showPage('mgmt', true);
      const parts = location.hash.replace(/^#\/?/, '').split('/');
      const slug = fromRoute && parts[0] === 'mgmt' ? parts[2] : null;
      // Bare #mgmt (header link) → last category used, not always Adult.
      if (fromRoute && parts[0] === 'mgmt' && !parts[1]) tab = condTab;
      routeConditions(tab || condTab, slug);
      if (!fromRoute) window.setHash('#mgmt/' + condTab);
    };
    const origGoHome = window.goHome;
    if (origGoHome)
      window.goHome = function (fromRoute) {
        silentCloseDrugs();
        origGoHome(fromRoute);
        syncBottomNav('home');
        closeConditionsSheet();
      };
    const origSelect = window.selectDisease;
    origSelectDisease = origSelect;
    if (origSelect)
      window.selectDisease = function (slug, btn) {
        const mgmtPg = document.getElementById('mgmt-page');
        if (mgmtPg && !mgmtPg.classList.contains('active')) window.showPage('mgmt', true);
        origSelect(slug, btn);
        const meta = (window.__diseaseIndex || {})[slug];
        if (meta) condTab = meta.cat;
        updateCrumb(slug);
        setConditionView(true);
        window.setHash('#mgmt/' + condTab + '/' + slug);
        // Resolve this panel's Drug-DB chips against the EDA registry.
        annotateDrugCards(document.getElementById('panel-' + slug));
        closeConditionsSheet();
        // Record deliberate choices only — real sidebar taps (trusted event) and
        // search picks (btn == null) — not the auto-selected first condition
        // that showMgmt clicks programmatically when the page routes in.
        const ev = window.event;
        if (!btn || (ev && ev.isTrusted)) {
          recordRecent(slug);
          buzz(6);
        }
        window.scrollTo(0, 0);
      };
    // Keep the active calculator tab visible in the horizontally-scrolling tab strip.
    const origSwitchTab = window.switchTab;
    if (origSwitchTab)
      window.switchTab = function (t, btn) {
        origSwitchTab(t, btn);
        if (btn && btn.scrollIntoView) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      };
    // Overlays join the back-button history (see overlayOpened/overlayClosedByUI).
    const origOpenSearch = window.openSearch;
    const origCloseSearch = window.closeSearch;
    const searchOpen = () => {
      const o = document.getElementById('search-overlay');
      return o && o.classList.contains('open');
    };
    if (origOpenSearch && origCloseSearch) {
      window.openSearch = function () {
        const was = searchOpen();
        origOpenSearch();
        if (!was) overlayOpened('search', origCloseSearch);
      };
      window.closeSearch = function () {
        if (!searchOpen()) return;
        origCloseSearch();
        overlayClosedByUI('search');
      };
    }
    const origOpenTradrugs = window.openTradrugs;
    const origCloseTradrugs = window.closeTradrugs;
    const tradrugsOpen = () => {
      const o = document.getElementById('tradrugs-overlay');
      return o && o.classList.contains('open');
    };
    if (origOpenTradrugs && origCloseTradrugs) {
      const markDrugs = (on) => {
        document.body.classList.toggle('nk-drugs-open', on);
        const nd = document.getElementById('nav-drugs');
        if (nd) nd.classList.toggle('active', on);
        if (on) syncBottomNav('drugs');
        else {
          const pg = document.querySelector('.page.active');
          const key = pg ? pg.id.replace(/-page$/, '') : 'home';
          syncBottomNav(key);
          const nb = document.getElementById('nav-' + key);
          if (nb) nb.classList.add('active');
        }
      };
      const rawClose = () => {
        origCloseTradrugs();
        rawCloseDrugSheet();
        markDrugs(false);
      };
      window.openTradrugs = function () {
        const was = tradrugsOpen();
        if (was) return;
        origOpenTradrugs();
        document.querySelectorAll('.nav-btn').forEach((x) => x.classList.remove('active'));
        markDrugs(true);
        window.filterTradrugs('');
        overlayOpened('drugs', rawClose);
      };
      window.closeTradrugs = function () {
        if (!tradrugsOpen()) return;
        closeDrugSheet();
        rawClose();
        overlayClosedByUI('drugs');
      };
      // Navigating elsewhere while Drugs is open: close it without touching
      // history (the popstate handler skips the orphaned entry later).
      silentCloseDrugs = function () {
        if (!tradrugsOpen()) return;
        rawClose();
        for (const t of ['drugsheet', 'drugs']) {
          const i = overlayStack.map((o) => o.type).lastIndexOf(t);
          if (i >= 0) overlayStack.splice(i, 1);
        }
      };
    }
    const origToggle = window.toggleTheme;
    if (origToggle)
      window.toggleTheme = function () {
        origToggle();
        try {
          localStorage.setItem('nura-theme', document.documentElement.getAttribute('data-theme'));
        } catch (e) {
          /* storage unavailable */
        }
      };
  }

  // Re-apply the saved theme by cycling toggleTheme (keeps the button label logic
  // in index.html as the single source of truth for theme rendering).
  function restoreTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('nura-theme');
    } catch (e) {
      return;
    }
    if (!saved || typeof window.toggleTheme !== 'function') return;
    let guard = 0;
    while (document.documentElement.getAttribute('data-theme') !== saved && guard++ < 4) {
      window.toggleTheme();
    }
  }

  // Once a score has been calculated, changing any of its inputs recalculates
  // it live — no need to press the button again. (Cards without a calc button,
  // e.g. the approach-pathway cards, are skipped.)
  function enableLiveScores() {
    document.querySelectorAll('.score-card').forEach((card) => {
      const btn = card.querySelector('.calc-btn');
      const result = card.querySelector('.score-result');
      if (!btn || !result) return;
      // Real taps buzz; programmatic clicks from live recalc don't.
      btn.addEventListener('click', (e) => {
        if (e.isTrusted) buzz(10);
      });
      let t;
      const recalc = () => {
        if (!result.classList.contains('show')) return;
        clearTimeout(t);
        t = setTimeout(() => btn.click(), 180);
      };
      card.querySelectorAll('select').forEach((el) => el.addEventListener('change', recalc));
      card.querySelectorAll('input').forEach((el) => el.addEventListener('input', recalc));
    });
  }

  // Load content from the backend API, falling back to a bundled content.json.
  // This lets the same frontend run both server-backed (web) and fully offline
  // (Capacitor/APK build, where /api/content does not exist).
  async function loadContent() {
    const sources = ['/api/content', 'content.json'];
    for (const url of sources) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        return await res.json(); // throws here if body is not JSON → try next source
      } catch (e) {
        /* try the next source */
      }
    }
    throw new Error('No content source available');
  }

  // ── boot ──────────────────────────────────────────────────────────────
  async function boot() {
    injectStyles();
    injectBrandStyles();
    buildHomeDashboard();
    buildMobileChrome();
    wrapPageFunctions();
    restoreTheme();
    let data;
    try {
      data = await loadContent();
    } catch (e) {
      console.error('NycheKit: failed to load content (tried /api/content and content.json)', e);
      const host = document.getElementById('disease-panels');
      setHTML(
        host,
        '<div style="padding:3rem;text-align:center;color:var(--text-muted)">Could not load content. For the web app, start the server with <code>node server.js</code>. For the offline app, ensure <code>content.json</code> is bundled.</div>'
      );
      return;
    }

    window.__nkData = data;
    updateHomeCounts(data);
    buildSidebar(data);
    buildPanels(data.diseases);
    buildConditionIndex(data);
    wireDrugsPage();
    // slug → {name, cat} lookup for the recently-viewed chips.
    window.__diseaseIndex = {};
    data.diseases.forEach((d) => {
      window.__diseaseIndex[d.slug] = { name: d.name, cat: d.categorySlug };
    });
    renderRecents();
    enableLiveScores();
    window.searchData = buildSearchData(data);
    // The Drugs overlay is EDA-registry-ONLY (2026-07-24). The curated trade list
    // AND the disease treatment-drug rows were both retired at the user's request.
    // Neither is deleted from the app: the curated list lives in the DB
    // (trade_drugs) + archive/tradedrugs-curated.json; disease drugs live in each
    // disease's sections + archive/disease-treatment-drugs.json.
    window.TRADRUGS_DATA = [];
    window.__diseaseDrugs = [];
    const ts = document.getElementById('tradrugs-search');
    if (ts) ts.placeholder = 'Trade name, active ingredient, class…';
    // Full EDA registry — fetched in the background so the overlay opens instantly.
    loadEdaDrugs();
    buildDrugFilters();
    const colHeads = document.querySelectorAll('.tradrugs-col-heads span');
    if (colHeads.length === 3) colHeads[2].textContent = 'Dose / Price (EGP)';

    // Now that content exists, honour a deep link (URL hash) if present — e.g. a tab
    // opened at #mgmt/peds — otherwise default the management sidebar to the first tab.
    if (location.hash && location.hash !== '#home' && typeof routeFromHash === 'function') {
      routeFromHash();
    } else if (typeof switchMgmtTab === 'function') {
      switchMgmtTab('adult', null);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
