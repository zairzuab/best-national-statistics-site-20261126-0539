/* Seven-country regional context with explicit units and observation years. */
window.WorldComparison = (() => {
  const D = ContextData;
  const choices = {
    population: {
      label: 'Population',
      unit: 'million people',
      divisor: 1000000,
      digits: 2,
    },
    gdp: {
      label: 'GDP',
      unit: 'US$ billion · current prices',
      divisor: 1000000000,
      digits: 2,
    },
    perCapita: {
      label: 'GDP per capita',
      unit: 'US$ · current prices',
      divisor: 1,
      digits: 1,
    },
  };
  let selected = 'gdp';
  let order = 'descending';
  function sortedCountries() {
    const list = [...D.neighbours];
    if (order === 'alphabetical') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list.sort((a, b) => b[selected] - a[selected]);
  }
  function referenceLine(key) {
    return D.sourceControl(D.regionSources[key]);
  }
  function chart() {
    const definition = choices[selected];
    const countries = sortedCountries();
    const max = Math.max(...countries.map(row => row[selected]));
    const barStart = 120;
    const barWidth = 425;
    const rows = countries.map((row, index) => {
      const y = 18 + index * 46;
      const color = row.iso === 'IDN' ? '#be5935' : '#658b84';
      const shown = D.number(row[selected] / definition.divisor, definition.digits);
      return `<g>
        <text x="8" y="${y + 17}">${row.name}</text>
        <rect x="${barStart}" y="${y}" width="${barWidth}" height="24" rx="3" fill="#f0f2ea"/>
        <rect x="${barStart}" y="${y}" width="${row[selected] / max * barWidth}" height="24" rx="3" fill="${color}">
          <title>${row.name}: ${shown} ${definition.unit}; ${row.year}</title>
        </rect>
        <text x="688" y="${y + 17}" text-anchor="end">${shown}</text>
      </g>`;
    });
    return `<svg class="world-svg" viewBox="0 0 700 352" role="img"
      aria-label="${definition.label}, seven selected ASEAN countries, 2025">
      <title>${definition.label} in ${definition.unit}. All observations: 2025.</title>
      ${rows.join('')}
      <text x="688" y="348" text-anchor="end">Zero-based linear bars · ${definition.unit}</text>
    </svg>`;
  }
  function table() {
    const rows = sortedCountries().map(row => {
      return `<tr class="${row.iso === 'IDN' ? 'home-country' : ''}">
        <td><strong>${row.name}</strong><small>${row.iso}</small></td>
        <td>${D.number(row.population)}</td>
        <td>${D.number(row.gdp / 1000000000, 2)}</td>
        <td>${D.number(row.perCapita, 1)}</td>
        <td>${row.year}</td>
      </tr>`;
    });
    return `<div class="table-scroll">
      <table class="world-table">
        <caption class="sr-only">World Bank population, GDP and GDP per capita, 2025.</caption>
        <thead><tr>
          <th scope="col">Country</th>
          <th scope="col">Population · people</th>
          <th scope="col">GDP · US$ bn</th>
          <th scope="col">GDP / person · US$</th>
          <th scope="col">As of</th>
        </tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>`;
  }
  function page() {
    return `<div class="page-heading">
      <div class="world-intro">
        <div class="eyebrow">INDONESIA IN THE WORLD</div>
        <h1>A regional perspective.</h1>
        <p>Indonesia alongside Malaysia, Singapore, Thailand, Viet Nam, the Philippines and Cambodia.</p>
      </div>
    </div>
    <div class="boundary-note">
      <span aria-hidden="true">ⓘ</span>
      <div><strong>2025 · latest annual observations verified</strong>
        <p>World Bank population, GDP and GDP per capita. All seven countries share the same
        observation year. This is a selected comparison, not an ASEAN-wide ranking.</p>
      </div>
    </div>
    <section class="panel">
      <div class="world-controls">
        <label class="compact-select">Indicator
          <select id="world-metric">${Object.entries(choices).map(([key, item]) => {
            return `<option value="${key}"${key === selected ? ' selected' : ''}>${item.label}</option>`;
          }).join('')}</select>
        </label>
        <label class="compact-select">Ordering
          <select id="world-order">
            <option value="descending"${order === 'descending' ? ' selected' : ''}>Largest first</option>
            <option value="alphabetical"${order === 'alphabetical' ? ' selected' : ''}>Country A–Z</option>
          </select>
        </label>
      </div>
      <div id="world-results" aria-live="polite"></div>
    </section>
    <section class="panel table-panel" style="margin-top:20px">
      <div class="table-summary"><h2>All three measures, together</h2><span>World Bank · 2025</span></div>
      <div id="world-table"></div>
      <div class="panel-source">${referenceLine('population')}</div>
      <div class="panel-source">${referenceLine('gdp')}</div>
      <div class="panel-source">${referenceLine('perCapita')}</div>
    </section>
    <div class="world-notes">
      <section class="panel">
        <div class="eyebrow">READ THE UNITS</div>
        <h2>Economic size is not living standards.</h2>
        <p>Total GDP measures the size of an economy. GDP per capita divides output by population.
        Neither is a measure of the typical household’s income, and neither reveals income distribution.</p>
      </section>
      <section class="panel">
        <div class="eyebrow">READ THE SOURCE</div>
        <h2>Current US dollars, not PPP.</h2>
        <p>Exchange rates affect these comparisons. The World Bank values here are not adjusted for
        differences in local purchasing power. The older BPS per-capita headline on Overview is a
        different dated source; it has not been silently replaced with a World Bank estimate.</p>
      </section>
    </div>`;
  }
  function update() {
    const item = choices[selected];
    document.querySelector('#world-results').innerHTML = `
      <div class="world-chart-heading"><span class="world-key"></span>
        <strong>Indonesia</strong> highlighted · ${item.label} · ${item.unit} · 2025
      </div>
      <div class="world-chart-scroll">${chart()}</div>
      <div class="panel-source">${referenceLine(selected)}</div>`;
    document.querySelector('#world-table').innerHTML = table();
  }
  function mount() {
    update();
    document.querySelector('#world-metric').addEventListener('change', event => {
      selected = event.target.value;
      update();
    });
    document.querySelector('#world-order').addEventListener('change', event => {
      order = event.target.value;
      update();
    });
  }
  return {page, mount};
})();
