/* Small, accessible SVG renderers. No chart library or external graphics. */
window.Charts = (() => {
  const colors = ['#e68054','#163e45','#63918a','#d8d9ce'];
  function svg(body, label, height=220) {
    return `<svg class="chart" role="img" aria-label="${label}" viewBox="0 0 600 ${height}"><title>${label}</title>${body}</svg>`;
  }
  function line(values, years, unit, min, max) {
    const left=44, right=565, top=26, bottom=180;
    const x=i=>left+i*(right-left)/(values.length-1);
    const y=v=>bottom-(v-min)/(max-min)*(bottom-top);
    let body='';
    for(let i=0;i<=4;i++) {
      const v=min+(max-min)*i/4, py=y(v);
      body+=`<path d="M${left} ${py}H${right}" stroke="#e7e9e2"/><text x="32" y="${py+4}" text-anchor="end">${v.toFixed(1)}</text>`;
    }
    const points=values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
    body+=`<path d="M${left},${bottom} L${points.replaceAll(' ', ' L')} L${right},${bottom}Z" fill="#e68054" opacity=".10"/><polyline points="${points}" fill="none" stroke="#de774b" stroke-width="3" stroke-linejoin="round"/>`;
    values.forEach((v,i)=>{
      body+=`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#de774b" stroke="white" stroke-width="2"><title>${years[i]}: ${v.toFixed(2)} ${unit}</title></circle><text class="chart-value" x="${x(i)}" y="${y(v)-12}" text-anchor="middle">${v.toFixed(2)}</text><text x="${x(i)}" y="209" text-anchor="middle">${years[i]}</text>`;
    });
    return svg(body,`${unit}: ${years.map((yr,i)=>`${yr}: ${values[i].toFixed(2)}`).join(', ')}`);
  }
  function bars(rows, unit, max, height=230) {
    const step=(height-35)/rows.length;
    let body='';
    rows.forEach(([label,v],i)=>{
      const y=10+i*step;
      body+=`<text x="0" y="${y+16}" class="bar-label">${label}</text><rect x="172" y="${y}" width="340" height="25" rx="3" fill="#f0f1eb"/><rect x="172" y="${y}" width="${v/max*340}" height="25" rx="3" fill="${colors[i%4]}"><title>${label}: ${v.toFixed(2)} ${unit}</title></rect><text class="chart-value" x="595" y="${y+17}" text-anchor="end">${v.toFixed(2)}${unit==='%'?'%':''}</text>`;
    });
    return svg(body,rows.map(r=>`${r[0]}: ${r[1].toFixed(2)} ${unit}`).join(', '),height);
  }
  function donut(rows) {
    let offset=0;
    const circles=rows.map(([name,value],i)=>{
      const part=`<circle cx="110" cy="110" r="76" fill="none" stroke="${colors[i]}" stroke-width="27" pathLength="100" stroke-dasharray="${value} ${100-value}" stroke-dashoffset="${-offset}" transform="rotate(-90 110 110)"><title>${name}: ${value.toFixed(2)}%</title></circle>`; offset+=value; return part;
    }).join('');
    return `<div class="donut-wrap"><svg viewBox="0 0 220 220" role="img" aria-label="GDP sector shares, 2024"><title>${rows.map(r=>r[0]+': '+r[1].toFixed(2)+'%').join(', ')}</title>${circles}<text x="110" y="106" text-anchor="middle" class="donut-center">2024</text><text x="110" y="127" text-anchor="middle">% OF GDP</text></svg><div class="legend">${rows.map(([n,v],i)=>`<div><span class="legend-dot" style="background:${colors[i]}"></span><span>${n}</span><b>${v.toFixed(2)}%</b></div>`).join('')}</div></div>`;
  }
  function archipelago() {
    return `<svg class="archipelago" viewBox="0 0 600 205" role="img" aria-label="Original schematic of the Indonesian archipelago, not a boundary map"><title>Indonesian archipelago · schematic, not to scale</title><defs><pattern id="mapdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#315058"/></pattern></defs><rect width="600" height="205" fill="url(#mapdots)"/><g fill="#527a78" stroke="#86aaa1" stroke-width="1.2"><path d="M38 35l17 5 12 18 20 14 7 15 22 18 13 25-5 13-18-12-11-21-19-15-12-21-15-15z"/><path d="M130 145l27-1 27 7 30 4 18 9-4 8-26-4-25-1-26-8-20-5z"/><path d="M180 61l24-10 28 10 17-1 14 24-10 20 3 21-27 13-27-4-9-26-15-16z"/><path d="M293 79l22-6 10-15 24 2 5 7-26 5-8 13 11 15 21 4-3 9-22-2-10-13-6 22-9 10-9-7 8-24z"/><path d="M433 91l18-9 17 9 9 12 23-5 26 17 31 6 7 33-35-8-20-15-22-5-11-15-19-2-10-10z"/><path d="M240 166l13-1 10 6-7 4-14-3z M271 174l16-2 10 5-6 5-18-3z M307 180l25-4 19 6-14 5z M365 174l10 2 9 10-17-5z M385 125l9 6-4 12-7-8z M402 96l9 3-3 12-7-4z"/></g><g fill="#aac3bb" font-size="10" letter-spacing="1"><text x="23" y="153">SUMATRA</text><text x="164" y="191">JAVA</text><text x="175" y="43">KALIMANTAN</text><text x="291" y="48">SULAWESI</text><text x="497" y="174">PAPUA</text></g><circle cx="144" cy="150" r="4" fill="#f2ab78"/><circle cx="144" cy="150" r="9" fill="none" stroke="#f2ab78" opacity=".5"/></svg>`;
  }
  return {line,bars,donut,archipelago};
})();
