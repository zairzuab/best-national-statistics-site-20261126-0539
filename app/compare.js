/* Province selection, derived comparisons and local SVG charts. */
window.ProvinceCompare = (() => {
  const D = ContextData;
  const metrics = {
    population: {
      label: 'Population',
      unit: 'people',
      date: 'September 2020',
      source: 'census',
      digits: 0,
      value: province => province[2],
    },
    area: {
      label: 'Area',
      unit: 'km²',
      date: '2021',
      source: 'area',
      digits: 2,
      value: province => province[3],
    },
    density: {
      label: 'Population density',
      unit: 'people / km²',
      date: 'Calculated · population 2020 / area 2021',
      source: 'area',
      digits: 1,
      value: province => province[2] / province[3],
    },
  };
  let left = 'Jawa Barat';
  let right = 'DKI Jakarta';
  let selectedMetric = 'population';
  function getProvince(name) {
    return NUSA.provinces.find(province => province[0] === name);
  }
  function options(selected) {
    return [...NUSA.provinces]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(province => {
        const choice = province[0] === selected ? ' selected' : '';
        return `<option${choice}>${province[0]}</option>`;
      })
      .join('');
  }
  function picker(id, label, selected) {
    return `<label class="compare-picker" for="${id}">
      <span>${label}</span>
      <select id="${id}">${options(selected)}</select>
    </label>`;
  }
  function profile(province, side) {
    const rows = Object.values(metrics).map(metric => {
      return `<div class="compare-stat">
        <dt>${metric.label}</dt>
        <dd>${D.number(metric.value(province), metric.digits)}
          <span>${metric.unit}</span>
        </dd>
        <div class="compare-date">${metric.date}</div>
        ${D.sourceControl(metric.source)}
      </div>`;
    });
    return `<article class="panel compare-profile ${side}">
      <div class="eyebrow">${province[1]} · CENSUS-ERA PROVINCE</div>
      <h2>${province[0]}</h2>
      <dl>${rows.join('')}</dl>
    </article>`;
  }
  function chart(first, second) {
    const metric = metrics[selectedMetric];
    const values = [metric.value(first), metric.value(second)];
    const max = Math.max(...values) * 1.12;
    const colors = ['#be5935', '#214d57'];
    const names = [first[0], second[0]];
    const bars = values.map((value, index) => {
      const y = 48 + index * 94;
      const width = value / max * 570;
      return `<text x="12" y="${y - 12}" class="comparison-name">${names[index]}</text>
        <rect x="12" y="${y}" width="570" height="28" rx="4" fill="#eef1e8"/>
        <rect x="12" y="${y}" width="${width}" height="28" rx="4" fill="${colors[index]}">
          <title>${names[index]}: ${D.number(value, metric.digits)} ${metric.unit}</title>
        </rect>
        <text x="12" y="${y + 46}">${D.number(value, metric.digits)} ${metric.unit}</text>`;
    });
    const summary = names.map((name, i) => {
      return `${name}: ${D.number(values[i], metric.digits)} ${metric.unit}`;
    }).join('; ');
    return `<svg class="compare-svg" viewBox="0 0 600 215" role="img" aria-label="${summary}">
      <title>${metric.label} comparison. ${summary}</title>
      ${bars.join('')}
      <text x="582" y="207" text-anchor="end">Linear scale · bars start at zero</text>
    </svg>`;
  }
  function difference(first, second) {
    const metric = metrics[selectedMetric];
    const a = metric.value(first);
    const b = metric.value(second);
    const delta = a - b;
    if (delta === 0) {
      return `<p class="comparison-summary">Both selections have the same ${metric.label.toLowerCase()}.
        Choose a different province to explore a contrast.</p>`;
    }
    const percentage = Math.abs(delta) / b * 100;
    const relationship = delta > 0 ? 'higher' : 'lower';
    return `<p class="comparison-summary">
      <strong>${first[0]}</strong> has ${D.number(Math.abs(delta), metric.digits)}
      ${metric.unit} ${delta > 0 ? 'more' : 'less'} than ${second[0]}.
      That is <strong>${D.number(percentage, 1)}% ${relationship}</strong>,
      using ${second[0]} as the reference. Difference calculated from the source observations.
    </p>`;
  }
  function page() {
    return `<div class="page-heading">
      <div>
        <div class="eyebrow">TWO PLACES, ONE CLEAR COMPARISON</div>
        <h1>Compare provinces.</h1>
        <p>Look beyond the national average. Choose any two census-era provinces.</p>
      </div>
      <a class="button" href="#provinces">Browse the full table →</a>
    </div>
    <div class="boundary-note">
      <span aria-hidden="true">ⓘ</span>
      <div>
        <strong>The same historical boundaries, side by side</strong>
        <p>Population is from the September 2020 BPS census; area is from 2021.
        Papua and West Papua include territories later separated into new provinces.
        Density divides these two dated figures; it is not a current estimate.</p>
      </div>
    </div>
    <section class="panel compare-selectors" aria-label="Choose provinces">
      ${picker('compare-left', 'First province · orange', left)}
      <button class="quiet-button" id="compare-swap" aria-label="Swap selected provinces">Swap ⇄</button>
      ${picker('compare-right', 'Second province · teal', right)}
    </section>
    <div id="comparison-results" aria-live="polite"></div>`;
  }
  function update() {
    const first = getProvince(left);
    const second = getProvince(right);
    const metric = metrics[selectedMetric];
    const controls = Object.entries(metrics).map(([key, item]) => {
      return `<option value="${key}"${key === selectedMetric ? ' selected' : ''}>${item.label}</option>`;
    }).join('');
    document.querySelector('#comparison-results').innerHTML = `
      <div class="compare-profiles">
        ${profile(first, 'compare-orange')}
        ${profile(second, 'compare-teal')}
      </div>
      <section class="panel compare-chart-panel">
        <div class="panel-heading">
          <div>
            <h2>A difference of scale</h2>
            <p>${metric.label} · ${metric.unit} · ${metric.date}</p>
          </div>
          <label class="compact-select">Compare
            <select id="compare-metric">${controls}</select>
          </label>
        </div>
        ${chart(first, second)}
        ${difference(first, second)}
        <div class="panel-source">${D.sourceControl(metric.source)}</div>
      </section>`;
    document.querySelector('#compare-metric').addEventListener('change', event => {
      selectedMetric = event.target.value;
      update();
      document.querySelector('#compare-metric').focus({preventScroll: true});
    });
  }
  function mount() {
    update();
    document.querySelector('#compare-left').addEventListener('change', event => {
      left = event.target.value;
      update();
    });
    document.querySelector('#compare-right').addEventListener('change', event => {
      right = event.target.value;
      update();
    });
    document.querySelector('#compare-swap').addEventListener('click', () => {
      [left, right] = [right, left];
      document.querySelector('#compare-left').value = left;
      document.querySelector('#compare-right').value = right;
      update();
    });
  }
  return {page, mount};
})();
