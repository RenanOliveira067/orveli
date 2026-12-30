"use strict";
const demoKey="orveli-demo-v1-store";
const firstStore=defaultStore();
const imagePool=[...new Set([...firstStore.products.flatMap(p=>p.colors.flatMap(c=>c.images)),...campaigns.flatMap(b=>[b.image,b.mobile])])];
const validFile=f=>imagePool.includes(f);
function ensure(ok,message="Confira os dados.",status=400){
 if(!ok)throw Object.assign(new Error(message),{status});
}
function validate(data){
 const arr=xs=>Array.isArray(xs)&&xs.length>0;
 const id=s=>typeof s==="string"&&/^[a-z0-9-]{1,60}$/.test(s);
 const text=(s,n=150)=>typeof s==="string"&&s.trim()&&s.length<=n;
 const unique=xs=>new Set(xs).size===xs.length;
 ensure(arr(data.products)&&data.products.length<300&&unique(data.products.map(p=>p.id)));
 ensure(Object.entries(data.categories).every(([k,v])=>id(k)&&text(v,50))&&Object.keys(labels).every(k=>data.categories[k]));
 for(const p of data.products){
 ensure(id(p.id)&&text(p.name)&&text(p.desc,2000)&&text(p.fabric,600)&&text(p.care,900),"Preencha os dados da peça.");
 ensure(Number.isInteger(p.price)&&p.price>0&&p.price<100000&&Number.isInteger(p.was)&&(!p.was||p.was>p.price&&p.was<100000),"Confira o preço e o valor promocional.");
 ensure(arr(p.sizes)&&unique(p.sizes)&&p.sizes.every(s=>text(s,12)&&/^[A-Za-zÀ-ÿ0-9 -]+$/.test(s))&&arr(p.colors)&&unique(p.colors.map(c=>c.color)),"Verifique os tamanhos e as cores.");
 ensure(arr(p.tags)&&p.tags.every(k=>Object.hasOwn(data.categories,k)),"Selecione as categorias.");
 for(const c of p.colors){
 ensure(text(c.color,40)&&/^#[0-9a-f]{6}$/i.test(c.hex)&&arr(c.images)&&c.images.length>=2&&c.images.every(validFile),"Cada cor precisa de duas imagens.");
 ensure(p.sizes.every(s=>Number.isInteger(c.stock[s])&&c.stock[s]>=0&&c.stock[s]<=9999),"Confira o estoque.");
 }
 }
 ensure(arr(data.banners)&&data.banners.length===3&&data.banners.every(b=>text(b.title)&&text(b.subtitle,300)&&text(b.label,50)&&validFile(b.image)&&validFile(b.mobile)&&Object.hasOwn(data.categories,b.link)),"Revise os banners.");
 ensure(Array.isArray(data.coupons)&&unique(data.coupons.map(c=>c.code))&&data.coupons.every(c=>/^[A-Z0-9-]{3,24}$/.test(c.code)&&Number.isInteger(c.rate)&&c.rate>0&&c.rate<=90),"Use códigos únicos e descontos de 1 a 90%.");
}
function placeOrder(state,input,user){

 ensure(/^[0-9a-f-]{36}$/.test(input.key));
 const duplicate=state.orders.find(o=>o.key===input.key&&o.user===user);
 if(duplicate)return duplicate;
 ensure(state.revision===input.revision,'A loja mudou em outra aba. Revise a sacola antes de confirmar.',409);
 ensure(Array.isArray(input.lines)&&input.lines.length>0&&input.lines.length<=100);
 ensure(["Pix","Cartão"].includes(input.pay)&&["normal","expresso"].includes(input.shipping));
 const coupon=state.coupons.find(c=>c.active&&c.code===input.coupon);
 ensure(!input.coupon||coupon,"Este cupom não está mais disponível.",409);
 const lines=input.lines.map(({id,size,color,qty})=>{
 const p=state.products.find(p=>p.id===id&&!p.hidden),c=p?.colors.find(c=>c.color===color);
 ensure(p&&c&&p.sizes.includes(size)&&Number.isInteger(qty)&&qty>=1&&qty<=99,"Confira as opções na sacola.");
 ensure(c.stock[size]>=qty,"Estoque insuficiente. Confira o tamanho e a quantidade na sacola.",409);
 c.stock[size]-=qty;
 return {id,name:p.name,price:p.price,qty,size,color};
 });
 const totals=quote(lines,state.products,coupon?.rate,input.shipping);
 ensure(input.total===totals.total,"O total foi alterado. Confira a sacola.",409);
 const order={id:"OR-"+crypto.randomUUID().slice(0,8).toUpperCase(),date:new Date().toISOString(),user,key:input.key,lines,...totals,status:"Confirmado",pay:input.pay,shipping:input.shipping};
 state.orders.unshift(order);
 return order;
}
function summary(order){
 const {user,key,...display}=order;
 return display;
}
function publicView(state,user,admin){
 const sold=new Map();
 for(const order of state.orders)if(order.status!=="Cancelado")for(const line of order.lines)sold.set(line.id,(sold.get(line.id)||0)+line.qty);
 return {categories:state.categories,banners:state.banners,admin,trial:state.coupons.find(c=>c.code==="ORVELI10"&&c.active)?.code,revision:state.revision,products:state.products.filter(p=>!p.hidden).map(p=>({...p,sold:sold.get(p.id)||0})),orders:state.orders.filter(o=>o.user===user).map(summary)};
}

function seedDemo(){
 const state=structuredClone(firstStore);
 // Vendas passadas ilustram os relatórios. A grade inicial já representa o saldo de hoje.
 for(let i=0;i<68;i++){
  const p=state.products[(i*i+3*i+Math.floor(i/4))%14],color=p.colors[i%p.colors.length];
  const size=p.sizes[i%p.sizes.length],qty=i%6?1:2;
  const date=new Date();date.setDate(date.getDate()-Math.floor(i*30/68));date.setMinutes(date.getMinutes()-(i*29)%600);
  const lines=[{id:p.id,name:p.name,price:p.price,size,color:color.color,qty}];
  const shipping=i%4?"normal":"expresso";
  const status=i%13===8?"Cancelado":i<3?"Confirmado":i<6?"Em preparação":i<11?"Enviado":"Entregue";
  state.orders.push({id:"OR-"+(1088-i),date:date.toISOString(),lines,shipping,pay:i%3?"Pix":"Cartão",status,user:"exemplo",...quote(lines,state.products,i%5?0:10,shipping)});
 }
 return state;
}
function loadDemo(){
 let s;
 try{s=JSON.parse(localStorage.getItem(demoKey))}catch{throw Error("Não foi possível acessar o armazenamento do navegador.")}
 if(!s){s=seedDemo();saveDemo(s)}
 validate(s);
 ensure(Array.isArray(s.orders)&&s.orders.every(o=>/^OR-[A-Z0-9]{1,12}$/.test(o.id)&&statuses.includes(o.status)&&Number.isSafeInteger(o.total)&&Array.isArray(o.lines)&&o.lines.every(l=>Number.isInteger(l.qty)&&l.qty>0)),"Restaure os exemplos para continuar.");
 return s;
}
function saveDemo(s){
 try{localStorage.setItem(demoKey,JSON.stringify(s))}
 catch{throw Error("Não foi possível salvar. Confira o espaço disponível neste navegador.")}
}
function revise(state,input){
 ensure(input.revision===state.revision,"Os dados mudaram em outra aba. Atualize o painel.",409);
 if(input.action==="status"){
  const order=state.orders.find(o=>o.id===input.id);
  ensure(order&&order.status!=="Cancelado"&&statuses.includes(input.status),"Pedido indisponível.");
  if(input.status==="Cancelado"){
   for(const item of order.lines){
    const variant=state.products.find(p=>p.id===item.id)?.colors.find(c=>c.color===item.color);
    ensure(variant&&Object.hasOwn(variant.stock,item.size)&&variant.stock[item.size]+item.qty<=9999,"Revise o estoque da variação antes de cancelar.");
    variant.stock[item.size]+=item.qty;
   }
  }
  order.status=input.status;
 }else{
  validate(input);
  for(const key of ["products","categories","coupons","banners"])state[key]=input[key];
 }
}
async function localShop(action,input){
 const transact=()=>{
  const state=loadDemo();
  const viewShop=()=>publicView(state,"visitante",true);
  if(action==="shop")return viewShop();
  if(action==="admin"&&!input)return state;
  if(action==="coupon"){
   const c=state.coupons.find(c=>c.active&&c.code===input.code);
   ensure(c,"Cupom indisponível. Confira o código.");
   return c;
  }
  let order;
  if(action==="order")order=placeOrder(state,input,"visitante");
  else if(action==="admin")revise(state,input);
  else throw Error("Operação indisponível.");
  state.revision++;
  saveDemo(state);
  return order?{order:summary(order),shop:viewShop()}:state.revision;
 };
 return navigator.locks?navigator.locks.request(demoKey,transact):transact();
}
function confirmReset(){
 showPanel("Restaurar demonstração?",'<p>Os pedidos, favoritos, a sacola e as edições da Orvéli serão apagados neste navegador. A coleção e os exemplos iniciais voltarão.</p><button class="cta full" data-act="confirm-reset">Restaurar agora</button><button class="text-btn" data-act="close">Voltar</button>');
}
async function resetDemo(){
 const reset=()=>{
  for(const key of ["cart","favorites"])localStorage.removeItem("orveli-demo-v1-"+key);
  saveDemo(seedDemo());
 };
 try{if(navigator.locks)await navigator.locks.request(demoKey,reset);else reset();location.reload()}
 catch{announce("Não foi possível restaurar. Verifique o armazenamento do navegador.")}
}
window.addEventListener("storage",async e=>{
 if(![demoKey,"orveli-demo-v1-cart","orveli-demo-v1-favorites"].includes(e.key))return;
 try{
  const wasBag=panel.open&&!!$(".line",pane);
  if(e.key===demoKey){await refresh();footer()}
  cart=normalCart(loadData("cart"));fav=loadData("favorites");count();
  if(e.key==="orveli-demo-v1-favorites"){if(view==="favoritos")render(false);else $$("[data-act=favorite]").forEach(el=>el.setAttribute("aria-pressed",fav.includes(el.dataset.id)));return}
  if(panel.open&&$("#checkout",pane)){closePanel();checkoutDraft={};orderKey="";announce("A loja mudou em outra aba. Revise a sacola.")}
  if(view==="admin"&&$("[data-adminform=product], [data-adminform=categories], [data-adminform=banners], [data-adminform=coupons]")){
   $("#admin-message").textContent="A loja mudou em outra aba. Reabra o painel antes de salvar.";return;
  }
  if(view!=="admin"||e.key===demoKey)render(false);
  if(wasBag)bag();
 }catch{announce("Atualize a página para carregar a loja.")}
});
