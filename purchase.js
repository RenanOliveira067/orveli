"use strict";
let coupon=null,delivery="normal",stage=0,checkoutDraft={},orderKey="",submitting=false;
const stages=["Identificação","Endereço","Envio","Pagamento","Revisão"];
const cartKey=x=>[x.id,x.color,x.size].join("|");
const stockFor=x=>find(x.id)?.colors.find(c=>c.color===x.color)?.stock[x.size]||0;
function normalCart(data){
 const next=[];
 for(const x of data){
 const p=x&&find(x.id);
 if(!p||!p.colors.some(c=>c.color===x.color)||!p.sizes.includes(x.size)||!Number.isInteger(x.qty)||x.qty<1)continue;
 const line={id:p.id,size:x.size,color:itemColor(p,x.color).color,qty:Math.min(99,x.qty)};
 const prev=next.find(y=>cartKey(y)===cartKey(line));
 if(prev)prev.qty=Math.min(99,prev.qty+line.qty);else next.push(line);
 }
 return next;
}
function commitCart(data){
 cart=normalCart(data);
 if(!cart.length){coupon=null;delivery="normal"}
 orderKey="";
 save("cart",cart);count();
}
function addItem(p,idx,button){
 const color=p.colors[idx],box=button.closest(".selection"),message=$(".stock",box);
 if(!selectedSize){message.textContent="Escolha um tamanho para continuar.";$(".sizes button:not(:disabled)",box)?.focus();return}
 const line={id:p.id,color:color.color,size:selectedSize,qty:1};
 const current=cart.find(x=>cartKey(x)===cartKey(line));
 if((current?.qty||0)>=Math.min(99,stockFor(line))){message.textContent="O estoque disponível já está na sacola.";return}
 commitCart([...cart,line]);bag("Peça adicionada à sacola.");
}
function bagLine(x,i){
 const p=find(x.id),c=itemColor(p,x.color);
 return `<div class="line" data-row="${i}"><a class="thumb" href="#produto/${p.id}/${p.colors.indexOf(c)}">${imageTag(c.images[0],p.name)}</a>
 <div class="line-text"><div class="row"><strong>${esc(p.name)}</strong><span>${money(p.price*x.qty)}</span></div>
 <div class="variants"><select data-edit="color" aria-label="Cor de ${esc(p.name)}">${p.colors.map(v=>`<option ${v===c?"selected":""} ${canBuy(v)?"":"disabled"}>${esc(v.color)}</option>`).join("")}</select>
 <select data-edit="size" aria-label="Tamanho de ${esc(p.name)}">${p.sizes.map(s=>`<option ${s===x.size?"selected":""} ${c.stock[s]?"":"disabled"}>${esc(s)}</option>`).join("")}</select></div>
 <div class="row"><div class="stepper"><button data-act="minus" aria-label="Diminuir quantidade" ${x.qty<=1?"disabled":""}>−</button><span>${x.qty}</span><button data-act="plus" aria-label="Aumentar quantidade" ${x.qty>=Math.min(99,stockFor(x))?"disabled":""}>+</button></div>${actionIcon("remove","Remover "+p.name,"remove")}</div>
 ${x.qty>stockFor(x)?'<p class="error">Estoque insuficiente. Ajuste a peça.</p>':""}</div></div>`;
}
function changeLine(i,prop,value){
 const next=structuredClone(cart),line=next[i];
 if(prop==="remove")next.splice(i,1);
 else if(prop==="minus"||prop==="plus")line.qty+=prop==="minus"?-1:1;
 else{
 line[prop]=value;
 if(prop==="color"&&!stockFor(line))line.size=find(line.id).sizes.find(s=>stockFor({...line,size:s})>0);
 }
 const merged=normalCart(next);
 if(prop!=="remove"&&prop!=="minus"&&merged.some(x=>x.qty>stockFor(x)))return bag("Quantidade indisponível para essa variação.");
 commitCart(merged);bag();
}
const currentQuote=()=>quote(cart,products,coupon?.rate,delivery);
function totals(){
 const q=currentQuote();
 return `<div class="totals"><div class="row"><span>Subtotal</span><span>${money(q.subtotal)}</span></div>
 ${coupon?`<div class="row"><span>${esc(coupon.code)} · ${coupon.rate}%</span><span>− ${money(q.discount)}</span></div>`:""}
 <div class="row"><span>Frete simulado · ${delivery==="normal"?"normal":"expresso"}</span><span>${q.fee?money(q.fee):"Grátis"}</span></div>
 <div class="row total"><strong>Total</strong><strong>${money(q.total)}</strong></div></div>`;
}
function bag(note=""){
 showPanel("Sua sacola",cart.length?`<div role="status" class="feedback">${esc(note)}</div>${cart.map(bagLine).join("")}
 <div class="coupon-wrap">${coupon?`<div class="row"><span>Cupom ${esc(coupon.code)}</span><button class="underline" data-act="clear-code">Remover</button></div>`:`<form id="coupon" class="row"><input aria-label="Código do cupom" placeholder="Cupom de desconto" name="code" maxlength="24" required><button class="underline">Aplicar</button></form>${store.trial?`<small>Teste o cupom ${esc(store.trial)}.</small>`:""}`}<div class="error" role="alert"></div></div>
 ${totals()}<button class="cta full" data-act="checkout" ${cart.some(x=>x.qty>stockFor(x))?"disabled":""}>Finalizar compra</button><button class="text-btn" data-act="close">Continuar comprando</button>`:`<div class="empty">${icon("bag")}<h3>Sua sacola está vazia.</h3><a class="cta" href="#colecao/todos">Explorar coleção</a></div>`);
}
function radio(name,value,title,detail,selected){
 return `<label class="radio"><input type="radio" name="${name}" value="${value}" ${value===selected?"checked":""}><span>${title}<small>${detail}</small></span></label>`;
}
function checkoutBody(){
 const d=checkoutDraft;
 if(stage===0)return radio("person","Ana","Ana Lima","ana@example.invalid",d.person||"Ana")+radio("person","João","João Dias","joao@example.invalid",d.person||"Ana");
 if(stage===1)return radio("address","Casa","Casa","Rua Exemplo, 10 · Cidade Modelo",d.address||"Casa")+radio("address","Trabalho","Trabalho","Avenida Fictícia, 25 · Cidade Modelo",d.address||"Casa");
 if(stage===2)return `${radio("shipping","normal","Entrega normal · "+(currentQuote().subtotal>=19900?"Grátis":"R$ 12,90"),"5 a 8 dias úteis",delivery)}${radio("shipping","expresso","Entrega expressa · R$ 24,90","2 a 4 dias úteis",delivery)}<p class="note">Prazos e fretes são simulados. Entrega normal grátis a partir de R$ 199 em peças.</p>`;
 if(stage===3)return `${radio("payment","Pix","Pix","Aprovação simulada, sem transferência.",d.payment||"Pix")}${radio("payment","Cartão","Cartão de crédito","Simulação à vista, sem dados de cartão.",d.payment||"Pix")}`;
 return `<div class="review"><strong>${d.person==="Ana"?"Ana Lima":"João Dias"}</strong><p>${d.address==="Casa"?"Rua Exemplo, 10":"Avenida Fictícia, 25"} · Cidade Modelo</p><p>Pagamento simulado por ${esc(d.payment)}</p>${cart.map(x=>`<div class="row"><span>${x.qty} × ${esc(find(x.id).name)}<small>${esc(x.color)} · ${esc(x.size)}</small></span>${money(find(x.id).price*x.qty)}</div>`).join("")}</div>`;
}
function checkout(){
 if(!cart.length)return bag();
 showPanel(stages[stage],`<div class="step-label">Etapa ${stage+1} de 5</div><div class="progress">${stages.map((s,i)=>`<span class="${i<=stage?"completed":""}"></span>`).join("")}</div>
 <p class="notice">Compra demonstrativa. Perfis e endereços fictícios. Nenhuma cobrança ou entrega será realizada.</p>
 <form id="checkout" autocomplete="off">${checkoutBody()}<div id="dynamic-total">${totals()}</div><div role="alert" class="error"></div>
 <button type="submit" class="cta full">${stage===4?"Confirmar pedido simulado":"Continuar"}</button><button type="button" data-act="back" class="text-btn">${stage?"Voltar":"Voltar à sacola"}</button></form>`);
}
async function submitCheckout(form){
 if(submitting)return;
 const values=Object.fromEntries(new FormData(form));
 if(Object.values(values).some(v=>!v.trim())){$(".error",form).textContent="Revise os campos preenchidos.";return}
 Object.assign(checkoutDraft,values);
 if(stage<4){stage++;return checkout()}
 orderKey||=crypto.randomUUID();
 submitting=true;
 const submit=$("[type=submit]",form);submit.disabled=true;submit.textContent="Confirmando…";
 try{
 const result=await localShop("order",{key:orderKey,revision:store.revision,lines:cart,shipping:delivery,pay:checkoutDraft.payment,total:currentQuote().total,coupon:coupon?.code||""});
 const order=result.order;
 updateStore(result.shop);
 commitCart([]);checkoutDraft={};stage=0;
 render(false);
 showPanel("Pedido confirmado",`<div class="empty">${icon("check")}<h3>Simulação concluída.</h3><p>${esc(order.id)} · ${money(order.total)}</p><p>O pedido foi registrado sem cobrança.</p><button class="cta" data-act="orders">Meus pedidos</button></div>`);
 }catch(e){
 $(".error",form).textContent=e.message;
 submit.disabled=false;submit.textContent="Tentar novamente";
 if(e.status===409){orderKey="";await refresh().catch(()=>{});coupon=null;cart=normalCart(loadData("cart"));count();bag(e.message)}
 }finally{submitting=false}
}
function orderHistory(){
 const list=store.orders;
 showPanel("Meus pedidos",list.length?`<p class="note">Histórico de pedidos demonstrativos</p>${list.map(o=>`<details><summary>${esc(o.id)} · ${money(o.total)}</summary><p>${new Date(o.date).toLocaleDateString("pt-BR")} · ${esc(o.status||"Confirmado")} · ${esc(o.pay)}</p>${o.lines.map(x=>`<p>${Number(x.qty)} × ${esc(x.name||find(x.id)?.name||"Peça")} · ${esc(x.color||"")} ${esc(x.size)}</p>`).join("")}</details>`).join("")}`:`<div class="empty"><h3>Você ainda não simulou uma compra.</h3><a href="#colecao/todos" class="cta">Explorar coleção</a></div>`);
}
