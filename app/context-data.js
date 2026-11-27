/* Verified observations for regional comparisons and long-run charts.
 * This is a curated local dataset, never a runtime API client.
 * World Bank responses were verified through indexed public API results.
 * Monetary observations use current US dollars, not PPP dollars.
 */
window.ContextData = (() => {
  const indicators = {
    population: {
      code: 'SP.POP.TOTL',
      label: 'Population',
      unit: 'people',
      color: '#214d57',
      description: 'World Bank annual population estimates, not the BPS census count.',
      sourceKey: 'annualPopulation',
    },
    growth: {
      code: 'NY.GDP.MKTP.KD.ZG',
      label: 'Real GDP growth',
      unit: '%',
      color: '#be5935',
      description: 'Annual percentage growth of GDP at market prices, based on constant local currency.',
      sourceKey: 'annualGrowth',
    },
    unemployment: {
      code: 'SL.UEM.TOTL.ZS',
      label: 'Unemployment · ILO modelled',
      unit: '% of labour force',
      color: '#367a66',
      description: 'Annual modelled ILO estimate. Not the BPS August open unemployment observation.',
      sourceKey: 'annualUnemployment',
    },
    inflation: {
      code: 'FP.CPI.TOTL.ZG',
      label: 'Inflation · annual average',
      unit: '%',
      color: '#7f63a4',
      description: 'Annual-average consumer price inflation. Not December-to-December inflation.',
      sourceKey: 'annualInflation',
    },
  };
  const annual = [
    {
      year: 2015,
      population: 261799249,
      growth: 4.87632230022123,
      unemployment: 4.514,
      inflation: 6.36312061196646,
    },
    {
      year: 2016,
      population: 264627418,
      growth: 5.03306918280177,
      unemployment: 4.301,
      inflation: 3.52580452815451,
    },
    {
      year: 2017,
      population: 267346658,
      growth: 5.06978590134916,
      unemployment: 3.783,
      inflation: 3.80879857691948,
    },
    {
      year: 2018,
      population: 269951846,
      growth: 5.17429153955024,
      unemployment: 4.387,
      inflation: 3.19834755924996,
    },
    {
      year: 2019,
      population: 272489381,
      growth: 5.01928768046282,
      unemployment: 3.590,
      inflation: 3.0305846094166,
    },
    {
      year: 2020,
      population: 274814866,
      growth: -2.06551182934165,
      unemployment: 4.255,
      inflation: 1.91983527270792,
    },
    {
      year: 2021,
      population: 276758053,
      growth: 3.70288562827751,
      unemployment: 3.827,
      inflation: 1.56007882983334,
    },
    {
      year: 2022,
      population: 278830529,
      growth: 5.30719722664799,
      unemployment: 3.462,
      inflation: 4.20946463714784,
    },
    {
      year: 2023,
      population: 281190067,
      growth: 5.04883117855516,
      unemployment: 3.308,
      inflation: 3.66938654859761,
    },
    {
      year: 2024,
      population: 283487931,
      growth: 5.03257477088519,
      unemployment: 3.301,
      inflation: 2.18151273615188,
    },
    {
      year: 2025,
      population: 285721236,
      growth: 5.10808904438025,
      unemployment: 3.237,
      inflation: 1.91333443295079,
    },
  ];
  const neighbours = [
    {
      iso: 'IDN',
      name: 'Indonesia',
      year: 2025,
      population: 285721236,
      gdp: 1445642584164,
      perCapita: 5059.6,
    },
    {
      iso: 'MYS',
      name: 'Malaysia',
      year: 2025,
      population: 35977838,
      gdp: 472193128645,
      perCapita: 13124.6,
    },
    {
      iso: 'SGP',
      name: 'Singapore',
      year: 2025,
      population: 6111175,
      gdp: 603869516999,
      perCapita: 98814.0,
    },
    {
      iso: 'THA',
      name: 'Thailand',
      year: 2025,
      population: 71619863,
      gdp: 577009981112,
      perCapita: 8056.6,
    },
    {
      iso: 'VNM',
      name: 'Viet Nam',
      year: 2025,
      population: 101598527,
      gdp: 514697215165,
      perCapita: 5066.0,
    },
    {
      iso: 'PHL',
      name: 'Philippines',
      year: 2025,
      population: 116786962,
      gdp: 487086123720,
      perCapita: 4170.7,
    },
    {
      iso: 'KHM',
      name: 'Cambodia',
      year: 2025,
      population: 17847982,
      gdp: 51267065843,
      perCapita: 2872.4,
    },
  ];
  const regionSources = {
    population: 'regionalPopulation',
    gdp: 'regionalGDP',
    perCapita: 'regionalPerCapita',
  };
  const additions = {
    annualPopulation: {
      name: 'World Bank · SP.POP.TOTL · annual series',
      date: '2015–2025',
      url: 'https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&date=2015:2025',
      note: 'Annual estimates. The 2020 estimate of 274,814,866 differs from the BPS September census count of 270,203,917 because the source, estimation method and reference date differ. Do not splice the census into this series.',
    },
    annualGrowth: {
      name: 'World Bank · NY.GDP.MKTP.KD.ZG · annual series',
      date: '2015–2025',
      url: 'https://api.worldbank.org/v2/country/IDN/indicator/NY.GDP.MKTP.KD.ZG?format=json',
      note: 'Real GDP growth, annual %. A negative value is an annual contraction. The 2025 observation is 5.10808904438025%. Older 2024 headlines remain dated reference observations, not current-year estimates.',
    },
    annualUnemployment: {
      name: 'World Bank / ILO · SL.UEM.TOTL.ZS',
      date: '2015–2025',
      url: 'https://api.worldbank.org/v2/country/IDN/indicator/SL.UEM.TOTL.ZS?format=json',
      note: 'Modelled ILO annual unemployment as a share of the labour force. The 2024 value is 3.301%. This is a distinct series from the BPS August 2024 open unemployment rate of 4.91%; the two should not be joined or treated as revisions of one another.',
    },
    annualInflation: {
      name: 'World Bank · FP.CPI.TOTL.ZG',
      date: '2015–2025',
      url: 'https://api.worldbank.org/v2/country/IDN/indicator/FP.CPI.TOTL.ZG?format=json',
      note: 'Consumer price inflation, annual-average %. The 2024 annual-average observation is 2.18151273615188%, distinct from the BPS December year-on-year rate of 1.57%.',
    },
    regionalPopulation: {
      name: 'World Bank · SP.POP.TOTL · ASEAN comparison',
      date: '2025 · latest verified annual observations',
      url: 'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?date=2025&format=json&per_page=1000',
      note: 'Indonesia, Malaysia, Singapore, Thailand, Viet Nam, Philippines and Cambodia. Latest annual observations verified in indexed World Bank responses; this is a seven-country selection, not all ASEAN members. Population estimates are not census counts.',
    },
    regionalGDP: {
      name: 'World Bank · NY.GDP.MKTP.CD · ASEAN comparison',
      date: '2025 · latest verified annual observations',
      url: 'https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?date=2025&format=json&per_page=1000',
      note: 'GDP at current market prices in US dollars. Local observations retain the nearest-dollar precision available in the indexed response; displays use billions rounded to two decimals. Exchange rates influence comparisons. Not purchasing-power parity GDP.',
    },
    regionalPerCapita: {
      name: 'World Bank · NY.GDP.PCAP.CD · ASEAN comparison',
      date: '2025 · latest verified annual observations',
      url: 'https://api.worldbank.org/v2/country/all/indicator/NY.GDP.PCAP.CD?date=2025&format=json&per_page=1000',
      note: 'GDP per capita in current US dollars, stored and displayed to one decimal place. This is output per person, not wages, disposable income or an inequality measure. It uses the World Bank series, which differs from the dated BPS headline elsewhere in this atlas.',
    },
  };
  Object.assign(NUSA.sources, additions);
  function observation(year) {
    return annual.find(row => row.year === Number(year));
  }
  function sourceControl(key) {
    const item = NUSA.sources[key];
    return `<button class="source" data-source="${key}">${item.name} ↗</button>
      <span class="source-date">${item.date}</span>`;
  }
  function number(value, digits = 0) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }
  return {
    indicators,
    annual,
    neighbours,
    regionSources,
    observation,
    sourceControl,
    number,
  };
})();
