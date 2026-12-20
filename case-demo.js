'use strict';
(()=>{
 const $=s=>document.querySelector(s), el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 const money=v=>new Intl.NumberFormat('en-AE',{style:'currency',currency:'AED',maximumFractionDigits:0}).format(v);
 const originalAR=[
  {payment:'P-0201',reference:'INV-1012',channel:'Card',month:'2026-11',amount:1200,invoice:1200},
  {payment:'P-0202',reference:'INV-1013',channel:'Bank transfer',month:'2026-11',amount:450,invoice:450},
  {payment:'P-0203',reference:'INV-1014 + INV-1015',channel:'Card',month:'2026-11',amount:3500,invoice:3500},
  {payment:'P-0204',reference:'INV-1016',channel:'Card',month:'2026-11',amount:980,invoice:1000},
  {payment:'P-0205',reference:'Unresolved',channel:'Bank transfer',month:'2026-12',amount:1600,invoice:0},
  {payment:'P-0206',reference:'INV-1034',channel:'Card',month:'2026-12',amount:700,invoice:700},
  {payment:'P-0206',reference:'INV-1034',channel:'Card',month:'2026-12',amount:700,invoice:700},
  {payment:'P-0207',reference:'CN-008',channel:'Bank transfer',month:'2026-12',amount:-150,invoice:-150}];
 const originalSRNI=[
  {booking:'BK-25001',supplier:'Supplier A',month:'2026-11',outstanding:8400,writeoff:0,credit:2000,status:'Requested'},
  {booking:'BK-25002',supplier:'Supplier A',month:'2026-11',outstanding:6200,writeoff:400,credit:1000,status:'Received'},
  {booking:'BK-25003',supplier:'Supplier B',month:'2026-11',outstanding:10800,writeoff:0,credit:3200,status:'Pending request'},
  {booking:'BK-25004',supplier:'Supplier B',month:'2026-12',outstanding:3100,writeoff:100,credit:300,status:'Received'},
  {booking:'BK-25005',supplier:'Supplier C',month:'2026-12',outstanding:5600,writeoff:0,credit:1800,status:'Pending request'},
  {booking:'BK-25006',supplier:'Supplier C',month:'2026-12',outstanding:4800,writeoff:200,credit:900,status:'Requested'}];
 let mode='ar', ar, srni, matched=false;
 const copy=a=>a.map(x=>({...x}));
 function reset(){ar=copy(originalAR);srni=copy(originalSRNI);matched=false}
 function options(select,values){select.replaceChildren();for(const v of ['All',...values]){const opt=el('option',v);opt.value=v;select.append(opt)}}
 function change(m){mode=m;history.replaceState(null,'','#'+(m==='ar'?'ar-closing':'srni-reconciliation'));$('#ar-tab').setAttribute('aria-pressed',String(m==='ar'));$('#srni-tab').setAttribute('aria-pressed',String(m==='srni'));$('#demo-title').textContent=m==='ar'?'AR closing & gateway matching':'SRNI supplier review';$('#demo-desc').textContent=m==='ar'?'Run a staged payment-matching routine. Duplicate references, partial differences and missing invoice references are retained for review.':'Review outstanding supplier accrual balances, credit-note requests, cashless adjustments and approved write-offs.';$('#filter-label').firstChild.textContent=m==='ar'?'Channel ':'Supplier ';options($('#demo-filter'),m==='ar'?['Card','Bank transfer']:['Supplier A','Supplier B','Supplier C']);options($('#demo-month'),['2026-11','2026-12']);$('#demo-action').textContent=m==='ar'?'Run matching':'Request pending credits';$('#demo-feedback').textContent='';render()}
 const rows=()=> (mode==='ar'?ar:srni).filter(r=>($('#demo-filter').value==='All'||r[mode==='ar'?'channel':'supplier']===$('#demo-filter').value)&&($('#demo-month').value==='All'||r.month===$('#demo-month').value));
 const sum=(rs,key)=>rs.reduce((a,r)=>a+(typeof key==='function'?key(r):r[key]),0);
 function runAR(){const seen=new Set();ar.forEach(r=>{r.status=seen.has(r.payment)?'Duplicate':r.reference==='Unresolved'?'Unmatched':r.amount===r.invoice?'Matched':'Difference';seen.add(r.payment)});matched=true}
 const remaining=r=>r.outstanding-r.writeoff-(r.status==='Received'?r.credit:0);
 function render(){const rs=rows(),k=$('#demo-kpis'),table=$('#demo-table');k.replaceChildren();table.replaceChildren();const metrics=mode==='ar'?[
 ['Records',rs.length],['Net payments',money(sum(rs,'amount'))],['Matched',matched?rs.filter(r=>r.status==='Matched').length:'—'],['Exceptions',matched?rs.filter(r=>r.status!=='Matched').length:'—']]:[
 ['Outstanding',money(sum(rs,'outstanding'))],['Approved write-offs',money(sum(rs,'writeoff'))],['Credits received',money(sum(rs,r=>r.status==='Received'?r.credit:0))],['Remaining balance',money(sum(rs,remaining))],['Credits requested',money(sum(rs,r=>r.status==='Requested'?r.credit:0))],['Pending requests',money(sum(rs,r=>r.status==='Pending request'?r.credit:0))]];
 for(const [label,value] of metrics){const block=el('div');block.append(el('small',label),el('strong',String(value)));k.append(block)}
 const thead=el('thead'),hr=el('tr'),theadLabels=mode==='ar'?['Payment ID','Invoice reference','Channel','Payment','Invoice value','Status']:['Booking ID','Supplier','Outstanding','Write-off','Credit note','Remaining','Request status'];theadLabels.forEach(h=>hr.append(el('th',h)));thead.append(hr);table.append(thead);
 const tbody=el('tbody');rs.forEach(r=>{const tr=el('tr'),values=mode==='ar'?[r.payment,r.reference,r.channel,money(r.amount),money(r.invoice),matched?r.status:'Ready']: [r.booking,r.supplier,money(r.outstanding),money(r.writeoff),money(r.credit),money(remaining(r))];for(const v of values){const cell=el('td',v);if(['Matched','Received'].includes(v))cell.className='good';tr.append(cell)}if(mode==='srni'){const td=el('td'),control=el('select');control.setAttribute('aria-label','Credit note status for '+r.booking);for(const state of ['Pending request','Requested','Received']){const op=el('option',state);op.value=state;control.append(op)}control.value=r.status;control.onchange=()=>{r.status=control.value;render();$('#demo-feedback').textContent='Updated '+r.booking+' in synthetic sample.'};td.append(control);tr.append(td)}tbody.append(tr)});table.append(tbody);
 $('#demo-note').textContent=mode==='ar'?'Sample values illustrate the workflow, not reported production metrics. Duplicate payments remain visible and are not treated as matched.':'Remaining = outstanding less approved write-offs and received credits. Requested credits and pending requests are separately reported, not deducted before receipt.';}
 $('#ar-tab').onclick=()=>change('ar');$('#srni-tab').onclick=()=>change('srni');$('#demo-filter').onchange=render;$('#demo-month').onchange=render;
 $('#demo-reset').onclick=()=>{reset();render();$('#demo-feedback').textContent='Synthetic records restored.'};
 $('#demo-action').onclick=()=>{if(mode==='ar'){runAR();render();$('#demo-feedback').textContent='Matching complete. Review duplicates, payment differences and unresolved records.'}else{let n=0;rows().forEach(r=>{if(r.status==='Pending request'){r.status='Requested';n++}});render();$('#demo-feedback').textContent=n+' pending sample request(s) moved to requested. No external messages sent.'}};
 $('#demo-export').onclick=()=>{const rs=rows(),keys=Object.keys(mode==='ar'?originalAR[0]:originalSRNI[0]);if(mode==='ar')keys.push('status');else keys.push('remaining');const csv=[keys.join(','),...rs.map(r=>keys.map(k=>JSON.stringify(k==='remaining'?remaining(r):r[k]??'Ready')).join(','))].join('\n');const a=el('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=mode+'-synthetic-reconciliation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 reset();change(location.hash==='#srni-reconciliation'?'srni':'ar');
})();
