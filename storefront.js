"use strict";
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const mast=$("#masthead");
let store=defaultStore(),adminAllowed=false,cart=[],fav=loadData("favorites"),toastTimer;
let slide=0,rotation,paused=reduced.matches,view="inicio",routeKey="",sort="default",filters={},detailIndex=0,quickId="",selectedSize="",chosenColor=0;
const source=file=>"./assets/"+file;
const imageTag=(file,alt="",extra="")=>`<img src="${esc(source(file))}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;
const link=(key,label=store.categories[key])=>`<a href="#colecao/${key}">${esc(label)}</a>`;
const itemColor=(p,code)=>p.colors.find(c=>c.color===code)||p.colors[0];
const canBuy=c=>Object.values(c.stock).some(n=>n>0);
const activeItems=()=>products.filter(p=>!p.hidden);
const actionIcon=(action,label,symbol,more="")=>`<button type="button" class="icon-btn" data-act="${action}" aria-label="${esc(label)}" ${more}>${icon(symbol)}</button>`;
const byPrice=p=>`${p.was>p.price?`<del>${money(p.was)}</del> `:""}${money(p.price)}`;
const tagName=k=>store.categories[k]||"Coleção";
const matches=(p,k)=>k==="todos"||p.tags.includes(k)||k==="novidades"&&p.fresh||k==="ofertas"&&p.was>p.price||k==="ate-50"&&p.price<=5000||k==="tops"&&p.tags.some(t=>["camisas","camisetas","blazers","polos","jaquetas"].includes(t));
const txtPrice=p=>`<span class="card-price">${byPrice(p)}</span>`;
function favorite(p,wide=false){
 const active=fav.includes(p.id);
 return `<button type="button" class="favorite ${wide?"wide-fav":""}" data-act="favorite" data-id="${p.id}" aria-label="${active?"Remover dos":"Adicionar aos"} favoritos, ${esc(p.name)}" aria-pressed="${active}">${icon("heart")}${wide?(active?"Salvo nos favoritos":"Salvar nos favoritos"):""}</button>`;
}
function colorsOf(p,selected,action){
 return `<div class="swatches">${p.colors.map((c,i)=>`<button type="button" title="${esc(c.color)}" aria-label="${esc(c.color)}" style="--tone:${c.hex}" aria-pressed="${i===selected}" data-act="${action}" data-id="${p.id}" data-n="${i}"></button>`).join("")}</div>`;
}
function card(p,idx=0){
 const c=p.colors[idx],url=`#produto/${p.id}/${idx}`;
 const flag=!p.colors.some(canBuy)?"Esgotado":p.was>p.price?"Oferta":p.fresh?"Novo":"";
 return `<article class="card" data-product="${p.id}" data-color="${idx}">
 <div class="card-photo"><a href="${url}" aria-label="Ver ${esc(p.name)}">${imageTag(c.images[0],p.name+" em "+c.color)}${imageTag(c.images[1]||c.images[0],"",'class="alt-photo"')}</a>
 ${flag?`<span class="flag">${flag}</span>`:""}${favorite(p)}
 <button class="quick" data-act="quick" data-id="${p.id}" data-n="${idx}" aria-label="Compra rápida de ${esc(p.name)}">${icon("plus")}<span>Compra rápida</span></button></div>
 <a class="card-title" href="${url}">${esc(p.name)}</a>${txtPrice(p)}
 <div class="card-colors">${colorsOf(p,idx,"card-color")}<small>${esc(c.color)}</small></div></article>`;
}
const grid=list=>`<div class="grid">${list.map(p=>card(p)).join("")}</div>`;
function heading(title,key,sub){
 return `<div class="heading"><div>${sub?`<span class="eyebrow">${sub}</span>`:""}<h2>${title}</h2></div>${key?link(key,"Ver tudo"):""}</div>`;
}
const best=(a,b)=>(b.sold||0)-(a.sold||0)||(a.rank||100)-(b.rank||100);
function hero(){
 const b=store.banners[slide];
 return `<section class="hero" aria-roledescription="carrossel" aria-label="Campanhas da coleção">
 ${store.banners.map((x,i)=>`<picture class="scene ${i===slide?"show":""}" data-slide="${i}" aria-hidden="${i!==slide}">
 <source media="(max-width: 650px)" srcset="${esc(source(x.mobile||x.image))}">
 <img src="${esc(source(x.image))}" ${i===slide?'fetchpriority="high"':'loading="lazy" fetchpriority="low"'} alt="${["Casal em alfaiataria marfim e sarja em tons de areia","Editorial masculino em arquitetura de linhas puras","Editorial de moda feminina em luz natural"][i]||"Campanha Orvéli"}"></picture>`).join("")}
 <div class="hero-copy">${heroWords(b)}</div>
 <div class="hero-control"><div class="bars">${store.banners.map((x,i)=>`<button data-act="slide" data-n="${i}" aria-label="Campanha ${esc(x.label)}" aria-pressed="${i===slide}"><i></i></button>`).join("")}</div>
 ${actionIcon("pause",paused?"Retomar carrossel":"Pausar carrossel",paused?"play":"pause")}</div>
 <div class="arrows">${actionIcon("prev","Campanha anterior","prev")}${actionIcon("next","Próxima campanha","next")}</div></section>`;
}
function heroWords(b){
 let title=esc(b.title);
 if(b.title===campaigns[0].title)title="Elegância em<br><em>cada detalhe.</em>";
 return `<span class="eyebrow">${esc(b.label)}</span><h1>${title}</h1><p>${esc(b.subtitle)}</p><div class="hero-actions"><a class="cta light" href="#colecao/${b.link}">Explorar coleção</a><a class="discover" href="#colecao/novidades">Descobrir novidades</a></div>`;
}
function showSlide(i){
 if(view!=="inicio")return;
 slide=(i+store.banners.length)%store.banners.length;
 $$(".scene").forEach((pic,n)=>{pic.classList.toggle("show",n===slide);pic.setAttribute("aria-hidden",n!==slide)});
 $$(".bars button").forEach((el,n)=>el.setAttribute("aria-pressed",n===slide));
 $(".hero-copy").innerHTML=heroWords(store.banners[slide]);
 if(!reduced.matches)$(".hero-copy").animate([{opacity:.25,translate:"0 9px"},{opacity:1,translate:"0 0"}],{duration:600});
}
function startRotation(){
 clearInterval(rotation);
 if(!paused&&view==="inicio")rotation=setInterval(()=>{
 if(!document.hidden&&!panel.open&&window.scrollY<innerHeight*.55&&!$(".hero").matches(":focus-within")&&!mast.classList.contains("expanded"))showSlide(slide+1);
 },10000);
}
function home(){
 const list=activeItems(),catPics={feminino:"c-women.webp",masculino:"c-men.webp",vestidos:"oliva-1.webp",acessorios:"c-acc.webp"};
 const panelFeature=(key,file,title,subtitle)=>`<section class="editorial ${key}"><div class="editorial-img">${imageTag(file,title)}</div><div class="editorial-copy"><span class="eyebrow">${esc(tagName(key))}</span><h2>${title}</h2><p>${subtitle}</p>${link(key,"Ver coleção")}</div></section>`;
 return `${hero()}<section class="block categories">${heading("Explore por categoria","todos")}<div class="category-track">${Object.entries(catPics).map(([key,file])=>`<a href="#colecao/${key}">${imageTag(file)}<h3>${esc(tagName(key))}</h3></a>`).join("")}</div></section>
 <section class="block">${heading("Novidades da coleção","novidades")}${grid(list.filter(p=>p.fresh).slice(0,4))}</section>
 ${panelFeature("masculino","homem.webp","Linhas de verão","A estrutura da sarja encontra a leveza do linho.")}
 ${panelFeature("feminino","mulher.webp","O gesto e a forma","Silhuetas fluidas, alças finas e espaço para o movimento.")}
 <section class="block">${heading("Mais vendidos",null,"Seleção demonstrativa")}${grid([...list].sort(best).slice(0,4))}</section>
 <section class="value-strip"><div class="value-text"><span class="eyebrow">Essenciais</span><h2>Até R$ 50</h2>${link("ate-50","Ver seleção")}</div><div class="value-items">${list.filter(p=>p.price<=5000).slice(0,3).map(p=>card(p)).join("")}</div></section>
 <section class="block outfits">${heading("Looks completos",null,"Inspire-se")}<div class="look-grid">${[["look-brisa.jpg","Texturas naturais","brisa"],["look-alva.jpg","Contraste suave","alva"]].map(([f,t,k])=>`<button class="outfit" data-act="outfit" data-look="${k}">${imageTag(f,t)}<span><strong>${t}</strong><u>Ver peças do look</u></span></button>`).join("")}</div></section>
 <section id="marca" class="brand-story">${imageTag("trama.jpg","Detalhe da trama de tricô e sarja areia")}<div><span class="wordmark">ORVÉLI</span><h2>O essencial, de perto.</h2><p>Da trama do tricô à dobra de uma calça, cada detalhe muda a maneira de vestir. Na Orvéli, escolhemos cores que conversam entre si e cortes que deixam o corpo livre.</p><button class="underline" data-act="info" data-page="sobre">Conheça a marca</button></div></section>`;
}
const filterFields=()=>[
 ["category","Categoria",Object.keys(store.categories).filter(k=>k!=="todos").map(k=>[k,tagName(k)])],
 ["size","Tamanho",[...new Set(activeItems().flatMap(p=>p.sizes))].map(s=>[s,s])],
 ["color","Cor",[...new Set(activeItems().flatMap(p=>p.colors.map(c=>c.color)))].map(c=>[c,c])],
 ["price","Faixa de preço",[["under","Até R$ 50"],["middle","Acima de R$ 50 até R$ 100"],["over","Acima de R$ 100"]]],
 ["availability","Disponibilidade",[["yes","Em estoque"],["no","Esgotado"]]]
];
function filterDialog(){
 showPanel("Filtros",`<form id="filter-form">${filterFields().map(([name,title,options],i)=>`<details ${i<2?"open":""}><summary>${title}</summary><div class="options">${options.map(([k,v])=>`<label><input type="checkbox" name="${name}" value="${esc(k)}" ${filters[name]?.includes(k)?"checked":""}>${esc(v)}</label>`).join("")}</div></details>`).join("")}<div class="drawer-bottom"><button class="cta full" type="submit">Aplicar filtros</button><button type="button" data-act="reset" class="text-btn">Limpar filtros</button></div></form>`);
}
function fits(p){
 const options=(key,fn)=>!filters[key]?.length||filters[key].some(fn);
 const price=p.price<=5000?"under":p.price<=10000?"middle":"over";
 return options("category",k=>matches(p,k))&&options("price",k=>k===price)&&p.colors.some(c=>{
 if(!options("color",k=>k===c.color))return false;
 const sizes=p.sizes.filter(s=>options("size",k=>k===s));
 if(!sizes.length)return false;
 const available=sizes.some(s=>c.stock[s]>0);
 return options("availability",k=>available===(k==="yes"));
 });
}
function catalog(){
 let list=activeItems(),title=tagName(routeKey);
 if(view==="busca"){title="Resultados da busca";list=list.filter(p=>norm([p.name,...p.colors.map(c=>c.color),...p.tags.map(tagName),p.fabric].join(" ")).includes(norm(routeKey)))}
 else if(view==="favoritos"){title="Meus favoritos";list=list.filter(p=>fav.includes(p.id))}
 else list=list.filter(p=>matches(p,routeKey));
 list=list.filter(fits);
 const cmp={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,new:(a,b)=>Number(b.fresh)-Number(a.fresh),best};
 if(cmp[sort])list.sort(cmp[sort]);
 const n=Object.values(filters).flat().length;
 return `<section class="listing block"><div class="crumb"><a href="#inicio">Início</a> / ${esc(title)}</div><h1>${esc(title)}</h1>
 ${view==="busca"?`<p>Busca por “${esc(routeKey)}”</p>`:""}
 ${view==="colecao"?`<nav class="shortcuts">${Object.keys(store.categories).filter(k=>!["ate-50"].includes(k)).map(k=>`<a href="#colecao/${k}" ${k===routeKey?'aria-current="page"':""}>${esc(tagName(k))}</a>`).join("")}</nav>`:""}
 <div class="catalog-tools"><button data-act="filters">${icon("tune")} Filtros${n?` (${n})`:""}</button>${n?'<button class="underline" data-act="reset">Limpar</button>':""}<small>${list.length} ${list.length===1?"peça":"peças"}</small>
 <label><span class="desk-label">Ordenar por</span><select aria-label="Ordenar por" id="sort">${[["default","Destaques"],["new","Novidades"],["low","Menor preço"],["high","Maior preço"],["best","Mais vendidos"]].map(([k,v])=>`<option value="${k}" ${sort===k?"selected":""}>${v}</option>`).join("")}</select></label></div>
 ${list.length?`<div class="grid">${list.map(p=>card(p,Math.max(0,p.colors.findIndex(c=>filters.color?.includes(c.color))))).join("")}</div>`:`<div class="empty"><h2>${view==="favoritos"&&!n?"Seu espaço para guardar peças":"Nenhuma peça encontrada"}</h2>${n?'<button class="underline" data-act="reset">Limpar filtros</button>':'<a class="cta" href="#colecao/todos">Explorar coleção</a>'}</div>`}</section>`;
}
function sizesOf(p,c){
 return `<fieldset class="sizes"><legend>Tamanho BR</legend>${p.sizes.map(s=>`<button type="button" data-act="size" data-size="${esc(s)}" ${c.stock[s]<1?"disabled":""} aria-pressed="${selectedSize===s}">${esc(s)}</button>`).join("")}</fieldset>`;
}
function selection(p,idx,quick=false){
 const c=p.colors[idx];
 return `<div class="selection"><span class="eyebrow">${esc(tagName(p.tags[0]))}</span><h1>${esc(p.name)}</h1>${txtPrice(p)}
 <p class="color-name">Cor · ${esc(c.color)}</p>${colorsOf(p,idx,quick?"quick-color":"detail-color")}
 <div class="size-row">${sizesOf(p,c)}${p.sizes.length>1?`<button type="button" class="underline measure" data-act="guide" data-id="${p.id}">Guia de medidas</button>`:""}</div>
 <div class="stock" role="status">${canBuy(c)?"Em estoque":"Cor esgotada"}</div>
 <div class="purchase-action"><button class="cta full" type="button" data-act="add" data-id="${p.id}" data-n="${idx}" ${!canBuy(c)?"disabled":""}>Adicionar à sacola</button>${favorite(p)}</div></div>`;
}
function quickView(p,idx=0){
 quickId=p.id;chosenColor=idx;
 selectedSize=p.sizes.length===1?p.sizes[0]:"";
 showPanel("Compra rápida",`<div class="quick-photo">${imageTag(p.colors[idx].images[0],p.name)}</div>${selection(p,idx,true)}<a href="#produto/${p.id}/${idx}" class="text-btn">Ver detalhes da peça</a>`);
}
function sizeGuide(p){
 const pants=p.tags.includes("calcas")&&p.sizes.every(s=>/^\d+$/.test(s));
 const female=p.tags.includes("feminino");
 const rows=p.sizes.map((s,i)=>{
 const waist=pants?Number(s)*2+(female?-4:4):(female?62:74)+i*6;
 const chest=waist+(female?18:14);
 return `<tr><th>${esc(s)}</th>${pants?"":`<td>${chest}–${chest+5}</td>`}<td>${waist}–${waist+(pants?3:5)}</td><td>${waist+(female?26:16)}–${waist+(female?26:16)+(pants?3:5)}</td></tr>`;
 }).join("");
 showPanel("Guia de medidas",`<p>${esc(p.name)} · Brasil</p><p class="note">Medidas corporais de referência em centímetros para a coleção demonstrativa.</p><table><thead><tr><th>BR</th>${pants?"":"<th>Tórax</th>"}<th>Cintura</th><th>Quadril</th></tr></thead><tbody>${rows}</tbody></table><p class="note">Passe a fita métrica ao redor do corpo, sem apertar. Meça a cintura na parte mais estreita e o quadril na mais larga.</p>${quickId?`<button class="cta full" data-act="back-quick">Voltar à peça</button>`:""}`);
}
function productPage(p,idx){
 const c=p.colors[idx];
 selectedSize=p.sizes.length===1?p.sizes[0]:"";detailIndex=idx;
 const all=activeItems().filter(x=>x.id!==p.id);
 const pairs={"vestido-lume":["bolsa-arco","blazer-alva"],"regata-alva":["pantalona-alva","bolsa-arco","blazer-alva"],"calca-duna":["polo-trico","camisa-brisa","camiseta-essencial"],"pantalona-alva":["regata-alva","blazer-alva","bolsa-arco"],"bolsa-arco":["vestido-lume","regata-alva","blazer-alva"]};
 const items=(pairs[p.id]||(p.tags.includes("feminino")?["regata-alva","pantalona-alva","bolsa-arco"]:["calca-duna","bone-aba-curva","camiseta-essencial"])).map(find).filter(x=>x&&x.id!==p.id&&!x.hidden);
 const related=all.filter(x=>!items.includes(x)).sort((a,b)=>Number(b.tags.includes(p.tags[0]))-Number(a.tags.includes(p.tags[0]))).slice(0,4);
 return `<section class="product-page block"><div class="crumb"><a href="#inicio">Início</a> / ${link(p.tags[0])} / ${esc(p.name)}</div><div class="pdp">
 <div class="gallery">${c.images.map((file,i)=>`<button data-act="zoom" data-n="${i}" aria-label="Ampliar foto ${i+1}">${imageTag(file,p.name+" · "+c.color+" · Vista "+(i+1))}${icon("zoom")}</button>`).join("")}</div>
 <div class="piece">${selection(p,idx)}<div class="piece-info"><p>${esc(p.desc)}</p><details><summary>Composição</summary><p>${esc(p.fabric)}</p></details><details><summary>Como cuidar</summary><p>${esc(p.care)}</p></details><details><summary>Entrega e devoluções</summary><p>Simule o frete na sacola. Os pedidos deste projeto são fictícios, sem envio de mercadorias.</p></details></div></div></div>
 ${items.length?heading("Complete seu look")+grid(items):""}${heading("Você também pode gostar")+grid(related)}</section>`;
}

