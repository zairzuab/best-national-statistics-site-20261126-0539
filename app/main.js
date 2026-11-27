/* Routing, source inspection, table interaction and offline CSV export. */
(() => {
  const labels={overview:'Overview',population:'Population',economy:'Economy',provinces:'Provinces',compare:'Compare provinces',world:'Indonesia in the world',health:'Health & education',sources:'Sources & methodology'};
  let sortKey='population', direction=-1;
  const dialog=document.querySelector('#source-dialog');
  function rows() {
    const query=(document.querySelector('#province-search')?.value||'').trim().toLowerCase();
    const region=document.querySelector('#region-filter')?.value||'';
    const indexes={name:0,region:1,population:2,area:3};
    return NUSA.provinces.filter(p=>p[0].toLowerCase().includes(query)&&(!region||p[1]===region)).sort((a,b)=>{
      const av=sortKey==='density'?a[2]/a[3]:a[indexes[sortKey]];
      const bv=sortKey==='density'?b[2]/b[3]:b[indexes[sortKey]];
      return direction*(typeof av==='string'?av.localeCompare(bv):av-bv);
    });
  }
  function updateTable() {
    const filtered=rows();
    document.querySelector('#province-rows').innerHTML=filtered.length?filtered.map(p=>`<tr><td>${p[0]}</td><td>${p[1]}</td><td><div class="pop-cell"><span class="mini-bar" style="width:${p[2]/48274162*75}px"></span>${Views.format(p[2])}</div></td><td>${p[3].toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>${(p[2]/p[3]).toLocaleString('en-US',{maximumFractionDigits:1})}</td></tr>`).join(''):'<tr><td colspan="5">No provinces match. Try another name or reset the filters.</td></tr>';
    document.querySelector('#table-count').textContent=`${filtered.length} of ${NUSA.provinces.length} provinces`;
    document.querySelectorAll('[data-sort]').forEach(b=>{
      const active=b.dataset.sort===sortKey;
      b.closest('th').setAttribute('aria-sort',active?(direction===1?'ascending':'descending'):'none');
      b.querySelector('.sort-arrow').textContent=active?(direction===1?'↑':'↓'):'↕';
    });
  }
  function render() {
    const page=location.hash.slice(1)||'overview';
    const key=Object.hasOwn(labels,page)?page:'overview';
    const view = key === 'compare' ? ProvinceCompare.page : key === 'world' ? WorldComparison.page : Views[key];
    document.querySelector('#content').innerHTML = view();
    if (key === 'compare') ProvinceCompare.mount();
    if (key === 'world') WorldComparison.mount();
    if (key === 'population' || key === 'economy') {
      document.querySelector('#content').insertAdjacentHTML('beforeend', HistoryExplorer.section(key));
      HistoryExplorer.mount(key);
    }
    document.querySelector('#breadcrumb').textContent=labels[key];
    document.title=`${labels[key]} · Nusa — Indonesia in numbers`;
    document.querySelectorAll('[data-page]').forEach(a=>{
      a.classList.toggle('active',a.dataset.page===key);
      if(a.dataset.page===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    if(key==='provinces') {
      updateTable();
      document.querySelector('#province-search').addEventListener('input',updateTable);
      document.querySelector('#region-filter').addEventListener('change',updateTable);
    }
    window.scrollTo(0,0);
  }
  function showSource(id) {
    const s=NUSA.sources[id];
    document.querySelector('#source-title').textContent=s.name;
    document.querySelector('#source-date').textContent='Observation period: '+s.date;
    document.querySelector('#source-note').textContent=s.note;
    document.querySelector('#source-url').value=s.url;
    dialog.showModal();
  }
  function download(kind) {
    let data;
    if(kind==='provinces')data=[['Province','Island group','Population (September 2020, BPS census)','Area km2 (2021, BPS)','Density people/km2 (calculated)'],...rows().map(p=>[...p,(p[2]/p[3]).toFixed(2)])];
    else data=[['Indicator','Value','Unit','Observation date','Source'],['GDP',22139,'IDR trillion',2024,NUSA.sources.gdp.url],['GDP per capita',4960.3,'USD',2024,NUSA.sources.gdp.url],['Unemployment',4.91,'%', 'August 2024',NUSA.sources.jobs.url],['CPI inflation y/y',1.57,'%', 'December 2024',NUSA.sources.prices.url],['National poverty',8.57,'%', 'September 2024',NUSA.sources.poverty.url],['Exports goods and services',311.510024778671,'USD billion',2024,NUSA.sources.trade.url],['Imports goods and services',286.245903350957,'USD billion',2024,'https://data.worldbank.org/indicator/NE.IMP.GNFS.CD?locations=ID'],...NUSA.growth.map((v,i)=>['Real GDP growth',v,'%',2020+i,NUSA.sources.growth.url]),...NUSA.sectors.map(([n,v])=>[n,v,'% of GDP',2024,NUSA.sources.sector.url])];
    const csv=data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=`nusa-${kind}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  document.addEventListener('click',e=>{
    const source=e.target.closest('[data-source]');
    if(source)showSource(source.dataset.source);
    const sort=e.target.closest('[data-sort]');
    if(sort){if(sortKey===sort.dataset.sort)direction*=-1;else{sortKey=sort.dataset.sort;direction=sortKey==='name'||sortKey==='region'?1:-1;}updateTable();}
    if(e.target.closest('#reset-table')){document.querySelector('#province-search').value='';document.querySelector('#region-filter').value='';sortKey='population';direction=-1;updateTable();}
    const button=e.target.closest('[data-download]');if(button)download(button.dataset.download);
    if(e.target.closest('.dialog-close,.source-done'))dialog.close();
  });
  document.querySelector('#source-url').addEventListener('click',e=>e.target.select());
  window.addEventListener('hashchange',render);
  render();
})();
