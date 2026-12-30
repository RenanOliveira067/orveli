"use strict";
const main=document.querySelector("#main"), panel=document.querySelector("#panel"), pane=document.querySelector("#panel-body");
const find=id=>products.find(p=>p.id===id);
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n/100);
const iconPaths={search:'<circle cx="10.5" cy="10.5" r="6.7"/><path d="m16 16 5 5"/>',bag:'<path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V7a4 4 0 1 1 8 0v2"/>',heart:'<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',leaf:'<path d="M20.8 3C12 3 4.5 6.3 4.5 13.5a6 6 0 0 0 6 6C18 19.5 20.8 10.5 20.8 3Z"/><path d="m3 22 12-13m-5 6-.5-4m4 1 3 .5"/>',hanger:'<path d="M9.7 6a2.3 2.3 0 0 1 4.6 0c0 1.7-2.3 2-2.3 4v1l9.3 6.1c.9.6.6 2-.5 2H3.2c-1.1 0-1.4-1.4-.5-2L12 11"/>',tag:'<path d="m3 12 9-9h8.5v8.5l-9 9L3 12Z"/><circle cx="16.5" cy="7.2" r="1.2"/>',check:'<path d="m4 12 5 5L20 6"/>'};
Object.assign(iconPaths,{
  down:'<path d="m5 9 7 7 7-7"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',plus:'<path d="M4 12h16M12 4v16"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M7 5v14l12-7z"/>',
  tune:'<path d="M3 8h4m4 0h10M3 16h10m4 0h4"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6m-3-3h6"/>',
  remove:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>'
});
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
document.querySelectorAll("[data-i]").forEach(el=>el.innerHTML=icon(el.dataset.i));
function loadData(key){try{const arr=JSON.parse(localStorage.getItem("orveli-demo-v1-"+key));return Array.isArray(arr)?arr:[]}catch{return []}}
function save(key,data){try{localStorage.setItem("orveli-demo-v1-"+key,JSON.stringify(data))}catch{/* Storage may be unavailable in private sessions. */}}
const norm=v=>v.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const esc=v=>String(v).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
function announce(msg){const el=document.querySelector("#toast");el.textContent=msg;el.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("visible"),2000)}
function count(){const n=cart.reduce((v,x)=>v+x.qty,0),el=document.querySelector("#bag-count");el.textContent=n;el.parentElement.setAttribute("aria-label",`Abrir sacola, ${n} ${n===1?"item":"itens"}`)}
