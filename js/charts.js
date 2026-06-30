/* ============================================================
   CHARTS — D3 data-viz for the CAC audit deck.
   - Annual intake (line + area + least-squares trend)
   - Course-selection radial bar chart
   - 8 UGPP annexure distributions (multicoloured vertical bars)
   All SVGs use a viewBox so they scale with their container.
   Charts render once up-front; the deck engine can re-trigger
   the entrance animation on slide-enter via CACCharts.play().
   ============================================================ */
(function () {
  if (typeof d3 === 'undefined') return;

  /* ---------------------------------------------------------
     SHARED DEPARTMENT PALETTE
     One colour per discipline, used by BOTH the radial and the
     UGPP bars so a department reads as the same hue everywhere.
     Warm-anchored (CAC = saffron, the hero) with a few cool /
     muted accents for separation — deliberately NOT Office
     primaries, to stay native to the deck.
     --------------------------------------------------------- */
  const DEPT = {
    CAC:   '#e8820c', // saffron — hero
    HCD:   '#c0492f', // terracotta
    DMA:   '#f6b21a', // gold
    VCSB:  '#2f6f6a', // deep teal
    BSSD:  '#9c6b3f', // bronze
    IAIDP: '#4a7790', // slate blue
    IADP:  '#7d8f3a', // olive
    CAP:   '#a8567a', // muted plum
    FILM:  '#6e1a12', // maroon
    CE:    '#c98a2b', // amber
    PSD:   '#566a86', // dusk blue
  };
  const deptColor = (code) => DEPT[code] || '#8a8079';

  const animQueue = []; // {fn} entrance animations, replayable per slide

  /* ---------------------------------------------------------
     1. ANNUAL STUDENT INTAKE — line + area + trend
     --------------------------------------------------------- */
  function renderIntake() {
    const el = document.getElementById('chart-intake');
    if (!el) return;

    const years  = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
    const values = [11, 9, 18, 25, 21, 21, 21, 33];
    const data   = years.map((y, i) => ({ year: y, value: values[i] }));

    const W = 980, H = 380, m = { top: 34, right: 28, bottom: 40, left: 40 };
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);

    const x = d3.scalePoint().domain(years).range([m.left, W - m.right]).padding(0.5);
    const y = d3.scaleLinear().domain([0, d3.max(values) * 1.18]).range([H - m.bottom, m.top]);

    // horizontal gridlines
    svg.append('g').attr('class', 'axis grid').attr('transform', `translate(${m.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.left - m.right)).tickPadding(10))
      .call(g => g.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(x).tickSize(0).tickPadding(12))
      .call(g => g.select('.domain').remove());

    const line = d3.line().x(d => x(d.year)).y(d => y(d.value)).curve(d3.curveMonotoneX);
    const area = d3.area().x(d => x(d.year)).y0(H - m.bottom).y1(d => y(d.value)).curve(d3.curveMonotoneX);

    // least-squares trend
    const n = data.length, sx = d3.sum(years), sy = d3.sum(values);
    const sxy = d3.sum(data, d => d.year * d.value), sxx = d3.sum(data, d => d.year * d.year);
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const intc = (sy - slope * sx) / n;
    const trend = [years[0], years[years.length - 1]].map(yr => ({ year: yr, value: slope * yr + intc }));

    svg.append('path').datum(data).attr('class', 'area-path').attr('d', area);
    svg.append('path').datum(trend).attr('class', 'trend-path')
      .attr('d', d3.line().x(d => x(d.year)).y(d => y(d.value)));
    const path = svg.append('path').datum(data).attr('class', 'line-path').attr('d', line);
    const dots = svg.selectAll('.dot').data(data).join('circle')
      .attr('class', 'dot').attr('cx', d => x(d.year)).attr('cy', d => y(d.value)).attr('r', 5);
    const labels = svg.selectAll('.v-label').data(data).join('text')
      .attr('class', 'v-label').attr('x', d => x(d.year)).attr('y', d => y(d.value) - 14)
      .attr('text-anchor', 'middle').text(d => d.value);

    // entrance: draw the line, pop dots
    animQueue.push(function play() {
      const L = path.node().getTotalLength();
      path.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L)
        .transition().duration(1100).ease(d3.easeCubicInOut).attr('stroke-dashoffset', 0);
      dots.attr('opacity', 0).transition().delay((d, i) => 250 + i * 90).duration(300).attr('opacity', 1);
      labels.attr('opacity', 0).transition().delay((d, i) => 350 + i * 90).duration(300).attr('opacity', 1);
    });
  }

  /* ---------------------------------------------------------
     2. COURSE SELECTION ACROSS PROGRAMS — radial bar chart
     --------------------------------------------------------- */
  function renderRadial() {
    const el = document.getElementById('chart-radial');
    if (!el) return;

    const data = [
      { code: 'CAC', n: 41 }, { code: 'HCD', n: 25 }, { code: 'DMA', n: 24 },
      { code: 'VCSB', n: 14 }, { code: 'BSSD', n: 12 }, { code: 'IAIDP', n: 9 },
      { code: 'IADP', n: 5 }, { code: 'CAP', n: 4 }, { code: 'FILM', n: 3 },
      { code: 'CE', n: 2 }, { code: 'PSD', n: 2 },
    ];

    // generous viewBox + smaller radii so the longest labels (IAIDP/VCSB)
    // finish well inside the box — no clipping at any angle.
    const S = 680, c = S / 2;
    const inner = 56, outer = 162, labelR = 172;
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${S} ${S}`);
    const g = svg.append('g').attr('transform', `translate(${c},${c})`);

    const x = d3.scaleBand().domain(data.map(d => d.code)).range([0, 2 * Math.PI]).padding(0.1);
    const y = d3.scaleRadial().domain([0, d3.max(data, d => d.n)]).range([inner, outer]);

    const arc = d3.arc().innerRadius(inner).outerRadius(d => y(d.n))
      .startAngle(d => x(d.code)).endAngle(d => x(d.code) + x.bandwidth())
      .padAngle(0.02).padRadius(inner);

    // faint full-circle track per band
    const track = d3.arc().innerRadius(inner).outerRadius(outer)
      .startAngle(d => x(d.code)).endAngle(d => x(d.code) + x.bandwidth()).padAngle(0.02).padRadius(inner);
    g.selectAll('.radial-track').data(data).join('path')
      .attr('class', 'radial-track').attr('d', track)
      .attr('fill', 'rgba(22,19,13,.035)');

    const bars = g.selectAll('.radial-arc').data(data).join('path')
      .attr('class', 'radial-arc').style('fill', d => deptColor(d.code)).attr('d', arc);

    // hub
    g.append('circle').attr('r', inner - 8).attr('fill', 'none')
      .attr('stroke', 'rgba(22,19,13,.12)').attr('stroke-width', 1);
    g.append('text').attr('class', 'radial-hub').attr('text-anchor', 'middle').attr('dy', '-0.05em')
      .text('11');
    g.append('text').attr('class', 'radial-hub-sub').attr('text-anchor', 'middle').attr('dy', '1.5em')
      .text('programs');

    // upright, never-upside-down labels just outside the ring
    const mid = d => x(d.code) + x.bandwidth() / 2;
    const labels = g.selectAll('.radial-label').data(data).join('text')
      .attr('class', 'radial-label')
      .attr('text-anchor', d => (mid(d) < Math.PI ? 'start' : 'end'))
      .attr('transform', d => {
        const a = mid(d), right = a < Math.PI;
        return `rotate(${a * 180 / Math.PI - 90}) translate(${labelR},0) rotate(${right ? 0 : 180})`;
      })
      .attr('dy', '0.32em');
    labels.append('tspan').attr('font-weight', 700).text(d => d.code);
    labels.append('tspan').attr('class', 'radial-count').attr('dx', '0.45em').text(d => d.n);

    animQueue.push(function play() {
      bars.attr('opacity', 0).attr('transform', 'scale(0.6)')
        .transition().delay((d, i) => i * 55).duration(600).ease(d3.easeBackOut.overshoot(1.1))
        .attr('opacity', 1).attr('transform', 'scale(1)');
      labels.attr('opacity', 0).transition().delay((d, i) => 200 + i * 55).duration(400).attr('opacity', 1);
    });
  }

  /* ---------------------------------------------------------
     3. UGPP ANNEXURE — 8 multicoloured vertical bar charts
        Each department is its own colour (faithful to the PPT,
        where every series is a single coloured bar).
     --------------------------------------------------------- */
  const UGPP = {
    'y2-studio-odd':    [['CAC', 32], ['HCD', 12], ['DMA', 7], ['BSSD', 6], ['VCSB', 2], ['IAIDP', 1]],
    'y2-studio-even':   [['CAC', 37], ['DMA', 10], ['HCD', 4], ['VCSB', 4], ['BSSD', 2], ['FILM', 2], ['IADP', 2], ['IAIDP', 1], ['PSD', 1]],
    'y2-workshop-odd':  [['CAC', 8], ['HCD', 4], ['VCSB', 4], ['IADP', 2], ['DMA', 1], ['IAIDP', 1]],
    'y2-workshop-even': [['CAC', 10], ['IAIDP', 4], ['HCD', 2], ['IADP', 2], ['VCSB', 2]],
    'y3-studio-odd':    [['CAC', 36], ['HCD', 10], ['DMA', 5], ['VCSB', 4], ['BSSD', 3], ['CE', 1]],
    'y3-workshop-odd':  [['CAC', 14], ['DMA', 3], ['HCD', 2], ['CE', 1]],
    'y3-studio-even':   [['CAC', 21], ['DMA', 13], ['HCD', 12], ['VCSB', 10], ['CAP', 7], ['BSSD', 4], ['FILM', 2], ['PSD', 1]],
    'y3-workshop-even': [['CAC', 10], ['HCD', 6], ['VCSB', 3], ['IAIDP', 2]],
  };

  function renderMultiple(node) {
    const rows = UGPP[node.dataset.set];
    const svgEl = node.querySelector('svg');
    if (!rows || !svgEl) return;

    const W = 460, H = 270, m = { top: 22, right: 14, bottom: 40, left: 34 };
    const svg = d3.select(svgEl).attr('viewBox', `0 0 ${W} ${H}`);
    const max = d3.max(rows, d => d[1]);
    const x = d3.scaleBand().domain(rows.map(d => d[0])).range([m.left, W - m.right]).padding(0.28);
    const y = d3.scaleLinear().domain([0, max * 1.1]).range([H - m.bottom, m.top]);

    svg.append('g').attr('class', 'axis grid').attr('transform', `translate(${m.left},0)`)
      .call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.left - m.right)).tickPadding(8))
      .call(g => g.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(x).tickSize(0).tickPadding(8))
      .call(g => g.select('.domain').remove());

    const base = y(0);
    const bars = svg.selectAll('.bar').data(rows).join('rect')
      .attr('class', 'bar').style('fill', d => deptColor(d[0]))
      .attr('x', d => x(d[0])).attr('width', x.bandwidth())
      .attr('y', d => y(d[1])).attr('height', d => base - y(d[1])).attr('rx', 2);
    const vlabels = svg.selectAll('.v-label').data(rows).join('text')
      .attr('class', 'v-label').attr('x', d => x(d[0]) + x.bandwidth() / 2)
      .attr('y', d => y(d[1]) - 6).attr('text-anchor', 'middle').text(d => d[1]);

    animQueue.push(function play() {
      bars.attr('y', base).attr('height', 0)
        .transition().delay((d, i) => i * 60).duration(550).ease(d3.easeCubicOut)
        .attr('y', d => y(d[1])).attr('height', d => base - y(d[1]));
      vlabels.attr('opacity', 0).transition().delay((d, i) => 150 + i * 60).duration(300).attr('opacity', 1);
    });
  }

  function renderMultiples() {
    document.querySelectorAll('.multiple[data-chart="ugpp"]').forEach(renderMultiple);
  }

  /* ---- boot ---- */
  renderIntake();
  renderRadial();
  renderMultiples();

  // expose a play() so the deck engine can run entrance anims on slide-enter
  window.CACCharts = {
    deptColor,
    DEPT,
    play() { animQueue.forEach(fn => { try { fn(); } catch (e) {} }); },
  };
})();
