---
name: visuals
description: D3 v7 visualization patterns for interactive technical explanations
---

# Visuals

D3 v7 visualization patterns for moonshine explanations. For the HTML scaffold, CSS foundation, and article layout, see `ARTICLE.md`.

D3 owns the DOM, with no framework layer. Use `.join()` for data binding, `selection.call()` for reusable chart functions, and `d3.dispatch` for cross-chart communication (see State Coordination in `ARTICLE.md`). The scaffold's helpers (`rng`, `css`, `responsive`, `loop`, `keyHandle`, `narrow`, `reducedMotion`) are used throughout this file.

Colors come from the scaffold's palette: `var(--text)` in `.style()` calls, and `css('--text')` (the resolved hex) wherever a scale, interpolator, or canvas computes with the color. See "Colors in figures" in `ARTICLE.md`.

## Rendering Technology

Choose the technology that fits each figure. Start with SVG and only switch when you have a reason to.

**SVG** is the default for most explanatory figures. Crisp text, CSS styling, accessibility, DOM-based interaction. Works well under ~2,000 elements.

**Canvas 2D** for dense data (2K-100K points), real-time animation, or pixel-level effects. Requires manual hit detection (quadtree for hover) and loses DOM accessibility without extra work.

**WebGL** for massive datasets (100K+) or GPU-computed effects. High setup cost. Use only when Canvas can't keep up.

**HTML + CSS** for tables, icon arrays, text-heavy layouts, and simple progress indicators. Underrated. A well-styled HTML table is a visualization.

**Hybrid** Canvas for the data layer, SVG for axes and labels, HTML for controls and tooltips. Often the right answer for complex figures.

**Libraries:** D3 v7 is the primary tool. Add a library when it is the right fit (d3-sankey for Sankey diagrams, topojson-client for maps, KaTeX for math), loaded from a version-pinned CDN URL. Prefer fewer dependencies.

**Judgment:** The explanation's job is to communicate, not to benchmark. Switch to Canvas only when you hit a performance wall you can feel.

## Interaction

### Controls

HTML controls (sliders, checkboxes, buttons) linked to shared state via dispatch.

```js
const slider = document.getElementById("param-slider");
const valSpan = document.getElementById("param-val");
slider.addEventListener("input", () => {
  state.param = +slider.value;
  valSpan.textContent = state.param;
  dispatch.call("filter", null, state);
});
```

**Judgment:** One slider per parameter. Checkboxes for on/off toggles. Radio buttons for mutually exclusive modes. Keep controls inside the `.figure` container, above the chart.

**Pitfall:** Using `change` instead of `input` on range sliders. `change` fires only on release; `input` fires continuously during drag for live feedback.

### Hover & Tooltips

For dense figures (many polylines, bars, or nodes), dim siblings and promote the hovered element on `pointerenter`; restore on `pointerleave`. For detail values, use a positioned HTML div, not SVG `<title>`. Position near cursor and clamp to viewport.

```js
const tip = d3.select("body").append("div")
    .attr("class", "tip")
    .style("position", "fixed").style("pointer-events", "none").style("opacity", 0);

selection
  .on("pointerenter", (event, d) => {
    tip.html(`<strong>${d.name}</strong>: ${d.value}`).style("opacity", 1);
  })
  .on("pointermove", event => {
    const tw = tip.node().offsetWidth;
    const x = Math.min(event.clientX + 12, window.innerWidth - tw - 8);
    const y = Math.max(event.clientY - 32, 8);
    tip.style("left", `${x}px`).style("top", `${y}px`);
  })
  .on("pointerleave", () => tip.style("opacity", 0));
```

For sparse point charts, use Voronoi overlay so the hover target is the nearest point, not the point itself:

```js
const delaunay = d3.Delaunay.from(data, d => xScale(d.x), d => yScale(d.y));
svg.append("rect").attr("width", w).attr("height", h)
    .attr("fill", "none").attr("pointer-events", "all")
    .on("pointermove", event => {
      const [mx, my] = d3.pointer(event);
      const i = delaunay.find(mx, my);
      // highlight data[i], show tooltip at its position
    });
```

