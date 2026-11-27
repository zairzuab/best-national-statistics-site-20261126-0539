/* Shared-year small multiples: population levels and annual percentage series.
 * Separate labelled axes avoid implying that millions of people are percentages.
 */
window.HistoryExplorer = (() => {
  const D = ContextData;
  const earliest = D.annual[0].year;
  const latest = D.annual[D.annual.length - 1].year;
  const percentKeys = ['growth', 'unemployment', 'inflation'];
  const defaults = {
    population: ['population', 'growth'],
    economy: ['growth', 'unemployment', 'inflation'],
  };
  let state;
  function yearOptions(selected) {
    return D.annual.map(row => {
      return `<option value="${row.year}"${row.year === selected ? ' selected' : ''}>${row.year}</option>`;
    }).join('');
  }
  function section(mode) {
    const title = mode === 'population' ? 'People and growth, over time' : 'A longer view of the economy';
    return `<section class="panel history-panel" data-history-mode="${mode}">
      <div class="panel-heading">
        <div>
          <h2>${title}</h2>
          <p>World Bank annual observations · ${earliest}–${latest}</p>
        </div>
        <span class="panel-badge">11 years</span>
      </div>
      <p class="history-explainer">
        Compare population estimates and economic rates on a shared timeline.
        Population has its own scale in millions; the rate series share a percentage scale.
        Use the legend to choose series, or open the exact-value table below.
      </p>
      <div class="history-toolbar">
        <label class="series-range">From
          <select id="history-from">${yearOptions(earliest)}</select>
        </label>
        <label class="series-range">To
          <select id="history-to">${yearOptions(latest)}</select>
        </label>
        <button class="quiet-button" id="history-reset">Reset chart</button>
        <button class="quiet-button" id="history-export">Export annual CSV ↓</button>
      </div>
      <fieldset class="history-toggles">
        <legend>Visible series · activate to show or hide</legend>
        ${Object.entries(D.indicators).map(([key, item]) => {
          const checked = defaults[mode].includes(key) ? ' checked' : '';
          return `<label>
            <input type="checkbox" data-history-series="${key}"${checked}>
            <span class="series-color" style="background:${item.color}"></span>${item.label}
          </label>`;
        }).join('')}
      </fieldset>
      <div id="history-results" aria-live="polite"></div>
      <div class="insight">
        <span>DIFFERENT DEFINITIONS ARE NOT CONTRADICTIONS</span>
        <p>These are World Bank annual series. Population estimates differ from a census count.
        ILO-modelled annual unemployment differs from BPS’s August survey.
        Annual-average inflation differs from December year-on-year inflation.</p>
      </div>
      <div class="panel-source">${D.sourceControl('annualPopulation')}</div>
      <div class="panel-source">${D.sourceControl('annualGrowth')}</div>
      <div class="panel-source">${D.sourceControl('annualUnemployment')}</div>
      <div class="panel-source">${D.sourceControl('annualInflation')}</div>
    </section>`;
  }
  function selectedRows() {
    return D.annual.filter(row => row.year >= state.from && row.year <= state.to);
  }
  function yearPosition(row, rows) {
    const span = rows[rows.length - 1].year - rows[0].year;
    if (span === 0) return 440;
    return 70 + (row.year - rows[0].year) / span * 730;
  }
  function scale(values, population) {
    if (population) {
      const low = Math.floor(Math.min(...values) / 5) * 5 - 5;
      const high = Math.ceil(Math.max(...values) / 5) * 5 + 5;
      return {low, high};
    }
    return {
      low: Math.min(-3, Math.floor(Math.min(...values)) - 1),
      high: Math.max(7, Math.ceil(Math.max(...values)) + 1),
    };
  }
  function plot(rows, keys, top, height, population) {
    const values = rows.flatMap(row => keys.map(key => population ? row[key] / 1000000 : row[key]));
    const bounds = scale(values, population);
    const y = value => top + height - (value - bounds.low) / (bounds.high - bounds.low) * height;
    let body = '';
    for (let tick = 0; tick <= 4; tick++) {
      const value = bounds.low + (bounds.high - bounds.low) * tick / 4;
      const position = y(value);
      body += `<path d="M70 ${position}H800" stroke="#e3e8dd"/>
        <text x="58" y="${position + 4}" text-anchor="end">${value.toFixed(1)}</text>`;
    }
    const axisLabel = population ? 'Population · million people' : 'Annual rates · %';
    body += `<text class="series-axis-label" x="70" y="${top - 15}">${axisLabel}</text>`;
    if (!population) {
      body += `<path d="M70 ${y(0)}H800" stroke="#a1b3a8" stroke-dasharray="4 4"/>`;
    }
    keys.forEach(key => {
      const indicator = D.indicators[key];
      const points = rows.map(row => {
        const value = population ? row[key] / 1000000 : row[key];
        return `${yearPosition(row, rows)},${y(value)}`;
      }).join(' ');
      body += `<polyline data-series-line="${key}" points="${points}" fill="none"
        stroke="${indicator.color}" stroke-width="3" stroke-linejoin="round"/>`;
      rows.forEach(row => {
        const value = population ? row[key] / 1000000 : row[key];
        const raw = key === 'population' ? D.number(row[key]) : D.number(row[key], 3);
        const label = `${row.year}: ${indicator.label}, ${raw} ${indicator.unit}`;
        body += `<circle cx="${yearPosition(row, rows)}" cy="${y(value)}" r="4"
          fill="${indicator.color}" stroke="white" stroke-width="1.5" tabindex="0"
          role="img" aria-label="${label}"><title>${label}</title></circle>`;
      });
    });
    rows.forEach(row => {
      body += `<text x="${yearPosition(row, rows)}" y="${top + height + 24}" text-anchor="middle">${row.year}</text>`;
    });
    return body;
  }
  function chart(rows) {
    const hasPopulation = state.active.has('population');
    const rates = percentKeys.filter(key => state.active.has(key));
    if (!hasPopulation && rates.length === 0) {
      return `<p class="history-status">No series selected. Select at least one legend checkbox to draw the chart.
        The exact values remain available below.</p>`;
    }
    const panels = Number(hasPopulation) + Number(rates.length > 0);
    const height = panels === 2 ? 480 : 285;
    let drawing = '';
    if (hasPopulation) drawing += plot(rows, ['population'], 35, 160, true);
    if (rates.length) drawing += plot(rows, rates, hasPopulation ? 280 : 40, 160, false);
    const names = [...state.active].map(key => D.indicators[key].label).join(', ');
    return `<div class="history-chart-scroll">
      <svg class="history-svg" viewBox="0 0 850 ${height}" role="img"
        aria-label="${names}, ${state.from} to ${state.to}; separately labelled population and percentage axes">
        <title>${names}. ${state.from}–${state.to}. Population in millions on its own axis; rates in percent.</title>
        ${drawing}
      </svg>
    </div>`;
  }
  function valuesTable(rows) {
    const headings = ['Year', 'Population · people', 'GDP growth · %', 'ILO unemployment · %', 'Average inflation · %'];
    return `<details class="history-values">
      <summary>Exact annual observations · ${rows.length} years · expand table</summary>
      <div class="table-scroll">
        <table class="history-table">
          <caption class="sr-only">World Bank annual series. Sources and definitions appear below the chart.</caption>
          <thead><tr>${headings.map(text => `<th scope="col">${text}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(row => {
            return `<tr>
              <th scope="row">${row.year}</th>
              <td>${D.number(row.population)}</td>
              <td>${D.number(row.growth, 3)}</td>
              <td>${D.number(row.unemployment, 3)}</td>
              <td>${D.number(row.inflation, 3)}</td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <p class="small">Population is shown as reported; percentage values are rounded to three decimals.
        The CSV preserves the stored precision.</p>
    </details>`;
  }
  function update() {
    const rows = selectedRows();
    document.querySelector('#history-results').innerHTML = `
      <p class="history-status">${rows.length} annual observations per series · ${state.from}–${state.to}.
        Population axes are not zero-based; percentage panels show the zero reference.</p>
      ${chart(rows)}
      ${valuesTable(rows)}`;
  }
  function exportCSV() {
    const headers = ['Year'];
    Object.values(D.indicators).forEach(item => headers.push(`${item.label} (${item.unit}); ${item.code}`));
    const rows = selectedRows().map(row => {
      return [row.year, row.population, row.growth, row.unemployment, row.inflation];
    });
    const quote = value => `"${String(value).replaceAll('"', '""')}"`;
    const csv = [headers, ...rows].map(row => row.map(quote).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nusa-annual-${state.from}-${state.to}.csv`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function reset(mode) {
    state = {from: earliest, to: latest, active: new Set(defaults[mode])};
    document.querySelector('#history-from').value = String(earliest);
    document.querySelector('#history-to').value = String(latest);
    document.querySelectorAll('[data-history-series]').forEach(input => {
      input.checked = state.active.has(input.dataset.historySeries);
    });
    update();
  }
  function mount(mode) {
    reset(mode);
    document.querySelector('#history-from').addEventListener('change', event => {
      state.from = Number(event.target.value);
      if (state.from > state.to) {
        state.to = state.from;
        document.querySelector('#history-to').value = String(state.to);
      }
      update();
    });
    document.querySelector('#history-to').addEventListener('change', event => {
      state.to = Number(event.target.value);
      if (state.to < state.from) {
        state.from = state.to;
        document.querySelector('#history-from').value = String(state.from);
      }
      update();
    });
    document.querySelectorAll('[data-history-series]').forEach(input => {
      input.addEventListener('change', () => {
        if (input.checked) state.active.add(input.dataset.historySeries);
        else state.active.delete(input.dataset.historySeries);
        update();
      });
    });
    document.querySelector('#history-reset').addEventListener('click', () => reset(mode));
    document.querySelector('#history-export').addEventListener('click', exportCSV);
  }
  return {section, mount};
})();
