"use strict";
const infoPages={
 sobre:["Sobre a Orvéli","Uma coleção de tons naturais, formas simples e texturas que convidam a olhar de perto. A Orvéli é uma marca fictícia criada para o portfólio de Renan Dias."],
 atendimento:["Atendimento","Para experimentar a loja, escolha uma peça, selecione a cor e o tamanho e adicione à sacola. Você pode revisar e acompanhar cada pedido demonstrativo em Meu perfil."],
 contato:["Contato","Use o formulário abaixo para experimentar o atendimento da marca. As mensagens são simuladas e descartadas ao fechar."],
 faq:["Perguntas frequentes","Como escolho meu tamanho? Consulte o guia de medidas na página da peça. Posso testar um pedido? Sim. Use os dados de exemplo no checkout e escolha Pix ou cartão simulado."],
 trocas:["Trocas e devoluções","Durante a simulação, você pode alterar cor, tamanho e quantidade na sacola. Após a confirmação, o proprietário pode cancelar o pedido no painel e devolver as peças ao estoque demonstrativo."],
 privacidade:["Política de privacidade","Esta demonstração guarda a sacola, os favoritos, os pedidos simulados e as alterações do painel neste navegador. Use apenas exemplos fictícios. Restaure a demonstração para apagar essas alterações. O formulário de compra não envia dados."],
 termos:["Termos de uso","A Orvéli é um projeto de portfólio. Produtos, estoque, frete e pagamentos compõem uma experiência demonstrativa. Os pedidos gerados servem para testar a navegação e a compra."],
 redes:["Redes sociais","A Orvéli é uma marca de portfólio. Explore a campanha e o lookbook da coleção nos editoriais desta loja."]
};
const infoButton=(key,title)=>`<button data-act="info" data-page="${key}">${title||infoPages[key][0]}</button>`;
function footer(){
 $("#footer").innerHTML=`<div class="footer-top"><div class="footer-brand"><a class="wordmark" href="#inicio">ORVÉLI</a><p>Moda essencial brasileira.</p></div><div><h3>Coleções</h3>${["feminino","masculino","novidades","ofertas"].map(k=>link(k)).join("")}</div><div><h3>Atendimento</h3>${["atendimento","contato","faq","trocas"].map(k=>infoButton(k)).join("")}</div><div><h3>A marca</h3>${["sobre","redes","privacidade","termos"].map(k=>infoButton(k)).join("")}</div><div class="newsletter"><h3>Novidades da coleção</h3><p>Cadastro simulado com e-mail fictício.</p><form id="newsletter"><input type="email" aria-label="E-mail de exemplo" value="demo@example.invalid" readonly><button>Inscrever</button></form><small role="status"></small></div></div><div class="footer-base"><span>© ORVÉLI · Renan Dias</span><a href="#admin" class="demo-link">Explorar painel administrativo ↗</a><button data-act="restore" class="underline">Restaurar demonstração</button><span>Marca fictícia · Loja demonstrativa · Brasil</span></div>`;
}
function updateStore(s){
 store={...store,...s};adminAllowed=!!s.admin;products.splice(0,products.length,...s.products);
}
async function refresh(){updateStore(await localShop("shop"))}
let focusBefore,dialogKind="",lastRoute="",adminScript;
function showPanel(title,html,type="drawer"){
 if(!panel.open)focusBefore=document.activeElement;
 panel.className=type;pane.innerHTML=`<div class="panel-head"><h2 id="panel-title">${esc(title)}</h2>${actionIcon("close","Fechar","close")}</div>${html}`;
 if(!panel.open)panel.showModal();
 document.body.classList.add("locked");panel.scrollTop=0;
 $(".panel-head button",pane)?.focus({preventScroll:true});
}
function closePanel(){if(panel.open)panel.close()}
panel.addEventListener("close",()=>{document.body.classList.remove("locked");if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})});
panel.addEventListener("click",e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()});
function menuContent(){
 return `<div class="menu-links">${Object.keys(store.categories).map(k=>link(k)).join("")}<button data-act="profile">Meu perfil</button></div><a class="menu-img" href="#colecao/novidades">${imageTag("dupla.webp")}<span>Explorar novidades</span></a>`;
}
function mega(open){
 mast.classList.toggle("expanded",open);$("#expanded").hidden=!open;
 $(".open-nav").setAttribute("aria-expanded",open);
 if(open)$("#expanded").innerHTML=menuContent();
}
function profile(){
 showPanel("Meu perfil",`<div class="menu-links"><button data-act="orders">Meus pedidos demonstrativos</button><a href="#favoritos">Meus favoritos</a>${adminAllowed?'<a href="#admin">Painel administrativo</a>':""}</div>`);
}
function searchItems(q){
 const list=activeItems().filter(p=>norm(p.name+" "+p.colors.map(x=>x.color).join(" ")+" "+p.tags.map(tagName).join(" ")).includes(norm(q)));
 $("#search-list").innerHTML=list.slice(0,5).map(p=>`<a class="search-hit" href="#produto/${p.id}/0">${imageTag(p.colors[0].images[0],p.name)}<span>${esc(p.name)}</span>${txtPrice(p)}</a>`).join("")||"<p>Nenhuma peça encontrada.</p>";
}
function search(){
 showPanel("Pesquisar",`<form id="search-form"><input type="search" id="query" aria-label="Nome, cor ou categoria" placeholder="Nome, cor ou categoria" maxlength="80"><button class="icon-btn" aria-label="Ver resultados">${icon("search")}</button></form><div id="search-list"></div>`);searchItems("");$("#query").focus();
}
function info(k){
 const item=infoPages[k];if(!item)return;
 const extra=k==="contato"?'<form id="contact-form"><label class="field">Mensagem de exemplo<select required><option>Gostaria de conhecer o guia de medidas.</option><option>Como funciona a entrega simulada?</option></select></label><button class="cta">Simular envio</button><p role="status"></p></form>':k==="redes"?'<button class="underline" data-act="lookbook">Ver lookbook</button>':"";
 showPanel(item[0],`<p class="info-body">${item[1]}</p>${extra}`);
}
function favoritesToggle(p){
 if(!p)return;
 const enabled=!fav.includes(p.id);fav=enabled?[...fav,p.id]:fav.filter(x=>x!==p.id);save("favorites",fav);
 $$(`[data-act="favorite"][data-id="${p.id}"]`).forEach(el=>{el.setAttribute("aria-pressed",enabled);el.setAttribute("aria-label",(enabled?"Remover dos":"Adicionar aos")+" favoritos, "+p.name)});
 if(view==="favoritos"&&!panel.open)render(false);
 announce(enabled?"Peça salva nos favoritos":"Peça removida dos favoritos");
}
async function manage(){
 if(!adminAllowed){main.innerHTML='<section class="block listing"><h1>Área reservada</h1><p>O painel está disponível para a conta proprietária da loja.</p><a class="underline" href="#inicio">Voltar à loja</a></section>';return}
 try{
 adminScript||=import("./admin.js").catch(error=>{adminScript=null;throw error});
 const module=await adminScript;if(view==="admin")await module.openAdmin();
 }catch(e){main.innerHTML='<section class="block"><p>Não foi possível abrir o painel.</p><button class="cta" data-act="retry-admin">Tentar novamente</button></section>'}
}
function render(reset=true){
 const hash=location.hash.slice(1),parts=hash.split("/");let key;
 try{key=decodeURIComponent(parts[1]||"")}catch{key=""}
 if(lastRoute!==hash){filters={};quickId="";closePanel();mega(false)}lastRoute=hash;
 view=["colecao","produto","busca","favoritos","admin"].includes(parts[0])?parts[0]:"inicio";
 routeKey=key;
 if(view==="colecao"&&!Object.hasOwn(store.categories,key)&&key!=="tops")routeKey="todos";
 const p=find(routeKey);
 if(view==="produto"&&(!p||p.hidden)){view="colecao";routeKey="todos"}
 if(view==="inicio"){slide=0;main.innerHTML=home()}
 else if(view==="produto"){main.innerHTML=productPage(p,Math.max(0,Math.min(p.colors.length-1,parseInt(parts[2],10)||0)))}
 else if(view==="admin"){main.innerHTML='<div class="loading">Abrindo painel…</div>';manage()}
 else main.innerHTML=catalog();
 document.title=(view==="inicio"?"Campanha Essenciais":view==="produto"?p.name:view==="admin"?"Painel administrativo":view==="colecao"?tagName(routeKey):view==="favoritos"?"Favoritos":"Pesquisa")+" | ORVÉLI";
 document.body.classList.toggle("home",view==="inicio");startRotation();
 if(reset){window.scrollTo(0,0);main.focus({preventScroll:true})}followScroll();
}
let framePending=false;
function followScroll(){
 mast.classList.toggle("scrolled",scrollY>32);
 if(view==="inicio"&&!reduced.matches&&scrollY<innerHeight){$(".hero")?.style.setProperty("--drift",Math.min(scrollY*.09,40)+"px")}
 framePending=false;
}
window.addEventListener("scroll",()=>{if(!framePending){framePending=true;requestAnimationFrame(followScroll)}},{passive:true});
window.addEventListener("hashchange",()=>render());
document.addEventListener("keydown",e=>{if(e.key==="Escape")mega(false)});
function zoom(index){
 const p=find(routeKey),c=p.colors[detailIndex];
 showPanel(p.name,`<div class="zoom-photo">${imageTag(c.images[index],p.name+" · "+c.color)}</div><button class="text-btn" data-act="zoom-next" data-n="${(index+1)%c.images.length}">Ver outra imagem</button>`,"zoom-panel");
}
const actions={
 close:closePanel,mega:()=>mega(!mast.classList.contains("expanded")),menu:()=>showPanel("Coleções",menuContent(),"drawer menu-drawer"),search,profile,orders:orderHistory,bag:()=>bag(),
 slide:el=>{showSlide(+el.dataset.n);startRotation()},prev:()=>{showSlide(slide-1);startRotation()},next:()=>{showSlide(slide+1);startRotation()},
 pause:el=>{paused=!paused;el.innerHTML=icon(paused?"play":"pause");el.setAttribute("aria-label",paused?"Retomar carrossel":"Pausar carrossel");startRotation()},
 favorite:el=>favoritesToggle(find(el.dataset.id)),
 quick:el=>quickView(find(el.dataset.id),+el.dataset.n),
 "card-color":el=>{const p=find(el.dataset.id);el.closest(".card").outerHTML=card(p,+el.dataset.n)},
 "quick-color":el=>quickView(find(el.dataset.id),+el.dataset.n),
 "detail-color":el=>{const y=scrollY;history.replaceState(null,"",`#produto/${el.dataset.id}/${el.dataset.n}`);render(false);window.scrollTo(0,y)},
 guide:el=>sizeGuide(find(el.dataset.id)),"back-quick":()=>quickView(find(quickId),chosenColor),
 size:el=>{selectedSize=el.dataset.size;const box=el.closest(".selection");$$(".sizes button",box).forEach(b=>b.setAttribute("aria-pressed",b===el));$(".stock",box).textContent="Em estoque · Tamanho "+selectedSize},
 add:el=>addItem(find(el.dataset.id),+el.dataset.n,el),
 filters:filterDialog,reset:()=>{filters={};closePanel();render(false)},
 zoom:el=>zoom(+el.dataset.n),"zoom-next":el=>zoom(+el.dataset.n),
 checkout:()=>{stage=0;checkout()},back:()=>{if(!stage)return bag();const form=$("#checkout");if(form)Object.assign(checkoutDraft,Object.fromEntries(new FormData(form)));stage--;checkout()},
 "clear-code":()=>{coupon=null;orderKey="";bag()},
 restore:confirmReset, "confirm-reset":resetDemo, info:el=>info(el.dataset.page),"retry-admin":manage,
 lookbook:()=>{closePanel();if(view!=="inicio"){location.hash="inicio";window.addEventListener("hashchange",()=>$(".outfits")?.scrollIntoView(),{once:true})}else $(".outfits").scrollIntoView()},
 outfit:el=>{const ids=el.dataset.look==="alva"?["regata-alva","pantalona-alva","bolsa-arco"]:["polo-trico","calca-duna"];showPanel("Peças do look",ids.map(id=>{const p=find(id);if(!p||p.hidden)return "";const i=id==="regata-alva"&&p.colors.length>1?1:0;return `<a class="search-hit" href="#produto/${id}/${i}">${imageTag(p.colors[i].images[0],p.name)}<span>${esc(p.name)}</span>${txtPrice(p)}</a>`}).join(""))}
};
for(const cmd of ["plus","minus","remove"])actions[cmd]=el=>changeLine(+el.closest("[data-row]").dataset.row,cmd);
document.addEventListener("click",e=>{
 const a=e.target.closest("a[href^='#']");if(a){closePanel();mega(false)}
 const button=e.target.closest("[data-act]");if(button&&actions[button.dataset.act])actions[button.dataset.act](button);
 if(!e.target.closest("#masthead")&&mast.classList.contains("expanded"))mega(false);
});
document.addEventListener("input",e=>{if(e.target.id==="query")searchItems(e.target.value.trim())});
document.addEventListener("change",e=>{
 if(e.target.dataset.edit)changeLine(+e.target.closest("[data-row]").dataset.row,e.target.dataset.edit,e.target.value);
 if(e.target.id==="sort"){sort=e.target.value;render(false)}
 if(e.target.name==="shipping"){delivery=e.target.value;orderKey="";$("#dynamic-total").innerHTML=totals()}
});
document.addEventListener("submit",async e=>{
 const form=e.target;
 if(!["search-form","filter-form","coupon","checkout","newsletter","contact-form"].includes(form.id))return;
 e.preventDefault();
 if(form.id==="search-form"){const q=$("#query").value.trim();closePanel();location.hash=q?"busca/"+encodeURIComponent(q):"colecao/todos"}
 if(form.id==="filter-form"){const data=new FormData(form);filters=Object.fromEntries(filterFields().map(([key])=>[key,data.getAll(key)]));closePanel();render(false)}
 if(form.id==="coupon"){try{coupon=await localShop("coupon",{code:form.elements.code.value.trim().toUpperCase()});orderKey="";bag("Cupom aplicado.")}catch(err){$(".error",form.parentElement).textContent=err.message}}
 if(form.id==="checkout")await submitCheckout(form);
 if(form.id==="newsletter"){form.reset();form.nextElementSibling.textContent="Cadastro simulado com sucesso."}
 if(form.id==="contact-form"){form.reset();$("[role=status]",form).textContent="Mensagem de exemplo recebida nesta simulação."}
});
async function init(){
 try{await refresh();cart=normalCart(loadData("cart"));count();footer();render(false)}
 catch(e){main.innerHTML=`<section class="block"><h1>Carregar a loja</h1><p>${esc(e.message)}</p><button class="cta" data-act="restore">Restaurar demonstração</button></section>`}
}
init();