**Pitfall:** Positioning tooltip with `pageX`/`pageY` while using `position: fixed`. Use `clientX`/`clientY` for fixed positioning, `pageX`/`pageY` for absolute.

**Tap and keyboard:** a phone has no hover, and a keyboard user has no pointer. Whatever hover reveals must also appear on tap (`pointerdown` or `click` toggles the same highlight) and on focus. For a handful of marks, give each `tabindex="0"` and bind `focus`/`blur` to the hover handlers. For dense marks, use a **roving tabindex**: the figure takes one tab stop, arrow keys move a highlighted index through the data, and the tooltip or readout follows it.

### Brushing & Selection

`d3.brush` for 2D, `d3.brushX`/`d3.brushY` for single axis. Selection drives data filter, dispatches to linked views.

```js
const brush = d3.brushX()
    .extent([[0, 0], [innerWidth, innerHeight]])
    .on("brush end", event => {
      if (!event.selection) { dispatch.call("select", null, []); return; }
      const [x0, x1] = event.selection.map(xScale.invert);
      const keys = data.filter(d => d.value >= x0 && d.value <= x1).map(d => d.id);
      dispatch.call("select", null, keys);
    });
g.append("g").call(brush);
```

Ghost/active pattern: draw the full dataset in light gray (background), then the selected subset in accent color (foreground).

```js
dispatch.on("select.chart", keys => {
  const sel = new Set(keys);
  const isActive = d => sel.size === 0 || sel.has(d.id);
  circles.attr("fill", d => isActive(d) ? color(d.cat) : "#ddd")
         .attr("opacity", d => isActive(d) ? 0.85 : 0.15);
});
```

**Pitfall:** Brush coordinates are pixels. After resize, they map to wrong data values. Convert to data domain before resize, restore after.

### Scroll-Driven Narrative

Sticky figure with scrolling text steps. IntersectionObserver detects which step is active; step index drives figure state.

```js
const steps = document.querySelectorAll(".step");
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) goToStep(+e.target.dataset.step);
  });
}, { threshold: 0.5 });
steps.forEach(el => observer.observe(el));

const stages = [showOverview, splitByGroup, highlightOutliers];
function goToStep(i) { stages[i](); }
```

**Judgment:** Step-based (discrete triggers) for most explanations. Progress-based (continuous scroll percentage) only when properties should scrub smoothly (e.g., rotating a 3D view).

**Pitfall:** goToStep must be idempotent. When scrolling backward, the chart must transition correctly from any state to the target step, not only from the previous step.

### Drag

`d3.drag` on SVG elements. Constrain to axis or bounds, dispatch parameter change.

```js
const drag = d3.drag()
    .on("drag", (event, d) => {
      d.x = Math.max(0, Math.min(width, event.x));
      d3.select(event.sourceEvent.target).attr("cx", d.x);
      dispatch.call("filter", null, { threshold: xScale.invert(d.x) });
    });
handle.call(drag);
```

**Keyboard:** every draggable also moves with arrow keys: `keyHandle(node, "Learning rate", (dx) => setRate(rate + dx * 0.01))`. Keep the drag and key paths calling the same update function.

**Pitfall:** Forgetting to set `cursor: grab` on the draggable and `cursor: grabbing` during drag. Without visual cues, users don't discover the interaction. On touch, give small handles a larger invisible hit circle (radius 12px or more) and set `touch-action: none` on the drag surface.

**Pitfall:** Hover information stopping during drag. If a figure supports both hover (showing values) and drag (moving elements), both should work simultaneously. Don't let drag suppress hover updates.

### Rotating High-Dimensional Data

Any figure that projects points from $\mathbb{R}^d$ ($d \ge 4$) to the screen needs a rotation control. Don't invent one per figure: drag plus shift-drag stops at 4D, and a slider per plane stops long before $\binom{d}{2}$. Keep a full orthonormal view basis `Q` ($d$ rows: screen x, screen y, depth, the rest hidden) and offer three gestures on it:

