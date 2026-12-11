(function () {
  "use strict";

  const DATA = window.WEIRD_CRUD_DATA;
  if (!DATA) return;

  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* -------------------------------------------------------------
     1. Interactive Telemetry Bar Chart
     ------------------------------------------------------------- */
  const chartMount = document.getElementById("telemetry-chart");
  const chartButtons = document.querySelectorAll("[data-metric]");
  const chartLegend = document.getElementById("chart-legend");
  let currentMetric = "total";

  function renderChart(metric) {
    currentMetric = metric;
    chartButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.metric === metric));
    });

    const items = DATA.paradigms.map((p) => {
      if (metric === "total") {
        return {
          p,
          base: p.baselineMin,
          evo: p.evoMin,
          total: +(p.baselineMin + p.evoMin).toFixed(1),
          label: `${(p.baselineMin + p.evoMin).toFixed(1)} min`,
          title: `Baseline ${p.baselineMin}m + Evolution ${p.evoMin}m`
        };
      }
      if (metric === "evo") {
        return {
          p,
          base: 0,
          evo: p.evoMin,
          total: p.evoMin,
          label: `${p.evoMin.toFixed(1)} min`,
          title: `C1–C7 Evolution: ${p.evoMin}m`
        };
      }
      if (metric === "base") {
        return {
          p,
          base: p.baselineMin,
          evo: 0,
          total: p.baselineMin,
          label: `${p.baselineMin.toFixed(1)} min`,
          title: `Baseline B01–B10: ${p.baselineMin}m`
        };
      }
      return {
        p,
        base: p.baseLoops,
        evo: p.evoLoops,
        total: p.baseLoops + p.evoLoops,
        label: `${p.baseLoops + p.evoLoops} loops`,
        title: `${p.baseLoops} baseline + ${p.evoLoops} evolution repair loops`
      };
    });

    items.sort((a, b) => a.total - b.total);
    const maxVal = Math.max(...items.map((x) => x.total), 1);

    chartMount.innerHTML = items
      .map(({ p, base, evo, label, title }) => {
        const basePct = (base / maxVal) * 100;
        const evoPct = (evo / maxVal) * 100;
        return `
          <div class="bar-row" role="button" tabindex="0" data-jump="paradigm-${p.id}" title="${esc(title)} — click to read walkthrough">
            <div class="bar-label">
              <span class="swatch" style="background:${p.color}"></span>
              <span>${esc(p.name)}${p.isControl ? `<span class="control-tag">${esc(p.controlLabel)}</span>` : ""}</span>
            </div>
            <div class="bar-track" aria-hidden="true">
              ${base > 0 ? `<div class="bar-seg-base" style="width:${basePct.toFixed(2)}%;background:${p.color}"></div>` : ""}
              ${evo > 0 ? `<div class="bar-seg-evo" style="width:${evoPct.toFixed(2)}%;background:${p.color}"></div>` : ""}
            </div>
            <div class="bar-value">${esc(label)}</div>
          </div>
        `;
      })
      .join("");

    if (chartLegend) {
      if (metric === "loops") {
        chartLegend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch-solid"></span> Baseline repair loops (B01–B10)</span>
          <span class="legend-item"><span class="legend-swatch-stripe"></span> Evolution repair loops (C1–C7)</span>
          <span class="legend-item" style="margin-left:auto">Lower is better · Click any row to jump to its walkthrough</span>
        `;
      } else if (metric === "evo") {
        chartLegend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch-stripe"></span> Evolution wall time across all 7 challenges (C1–C7)</span>
          <span class="legend-item" style="margin-left:auto">Sorted fastest to slowest · Click any row for walkthrough</span>
        `;
      } else if (metric === "base") {
        chartLegend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch-solid"></span> Baseline build + B01–B10 verification wall time</span>
          <span class="legend-item" style="margin-left:auto">Note: Lamdera baseline (~29m) ran with Codex; others with Antigravity</span>
        `;
      } else {
        chartLegend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch-solid"></span> Baseline (B01–B10)</span>
          <span class="legend-item"><span class="legend-swatch-stripe"></span> Evolution (C1–C7)</span>
          <span class="legend-item" style="margin-left:auto">Sorted fastest to slowest · Click any row to jump to its walkthrough</span>
        `;
      }
    }

    chartMount.querySelectorAll("[data-jump]").forEach((el) => {
      const go = () => {
        const target = document.getElementById(el.dataset.jump);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      };
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
  }

  chartButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderChart(btn.dataset.metric));
  });
  if (chartMount) renderChart("total");

  /* -------------------------------------------------------------
     2. Interactive 6x7 Evolution Heatmap Matrix
     ------------------------------------------------------------- */
  const heatmapBody = document.getElementById("heatmap-body");
  const inspector = document.getElementById("heatmap-inspector");

  function heatClass(min) {
    if (min <= 2.0) return "heat-fast";
    if (min <= 5.0) return "heat-mid";
    return "heat-slow";
  }

  function showCellDetail(paradigmId, chId) {
    const p = DATA.paradigms.find((x) => x.id === paradigmId);
    const ch = DATA.challenges.find((x) => x.id === chId);
    if (!p || !ch || !inspector) return;
    const cell = p.challenges[chId];

    document.querySelectorAll(".heat-cell").forEach((btn) => {
      const match = btn.dataset.p === paradigmId && btn.dataset.c === chId;
      btn.setAttribute("aria-selected", String(match));
    });

    inspector.style.borderLeftColor = p.color;
    inspector.innerHTML = `
      <div class="inspector-header">
        <h4><span style="color:${p.color}">${esc(p.name)}</span> &times; ${esc(ch.id)}: ${esc(ch.title)}</h4>
        <span class="inspector-meta">${cell.min.toFixed(1)} min &middot; ${cell.loops} repair ${cell.loops === 1 ? "loop" : "loops"} &middot; PASS</span>
      </div>
      <p style="margin:0 0 0.45rem;color:var(--ink)">${esc(cell.note)}</p>
      <p style="margin:0;font-size:0.84rem;color:var(--ink-muted)"><strong>Challenge goal:</strong> ${esc(ch.desc)} &middot; <a href="#paradigm-${p.id}">Read full ${esc(p.short)} walkthrough &rarr;</a></p>
    `;
  }

  if (heatmapBody) {
    const order = ["fastapi", "phoenix", "nextjs", "lamdera", "prolog", "postgrest", "gleam", "electric"];
    heatmapBody.innerHTML = order
      .map((id) => {
        const p = DATA.paradigms.find((x) => x.id === id);
        const cells = DATA.challenges
          .map((ch) => {
            const c = p.challenges[ch.id];
            return `
              <td>
                <button type="button" class="heat-cell ${heatClass(c.min)}" data-p="${p.id}" data-c="${ch.id}" aria-selected="false" aria-label="${esc(p.name)} ${ch.id}: ${c.min} minutes, ${c.loops} repair loops">
                  <span class="mins">${c.min.toFixed(1)}m</span>
                  <span class="loops">${c.loops}L</span>
                </button>
              </td>
            `;
          })
          .join("");
        return `
          <tr>
            <th scope="row" class="row-head">
              <span class="swatch" style="background:${p.color};display:inline-block;vertical-align:middle;margin-right:0.45rem"></span>${esc(p.name)}${p.isControl ? `<span class="control-tag">${esc(p.controlLabel)}</span>` : ""}
            </th>
            ${cells}
          </tr>
        `;
      })
      .join("");

    heatmapBody.querySelectorAll(".heat-cell").forEach((btn) => {
      btn.addEventListener("click", () => showCellDetail(btn.dataset.p, btn.dataset.c));
    });

    showCellDetail("fastapi", "C5");
  }

  /* -------------------------------------------------------------
     3. Side-by-Side "Same Change, Six Worlds" Comparator
     ------------------------------------------------------------- */
  const compButtons = document.querySelectorAll("[data-compare]");
  const selLeft = document.getElementById("compare-left");
  const selRight = document.getElementById("compare-right");
  const compMeta = document.getElementById("compare-meta");
  const compGrid = document.getElementById("compare-grid");
  let activeComp = "C2";

  function renderCompare() {
    if (!compGrid || !selLeft || !selRight) return;
    const spec = DATA.comparisons[activeComp];
    if (!spec) return;

    compButtons.forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.compare === activeComp));
    });

    if (compMeta) {
      compMeta.innerHTML = `<h3 style="font-size:1.3rem">${esc(spec.title)}</h3><p style="margin:0.35rem 0 0;color:var(--ink-soft);font-size:0.93rem">${esc(spec.subtitle)}</p>`;
    }

    const renderSide = (pid) => {
      const p = DATA.paradigms.find((x) => x.id === pid);
      const item = spec.items[pid];
      if (!p || !item) return "";
      return `
        <div class="compare-pane" style="--p-color:${p.color}">
          <div class="compare-pane-head">
            <h4>${esc(p.name)}</h4>
            <span class="metric-pill">${esc(item.metric)}</span>
          </div>
          <p>${esc(item.summary)}</p>
          <div class="code-plate">
            <div class="code-bar">
              <span class="file-tag">${esc(item.file)}</span>
              <button type="button" class="copy-btn" data-copy-raw>Copy</button>
            </div>
            <pre><code>${esc(item.code)}</code></pre>
          </div>
        </div>
      `;
    };

    compGrid.innerHTML = renderSide(selLeft.value) + renderSide(selRight.value);
    wireCopyButtons(compGrid);
  }

  compButtons.forEach((b) => {
    b.addEventListener("click", () => {
      activeComp = b.dataset.compare;
      renderCompare();
    });
  });

  if (selLeft && selRight) {
    selLeft.addEventListener("change", renderCompare);
    selRight.addEventListener("change", renderCompare);
    renderCompare();
  }

  /* -------------------------------------------------------------
     4. Copy Buttons for Code Plates
     ------------------------------------------------------------- */
  function wireCopyButtons(root) {
    (root || document).querySelectorAll(".copy-btn").forEach((btn) => {
      if (btn.dataset.wired) return;
      btn.dataset.wired = "1";
      btn.addEventListener("click", () => {
        const plate = btn.closest(".code-plate");
        const code = plate ? plate.querySelector("pre code") : null;
        if (!code || !navigator.clipboard) return;
        navigator.clipboard.writeText(code.textContent).then(() => {
          const prev = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = prev;
          }, 1400);
        });
      });
    });
  }
  wireCopyButtons(document);

  /* -------------------------------------------------------------
     5. Screenshot Lightbox (click-to-zoom + prev/next filmstrip)
     ------------------------------------------------------------- */
  const lightbox = document.getElementById("shot-lightbox");
  const shotTriggers = Array.from(document.querySelectorAll(".shot-trigger"));
  let activeShotIndex = 0;

  if (lightbox && shotTriggers.length) {
    const lbImg = document.getElementById("lightbox-img");
    const lbTitle = document.getElementById("lightbox-title");
    const lbCap = document.getElementById("lightbox-caption");
    const lbCounter = document.getElementById("lightbox-counter");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");
    const lbClose = document.getElementById("lightbox-close");

    function showShot(index) {
      activeShotIndex = (index + shotTriggers.length) % shotTriggers.length;
      const trig = shotTriggers[activeShotIndex];
      const img = trig.querySelector("img");
      if (lbImg && img) {
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.getAttribute("alt") || "";
      }
      if (lbTitle) lbTitle.textContent = trig.dataset.title || "";
      if (lbCap) lbCap.textContent = trig.dataset.caption || "";
      if (lbCounter) lbCounter.textContent = `${activeShotIndex + 1} / ${shotTriggers.length}`;
    }

    shotTriggers.forEach((trig, idx) => {
      trig.addEventListener("click", () => {
        showShot(idx);
        if (typeof lightbox.showModal === "function") {
          lightbox.showModal();
        }
      });
    });

    if (lbPrev) lbPrev.addEventListener("click", () => showShot(activeShotIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => showShot(activeShotIndex + 1));
    if (lbClose) lbClose.addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showShot(activeShotIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showShot(activeShotIndex + 1);
      }
    });
  }

  /* -------------------------------------------------------------
     6. Sticky TOC Active Link Highlighting
     ------------------------------------------------------------- */
  const tocLinks = Array.from(document.querySelectorAll(".toc-bar a"));
  const sections = tocLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            tocLinks.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 }
    );
    sections.forEach((s) => io.observe(s));
  }
})();
