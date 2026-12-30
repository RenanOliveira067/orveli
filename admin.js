const root=()=>document.querySelector("#admin-work");
let data,section="visao",draft;
const sections={visao:"Visão geral",produtos:"Produtos e estoque",categorias:"Categorias",pedidos:"Pedidos",cupons:"Cupons",campanhas:"Campanhas"};
const selected=(a,b)=>a===b?"selected":"";
const fieldA=(label,name,val,type="text",extra="")=>`<label class="field">${esc(label)}<input type="${type}" name="${esc(name)}" value="${esc(val??"")}" ${extra}></label>`;
const textarea=(label,name,val)=>`<label class="field">${esc(label)}<textarea name="${esc(name)}" rows="2" required>${esc(val)}</textarea></label>`;
const saveBtn='<button class="cta" type="submit">Salvar alterações</button>';
const notice=(msg="")=>{const el=$("#admin-message");if(el)el.textContent=msg};
async function reloadAdmin(){
 const incoming=await localShop("admin");data=incoming;
 if(view!=="admin")return;
 main.innerHTML=`<section class="block admin-shell"><div class="crumb"><a href="#inicio">Loja</a> / Administração</div><div class="panel-intro"><h1>Painel Orvéli</h1><button class="underline" data-act="restore">Restaurar demonstração</button></div><p>Dados fictícios · Alterações apenas neste navegador</p><nav class="admin-toolbar">${Object.entries(sections).map(([k,v])=>`<button type="button" data-tab="${k}" ${section===k?'aria-current="page"':""}>${v}</button>`).join("")}</nav><p id="admin-message" role="status"></p><div id="admin-work"></div></section>`;
 showTab(section);
}
let period=7;
function metrics(){
 const today=new Date();today.setHours(0,0,0,0);
 const start=new Date(today);start.setDate(start.getDate()-period+1);
 const all=data.orders.filter(o=>new Date(o.date)>=start);
 const list=all.filter(o=>o.status!=="Cancelado");
 const net=o=>o.subtotal-o.discount,amount=list.reduce((n,o)=>n+net(o),0);
 const sales=new Map();
 for(const o of list)for(const l of o.lines)sales.set(l.id,(sales.get(l.id)||0)+l.qty);
 const units=[...sales.values()].reduce((a,b)=>a+b,0);
 const byDay=Array.from({length:period},(_,i)=>{
  const date=new Date(start);date.setDate(start.getDate()+i);
  const value=list.filter(o=>new Date(o.date).toDateString()===date.toDateString()).reduce((sum,o)=>sum+net(o),0);
  return {label:date.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}),value};
 });
 const peak=Math.max(1,...byDay.map(d=>d.value));
 const top=[...sales.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
 const cards=[["Vendas em peças",money(amount)],["Pedidos",list.length],["Peças vendidas",units],["Ticket médio",money(list.length?Math.round(amount/list.length):0)]];
 return `<div class="report-head"><h2>Resumo de vendas</h2><div class="periods">${[7,30].map(n=>`<button data-period="${n}" aria-pressed="${n===period}">${n} dias</button>`).join("")}</div></div>
 <div class="metrics">${cards.map(([t,v])=>`<div><small>${t}</small><strong>${v}</strong></div>`).join("")}</div>
 <div class="analytics"><section><h3>Vendas por dia</h3><p class="note">Valor após descontos, sem frete e sem cancelamentos.</p>
 <div class="day-chart">${byDay.map(({label,value},i)=>`<button aria-label="${label} · ${money(value)}" data-day="${label} · ${money(value)}" style="--level:${Math.max(1,value/peak*100)}%"><i></i><small>${period===7||i%6===0||i===29?label:""}</small></button>`).join("")}</div>
 <div class="chart-detail" aria-live="polite">Hoje · ${money(byDay.at(-1).value)}</div></section>
 <section><h3>Peças mais vendidas</h3>${top.map(([id,n])=>{const p=data.products.find(x=>x.id===id);return p?`<button class="best-row" data-admin="edit" data-id="${esc(id)}">${imageTag(p.colors[0].images[0])}<span>${esc(p.name)}</span><b>${n} un.</b></button>`:""}).join("")||"<p>Nenhuma peça vendida.</p>"}</section></div>
 <div class="report-head"><h3>Pedidos recentes</h3><button class="underline" data-tab="pedidos">Ver todos</button></div>
 ${data.orders.slice(0,5).map(o=>`<button class="order-row" data-open-order="${esc(o.id)}"><span>${esc(o.id)}</span><span>${new Date(o.date).toLocaleDateString("pt-BR")}</span><span>${esc(o.status)}</span><strong>${money(o.total)}</strong></button>`).join("")}`;
}
document.addEventListener("click",e=>{
 if(view!=="admin")return;
 const btn=e.target.closest("[data-period],[data-open-order]");
 if(btn?.dataset.period){period=+btn.dataset.period;showTab("visao")}
 if(btn?.dataset.openOrder){
  showTab("pedidos");
  const item=$('[data-adminform="status"][data-id="'+CSS.escape(btn.dataset.openOrder)+'"]')?.closest("details");
  if(item){item.open=true;item.scrollIntoView({block:"center"})}
 }
});
for(const event of ["focusin","mouseover","click"])document.addEventListener(event,e=>{
 const day=e.target.closest("[data-day]");
 if(day&&$(".chart-detail"))$(".chart-detail").textContent=day.dataset.day;
});
function listProducts(){
 return `<div class="heading"><h2>Produtos</h2><button class="cta" data-admin="new">Cadastrar peça</button></div><div class="admin-list">${data.products.map(p=>`<div class="admin-line">${imageTag(p.colors[0].images[0],p.name)}<span>${esc(p.name)}<small> · ${p.hidden?"Oculto":money(p.price)} · ${p.colors.reduce((n,c)=>n+Object.values(c.stock).reduce((a,b)=>a+b,0),0)} un.</small></span><button data-admin="edit" data-id="${p.id}">Editar</button></div>`).join("")}</div>`;
}
function cats(){
 return `<h2>Categorias</h2><form data-adminform="categories"><div class="admin-fields">${Object.entries(data.categories).map(([id,name])=>fieldA(id,id,name,"text","required maxlength=50")).join("")}</div>${fieldA("Nova categoria (opcional)","newCategory","")}${saveBtn}</form>`;
}
function couponPanel(){
 return `<h2>Cupons</h2><form data-adminform="coupons"><div id="coupon-rows">${data.coupons.map(couponRow).join("")}</div><button type="button" class="underline" data-admin="new-coupon">Adicionar cupom</button><br>${saveBtn}</form>`;
}
function couponRow(c){
 return `<fieldset class="admin-group coupon-row">${fieldA("Código","code",c.code,"text",'required pattern="(?:[A-Z0-9]|-){3,24}"')}${fieldA("Desconto (%)","rate",c.rate,"number","min=1 max=90 required")}<label><input name="active" type="checkbox" ${c.active?"checked":""}> Ativo</label></fieldset>`;
}
function media(label,name,val){
 return `<div class="field"><label>${esc(label)}<select name="${esc(name)}" class="image-select">${imagePool.map(f=>`<option ${selected(f,val)} value="${esc(f)}">${esc(f)}</option>`).join("")}</select></label></div>`;
}
function bannersPanel(){
 return `<h2>Banners da campanha</h2><form data-adminform="banners">${data.banners.map((b,i)=>`<fieldset class="admin-group" data-banner="${i}"><legend>${esc(b.label)}</legend>${fieldA("Coleção","label",b.label,"text","required maxlength=50")}${fieldA("Título","title",b.title,"text","required")}${textarea("Descrição","subtitle",b.subtitle)}<label class="field">Destino<select name="link">${Object.entries(data.categories).map(([k,v])=>`<option value="${k}" ${selected(k,b.link)}>${esc(v)}</option>`).join("")}</select></label>${media("Foto ampla","image",b.image)}${media("Foto vertical","mobile",b.mobile)}</fieldset>`).join("")}${saveBtn}</form>`;
}
function ordersPanel(){
 return `<h2>Pedidos simulados</h2><p class="note">O cancelamento devolve as peças ao estoque e encerra o pedido.</p>${data.orders.length?`<div class="admin-orders">${data.orders.map(o=>`<details><summary><span>${esc(o.id)} · ${esc(o.status)}</span><strong>${money(o.total)}</strong></summary><p>${new Date(o.date).toLocaleString("pt-BR")} · ${esc(o.pay)}</p>${o.lines.map(x=>`<p>${x.qty} × ${esc(x.name)} · ${esc(x.color)} · ${esc(x.size)} · ${money(x.price*x.qty)}</p>`).join("")}<form data-adminform="status" data-id="${o.id}"><label class="field">Status<select name="status" ${o.status==="Cancelado"?"disabled":""}>${statuses.map(v=>`<option ${selected(v,o.status)}>${v}</option>`).join("")}</select></label><button class="cta" ${o.status==="Cancelado"?"disabled":""}>Atualizar status</button></form></details>`).join("")}</div>`:"<p class='note'>Os pedidos aparecerão aqui depois da primeira compra demonstrativa.</p>"}`;
}
function showTab(k){
 section=k;draft=null;
 $$("[data-tab]").forEach(e=>e.dataset.tab===k?e.setAttribute("aria-current","page"):e.removeAttribute("aria-current"));
 root().innerHTML=({visao:metrics,produtos:listProducts,categorias:cats,pedidos:ordersPanel,cupons:couponPanel,campanhas:bannersPanel})[k]();
}
function variantRow(c,i){
 return `<fieldset class="admin-group variant"><legend>Variação ${i+1}</legend><div class="admin-fields">${fieldA("Cor","color",c.color,"text","required maxlength=40")}${fieldA("Amostra da cor","hex",c.hex,"color")}</div>
 ${media("Foto principal","first",c.images[0])}${media("Segunda vista","second",c.images[1]||c.images[0])}
 <h4>Estoque por tamanho</h4><div class="stock-inputs">${draft.sizes.map(s=>fieldA(s,"stock-"+s,c.stock[s]??0,"number","min=0 max=9999 required")).join("")}</div></fieldset>`;
}
function productForm(p){
 draft=structuredClone(p);
 root().innerHTML=`<button class="underline" data-tab="produtos">Voltar aos produtos</button><h2>${data.products.some(x=>x.id===p.id)?"Editar peça":"Cadastrar peça"}</h2><form data-adminform="product">
 ${fieldA("Nome da peça","name",p.name,"text","required maxlength=150")}
 <div class="admin-fields">${fieldA("Preço atual (R$)","price",(p.price/100).toFixed(2),"number","min=.01 max=999.99 step=.01 required")}${fieldA("Preço anterior para promoção (R$)","was",p.was?(p.was/100).toFixed(2):"","number","min=.01 max=999.99 step=.01")}</div>
 ${textarea("Descrição","desc",p.desc)}${textarea("Composição do tecido","fabric",p.fabric)}${textarea("Conservação","care",p.care)}
 <fieldset><legend>Categorias</legend><div class="options">${Object.entries(data.categories).filter(([k])=>!["todos","novidades","ofertas","ate-50"].includes(k)).map(([k,v])=>`<label><input type="checkbox" name="tags" value="${k}" ${p.tags.includes(k)?"checked":""}>${esc(v)}</label>`).join("")}</div></fieldset>
 <div class="options"><label><input type="checkbox" name="fresh" ${p.fresh?"checked":""}> Novidade</label><label><input type="checkbox" name="hidden" ${p.hidden?"checked":""}> Ocultar da vitrine</label></div>
 ${fieldA("Tamanhos separados por vírgula","sizes",p.sizes.join(", "),"text","required")}<button class="underline" type="button" data-admin="size-list">Atualizar grade de tamanhos</button>
 <div id="variants">${p.colors.map(variantRow).join("")}</div><button type="button" class="underline" data-admin="add-color">Adicionar cor</button><br>${saveBtn}</form>`;
}
function capture(preserveSizes=false){
 const form=$("[data-adminform=product]"),values=new FormData(form),oldSizes=[...draft.sizes];
 for(const k of ["name","desc","fabric","care"])draft[k]=String(values.get(k)).trim();
 draft.price=Math.round(Number(values.get("price"))*100);draft.was=Math.round(Number(values.get("was"))*100);
 draft.tags=values.getAll("tags");draft.fresh=values.has("fresh");draft.hidden=values.has("hidden");
 if(!preserveSizes)draft.sizes=[...new Set(values.get("sizes").split(",").map(s=>s.trim()).filter(Boolean))];
 draft.colors=$$(".variant",form).map(block=>{
 const val=k=>block.querySelector(`[name="${CSS.escape(k)}"]`)?.value;
 return {color:val("color"),hex:val("hex"),images:[val("first"),val("second")],stock:Object.fromEntries(draft.sizes.map(s=>[s,oldSizes.includes(s)?Number(val("stock-"+s)||0):0]))};
 });
}
function slug(v){return norm(v).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)}
function newProduct(){
 const ref=data.products[0];
 return {id:"peca-"+crypto.randomUUID().slice(0,8),name:"",desc:"",fabric:"",care:"",tags:["feminino"],price:0,was:0,rank:100,fresh:true,hidden:false,sizes:["P","M","G"],colors:[{color:"Marfim",hex:"#e4decf",images:[...ref.colors[0].images],stock:{P:0,M:0,G:0}}]};
}
document.addEventListener("click",e=>{
 if(view!=="admin")return;
 const tab=e.target.closest("[data-tab]");if(tab&&root()){notice();return showTab(tab.dataset.tab)}
 const btn=e.target.closest("[data-admin]");if(!btn)return;
 switch(btn.dataset.admin){
 case "edit":showTab("produtos");productForm(data.products.find(p=>p.id===btn.dataset.id));break;
 case "new":productForm(newProduct());break;
 case "new-coupon":$("#coupon-rows").insertAdjacentHTML("beforeend",couponRow({code:"",rate:10,active:true}));break;
 case "add-color":capture();draft.colors.push({color:"",hex:"#d8c8b4",stock:{},images:[...draft.colors[0].images]});productForm(draft);break;
 case "size-list":capture();productForm(draft);break;
 }
});
document.addEventListener("submit",async e=>{
 const f=e.target;if(view!=="admin"||!f.dataset.adminform)return;
 e.preventDefault();const btn=$("button.cta",f);btn.disabled=true;notice("Salvando…");
 try{
 const next=structuredClone(data);const kind=f.dataset.adminform;
 let payload;
 if(kind==="product"){capture();const index=next.products.findIndex(p=>p.id===draft.id);if(index<0)next.products.push(draft);else next.products[index]=draft}
 if(kind==="categories"){
 const vals=new FormData(f);
 for(const key of Object.keys(data.categories))next.categories[key]=String(vals.get(key)).trim();
 const name=String(vals.get("newCategory")).trim();
 if(name){const id=slug(name);if(!id||Object.hasOwn(next.categories,id))throw Error("Escolha um nome de categoria diferente.");next.categories[id]=name}
 }
 if(kind==="coupons")next.coupons=$$(".coupon-row",f).map(row=>({code:$("[name=code]",row).value.trim().toUpperCase(),rate:Number($("[name=rate]",row).value),active:$("[name=active]",row).checked}));
 if(kind==="banners")next.banners=$$("[data-banner]",f).map(row=>Object.fromEntries(["label","title","subtitle","link","image","mobile"].map(k=>[k,row.querySelector(`[name="${k}"]`).value])));
 if(kind==="status"&&f.elements.status.value==="Cancelado"&&!confirm("Cancelar este pedido e repor as peças?")){btn.disabled=false;notice();return}
 if(kind==="status")payload={action:"status",id:f.dataset.id,status:f.elements.status.value,revision:data.revision};
 await localShop("admin",payload||{products:next.products,categories:next.categories,banners:next.banners,coupons:next.coupons,revision:data.revision});
 await refresh();footer();commitCart(cart);await reloadAdmin();notice("Alterações salvas.");announce("Alterações salvas.");
 }catch(err){notice(err.message);if(err.status===409)notice(err.message+" Reabra o painel para carregar a versão atual.");btn.disabled=false}
});
export async function openAdmin(){await reloadAdmin()}