- **Grab.** Draw each axis $e_k$ as a handle at its shadow $p_k = (Q_0[k], Q_1[k])$ (length 1 means it lies flat in the screen, 0 means hidden). Dragging the tip to $t$ applies the smallest rotation that moves it there. That rotation lives in the 3-space spanned by the screen and $r_k$, the hidden part of $e_k$: it maps $(t, \sqrt{1-|t|^2})$ to $(p_k, |r_k|)$ (Cook and Buja's manual control). Park hidden axes evenly on a small inner ring so they can be grabbed. Make the depth row the last axis touched; a background drag then tumbles toward it, which is shift-drag in any dimension.
- **Glide.** Animate to a named view (PCA, a symmetry plane, a coordinate pair) along the Grassmann geodesic. Take the signed SVD of the $2\times 2$ matrix of frame dot products, turn each principal pair at a constant rate, and add the in-screen spin that lands the target's orientation. A grand tour is a chain of these glides to random planes.
- **Plane grid.** Draw the lower triangle of $d \times d$ cells. Fill each cell by $|p_i \times p_j|$ (how face-on that plane is), and outline it by $|\Omega_{ij}|$ of the current motion (`G = Q_new^T Q_old`, `Omega = (G - G^T) / 2`). Dragging a cell applies a Givens turn in that plane and tapping it glides there. The diagonal holds the axes, filled by $|p_k|^2$; those shares always sum to 2.

The moonshine gallery ships this as `docs/lib/rotor.js` (`Rotor.mount(el, { points, edges, dims, views })`, with math checks under `Rotor.math.runChecks()`).

**Pitfall:** Rotating by Euler angles or re-orthonormalizing a blended matrix every frame. Apply every gesture as an exact rotation of `Q` so it stays orthonormal, and test that.

**Pitfall:** An animation loop that schedules itself and also gets woken by the motion it causes. Each frame then doubles the pending callbacks. Guard `wake()` while a tick is running.

### Bidirectional Manipulation

When a concept appears in two views, both views should accept input. If dragging in one view updates the other, the other should be draggable back. The reader should never have to guess which side is the "input."

For continuous mappings, constrain drag to the valid range. For discrete mappings, use click or toggle. When drag must follow a curve or manifold, precompute a position-to-parameter lookup and snap to the nearest valid state.

**Pitfall:** Forgetting to sync external controls. If a slider and a draggable handle both control the same value, moving one must update the other.

### Live Formulas (reactive KaTeX)

When a reader drags a handle that has a symbolic counterpart (`τ` in a metric, `k` in a kernel, a learning rate in an update rule), render the formula *beside* the handle and re-render it on drag so the numeric substitution tracks the motion. The formula IS the caption of the motion.

Template the TeX with placeholders for live values, color-match the substituted numbers to the handle, and re-render inside `requestAnimationFrame` to coalesce rapid drags.

```js
// Template TeX with live values. Color matches the draggable handle.
const TEX = (ctx) => `
  ds^2 = \\frac{|d\\color{#2563eb}{\\tau}|^2}{(\\operatorname{Im}\\color{#2563eb}{\\tau})^2}
  \\;\\approx\\; \\frac{|d\\tau|^2}{\\color{#2563eb}{${ctx.imTau.toFixed(3)}}^2}
`;

const liveEl = document.getElementById('math-metric-live');
let rafId = null;
function renderLive(ctx) {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = null;
    if (!Number.isFinite(ctx.imTau)) {
      // Fallback: show the symbolic form only, never "NaN".
      katex.render('ds^2 = |d\\tau|^2 / (\\operatorname{Im}\\tau)^2', liveEl,
        { throwOnError: false, displayMode: true });
      return;
    }
    katex.render(TEX(ctx), liveEl, { throwOnError: false, displayMode: true });
  });
}
// Call once on init, then from each drag tick.
```

Keep the original *static* formula alongside the live one. The reader sees the symbolic form and its numeric instance at once, and that pairing is the pedagogical payload.

**When to use:** short formulas whose symbols map 1:1 to a handle the reader is actively manipulating. One or two live values, not a wall of numbers.

**When NOT to use:** long derivations, static theorem statements, anything where re-rendering is visual noise. Reactive math is a spotlight, not wallpaper. If every formula on the page animates, none of them do.

**Pair with color:** match the color of the dragged handle to the color of the corresponding symbol in the formula using the KaTeX `\color{#hex}{}` macro. The visual link between the moving dot and the moving number is the whole point.

**Performance:** coalesce re-renders in `requestAnimationFrame`. One KaTeX render per frame is fine; ten is not. KaTeX's `render()` rebuilds the subtree each call, so keep the target element small and don't nest a live formula inside another reactive container.

**Fallback:** if a live value is `NaN` or `undefined` during a transient state (drag outside bounds, before init), render the symbolic form only. Never show `NaN` to a reader.

**Pitfall:** layout jitter when the number's width changes (e.g. `1.5` → `0.875`). Reserve fixed width on the live formula's container, or use `min-width` / `tabular-nums` styling on the host, so the prose below doesn't reflow each frame.

## Motion

### Transitions

Use `.transition().duration(ms)` on selections. Key functions for object constancy so elements track identity across data updates.

```js
svg.selectAll("circle")
  .data(data, d => d.id)
  .join(
    enter => enter.append("circle")
        .attr("r", 0).attr("cx", d => x(d.x)).attr("cy", d => y(d.y))
      .call(e => e.transition().duration(500).attr("r", d => r(d.val))),
    update => update.call(u => u.transition().duration(500)
        .attr("cx", d => x(d.x)).attr("cy", d => y(d.y))),
    exit => exit.call(e => e.transition().duration(300).attr("r", 0).remove())
  );
```

Interrupt previous transitions before starting new ones: `selection.interrupt()`.

**Reduced motion:** CSS can't stop a JS animation. Transitions use `.duration(reducedMotion() ? 0 : 500)`, and every `requestAnimationFrame` simulation runs through `loop(el, frame, showFinal)`, which starts it only on screen and, under reduced motion, draws the end state instead.

Easing: `easeCubicOut` for responsive UI (fast start, gentle stop). `easeLinear` for continuous data playback. `easeCubicInOut` for smooth position changes.

**Judgment:** Skip transitions for discrete rearrangements triggered by drag (reordering axes, swapping panels, moving items between groups). The reader's hand already tracks position; animation competes.

**Pitfall:** Animating from undefined. If an element has no initial position, the transition starts from 0,0. Always set initial attributes in the enter callback before transitioning.

**Pitfall:** Demonstrations that move too fast. When a probe particle moves through a field or an animation shows cause-and-effect, the reader needs time to see the response. Err on the side of too slow. A demonstration that takes 3 seconds to play teaches more than one that finishes in 0.5 seconds.

### Choreography

Sequence multi-stage transitions. Coordinated delays are more robust than `transition.end()` promises (which reject on interruption or empty selections).

```js
function staged(data) {
  const joined = svg.selectAll(".bar").data(data, d => d.id);
  const exitDur = 300, moveDur = 400, enterDur = 400;
  const moveDelay = joined.exit().empty() ? 0 : exitDur;
  joined.join(
    enter => enter.append("rect").attr("class", "bar")
        .attr("y", height).attr("height", 0)
      .call(e => e.transition().delay(moveDelay + moveDur).duration(enterDur)
        .attr("y", d => y(d.val)).attr("height", d => height - y(d.val))),
    update => update.call(u => u.transition().delay(moveDelay).duration(moveDur)
        .attr("y", d => y(d.val))),
    exit => exit.call(e => e.transition().duration(exitDur)
        .attr("height", 0).attr("y", height).remove())
  );
}
```

Stagger with delay: `.delay((d, i) => i * 30)`. Keep total stagger under 500ms.

### Shape Morphing

Parametric morphs for shapes that share parameters (circle to rect via cornerRadius, bar to arc via angle/radius). Point resampling for shapes that differ in topology: resample both to 128 evenly-spaced points, interpolate per frame.

**Judgment:** Morphing should prove equivalence ("this bar chart and this pie chart show the same data"). Don't morph between unrelated states for spectacle.

**Pitfall:** `d3.interpolateString` on SVG path `d` attributes produces garbage when paths have different commands. Always use parametric interpolation or point resampling.

## Charts

### Line & Area

```js
const line = d3.line().x(d => x(d.date)).y(d => y(d.val))
    .defined(d => d.val != null)
    .curve(d3.curveBasis);
```

Curve types: `curveBasis` for smooth, `curveStep` for discrete, `curveLinear` (default) for connecting points. `curveMonotoneX` for sparklines (no overshoot).

Multi-series: group data, one `<path>` per group. Confidence bands: area between `y0(d => y(d.lower))` and `y1(d => y(d.upper))`.

**Pitfall:** Missing `.defined()` on line generators. Without it, null values draw to (0,0).

**Pitfall:** Parametric curves with asymptotes. Split the parameter range at known singularities and draw each branch as a separate path. Let the SVG clip path handle visual clipping rather than breaking the curve generator at the boundary.

### Bar & Histogram

Vertical bars: `scaleBand` for x, `scaleLinear` for y. Horizontal: swap axes. Grouped: nested `scaleBand`. Stacked: `d3.stack()`. Histogram: `d3.bin()` to bucket continuous data.

**Pitfall:** Bar charts must include zero in the y-domain.

### Scatter & Bubble

Both axes `scaleLinear`. Size encoding: `scaleSqrt` for area perception, not `scaleLinear` on radius. Jitter for overlapping points. Density contours for very dense data: `d3.contourDensity()`.

**Pitfall:** Using `scaleLinear` for bubble radius. The eye reads area, not radius. `scaleSqrt` handles this.

### Heatmap & Matrix

Grid of rects, `scaleBand` for both axes. Color: `scaleSequential` + `interpolateBlues` or `interpolateViridis`. Add cell labels when grid is coarse (cells > 30px).

Adjacency matrix: nodes on both axes. Sort by cluster to reveal community structure as dense diagonal blocks.

### Network & Graph

Node-link: `d3.forceSimulation` with forces for link springs, charge repulsion, and centering. Chord: `d3.chord()` + `d3.ribbon()`. Sankey: `d3-sankey` (separate CDN import). Arc diagram: nodes on a line, links as curved arcs.

**Judgment:** Node-link for topology. Matrix for density. Chord for flow volumes. Sankey for quantities through a pipeline. Node-link becomes a hairball past ~500 nodes.

### Hierarchy

Build: `d3.hierarchy()` from nested data, `d3.stratify()` from flat id/parentId. Tree: `d3.tree()`. Treemap: `d3.treemap()`. Pack: `d3.pack()`. Sunburst: `d3.partition()` + `d3.arc()`.

**Judgment:** Treemap for size comparison. Tree for tracing paths. Pack for grouping. Sunburst for full hierarchy with depth.

### Distributions

Box plot: quartiles, whiskers, outlier dots. Violin: `d3.bin()` to build density, mirror as area. Bee swarm: `d3.forceSimulation` with `forceX` + `forceCollide`, pre-compute with `.stop(); .tick(120)`. Ridgeline: stacked area charts offset vertically.

**Judgment:** Box plot hides bimodality. Violin shows shape but hides individuals. Bee swarm shows every point but degrades past ~500 per group.

### Small Multiples

Grid of the same chart repeated across categories. Shared scales (compute domains from full dataset before per-panel loop). Only draw y-axis on leftmost column, x-axis on bottom row.

**Pitfall:** Creating scales inside the per-panel loop accidentally produces independent scales.

### Sparklines

Tiny line charts (60-80px wide, 20px tall). No axes. `curveMonotoneX` for no overshoot. End dot for current value. Shared y-domains when sparklines sit side by side.

## Polish

### Scales & Axes

`scaleLinear` (default quantitative), `scaleLog` (spans 2+ orders, strictly positive), `scaleSqrt` (area encoding), `scaleBand` (categorical), `scaleUtc` (temporal).

Responsive ticks: `ticks(Math.max(2, innerWidth / 80))`. Label collision: reduce tick count first, truncate, stagger, rotate as last resort.

**Pitfall:** `.nice()` on bar charts can push the lower bound below zero.

### Color

Sequential: `interpolateBlues` (single hue) or `interpolateViridis` (multi-hue, colorblind-safe). Diverging: `scaleDiverging` with meaningful midpoint. Categorical: `schemeTableau10` (up to 10). Colorblind-safe: Tableau10, viridis, Tol Bright.

WCAG contrast: 4.5:1 minimum for text against background, in both light and dark mode. Sequential ramps that end near white vanish on a dark background; anchor them on `css('--fig-bg')` or pick a ramp per scheme, and rebuild the scale on each render.

### Annotation

Direct labeling beats legends for 5 or fewer series. Leader lines connect data point to label. Reference lines for thresholds (dashed, lighter than data). Force-based label placement to avoid overlap: pre-compute with `simulation.stop(); simulation.tick(120)`.

**Judgment:** Annotate the surprising, not the obvious. 1-3 callouts per chart maximum.

### Typography in SVG

`text-anchor` for horizontal alignment. `dy="0.35em"` to vertically center. `<tspan>` for multi-line. `<foreignObject>` for HTML content (equations, styled text).

Font: use `var(--heading-font)` for all SVG text. Body font is for article prose, not chart labels.

**Pitfall:** `getComputedTextLength()` returns 0 if text is not yet in the DOM. Append first, then measure. For pre-layout measurement, use [pretext](https://github.com/chenglou/pretext) which computes text metrics from font tables directly.

## Data

Every dataset in a figure is either real or labeled simulated (see The Ledger in `SKILL.md`).

### Real Data

Fetch the dataset from its source (UCI, a government catalog, a paper's supplement), save it under `data/`, and embed it as a JS array, or load it with `d3.csv` when it is large. Cite it in the caption and the footer. Keep it exactly as published: when you drop rows (missing values) or columns, say so in a code comment and, if it changes a number the reader sees, in the prose. Check a few rows against the source after embedding.

### Transformations

Group, aggregate, bin, sort, normalize, pivot with D3's built-ins: `d3.group`, `d3.rollup`, `d3.bin`, `d3.stack`, `d3.hierarchy`.

### Simulated Data

When explaining a concept rather than a dataset, generate data from a stated process (a known distribution, a model with named parameters) using the seeded `rng`, so the figure is the same on every load and matches its caption. Choose parameters that make the pattern visible, and say in the caption that the data is simulated. Simulated data never borrows the name, column labels, or row labels of a real dataset or study.

## Iteration

Generating a visualization in one pass often produces something that works but doesn't communicate well. Refine in passes:

1. **Structure** Get the data, encoding, and layout right. Does the visualization type match the data question? Are scales and color correct?
2. **Legibility** Can the reader identify values? Do labels fit? Is the palette accessible?
3. **Interaction** Does this interaction build intuition that prose alone can't? Is it discoverable? Does it work on touch?
4. **Narrative** Does an annotation highlight the key insight? Is the caption informative? Does the visual flow match the article's progression?
5. **Stress** What happens at extreme values? During rapid interaction? At 390px wide, in dark mode, from the keyboard alone, and with reduced motion on? `SKILL.md` Phase 5 lists the checks.

When an article has multiple figures, iterate across them: consistent color encoding, consistent scales where comparison matters, linked interactions that don't loop, and a visual progression that matches the narrative arc.

## Performance

**Budget:** 16ms per frame (60fps). SVG limit: ~2,000 elements. Canvas limit: ~100,000 elements. WebGL beyond that.

**Dirty-flag rendering:** Track which layers changed, redraw only those. Coalesce rapid events with requestAnimationFrame.

**Pre-computation:** Run expensive layouts (force simulation, label placement) synchronously before first render.

## Accessibility

The floor for every figure:

- **Named.** An SVG or canvas gets `role="img"` and an `aria-label` saying what it shows; an interactive one gets `role="group"` plus labels on its parts. Every figure has a caption.
- **Reachable.** Every control and draggable is reachable with Tab and operable with keys (`keyHandle`, roving tabindex for dense marks). Focus is visible (`:focus-visible` in the scaffold).
- **Not hover-only.** What hover shows, focus and tap show too.
- **Announced.** A live readout that changes with interaction sits in an `aria-live="polite"` element.
- **Motion-safe.** Under reduced motion, animations show their end state (`loop`, zero-duration transitions).
- **Not color-only.** Categories differ in shape, position, or a label as well as color.

A hidden data table can back up a complex chart for screen readers.
