"use strict";
const labels={todos:"Toda a coleção",feminino:"Feminino",masculino:"Masculino",camisetas:"Camisetas",camisas:"Camisas",polos:"Polos",calcas:"Calças",jaquetas:"Jaquetas",blazers:"Blazers",vestidos:"Vestidos",acessorios:"Acessórios",novidades:"Novidades",ofertas:"Ofertas","ate-50":"Até R$ 50"};
const swatches={Areia:"#c4aa8c",Preto:"#20201e",Taupe:"#94816c",Marfim:"#eae1cd",Branco:"#ffffff",Café:"#533729",Oliva:"#545741"};
const washing="Lave com cores semelhantes em ciclo delicado, até 30 °C. Seque à sombra. Evite alvejante e secadora.";
const tailoring="Prefira limpeza profissional. Guarde em cabide, em local ventilado. Passe pelo avesso em temperatura baixa.";
const definitions=[
["camisetas","100% algodão",[["tpreta","Preto"],["tbranca","Branco"]]],
["camisas","70% viscose e 30% linho",[["camisa","Areia"]]],
["camisetas","100% algodão encorpado",[["ampla","Café"]]],
["calcas","76% poliéster, 20% viscose e 4% elastano",[["calca","Taupe"]],tailoring],
["jaquetas","100% algodão em sarja",[["util","Preto"]]],
["polos","55% algodão e 45% viscose",[["polo","Marfim"]],"Lave à mão com água fria e sabão neutro. Seque na horizontal e guarde dobrada."],
["jaquetas","97% algodão e 3% elastano",[["sol","Areia"]]],
["blazers","70% viscose e 30% linho. Forro de poliéster.",[["blazer","Marfim"]],tailoring],
["camisas","100% viscose",[["noturna","Preto"]]],
["acessorios","Sarja de algodão. Fecho metálico ajustável.",[["bone","Preto"]],"Limpe com sabão neutro e pano úmido. Deixe secar à sombra, mantendo o formato da copa."],
["acessorios","Exterior em poliuretano e forro de poliéster.",[["bolsa","Preto"]],"Limpe com um pano macio levemente úmido. Guarde longe do sol e da umidade."],
["camisetas","96% algodão e 4% elastano",[["regata","Marfim"],["regatap","Preto"]]],
["vestidos","100% viscose",[["vestido","Preto"],["oliva","Oliva"]]],
["calcas","75% viscose e 25% linho",[["pantalona","Marfim"]],tailoring]
];
products.push({id:"vestido-lume",name:"Vestido Midi Lume",price:12990,sizes:alpha,tags:["feminino"],desc:"Alças finas e uma saia fluida desenham uma silhueta leve. O comprimento midi deixa o tornozelo livre e acompanha o movimento do passo."},
{id:"pantalona-alva",name:"Pantalona Alva",price:11990,sizes:["34","36","38","40","42","44","46"],tags:["feminino"],desc:"Cintura alta, pernas amplas e pregas suaves. Combine com a regata canelada para um contraste de volumes ou com o blazer no mesmo tom."});
const fresh=[12,6,7,5,13,1], picks=[0,11,3,10,4,9,2,8];
const startingProducts=[...fresh,...picks].map(i=>{
 const p=products[i], [category,fabric,variants,care=washing]=definitions[i];
 const colors=variants.map(([file,color])=>({color,hex:swatches[color],images:[file+"-1.webp",file+"-2.webp"],stock:Object.fromEntries(p.sizes.map((size,k)=>[size,k===4&&i%3===0?0:5+(i+k)%6]))}));
 return {id:p.id,name:p.name,price:p.price,was:({2:5990,8:11990,10:10990})[i]||0,desc:p.desc,sizes:p.sizes,tags:[...new Set([p.tags[0],category])],fabric,care,colors,fresh:fresh.includes(i),rank:picks.includes(i)?picks.indexOf(i)+1:10+i};
});
products.splice(0,products.length,...startingProducts);
const campaigns=[
{title:"Elegância em cada detalhe.",subtitle:"Peças essenciais para quem valoriza estilo, conforto e autenticidade.",image:"dupla.webp",mobile:"dupla-mobile.webp",link:"todos",label:"Nova coleção"},
{title:"A precisão do corte.",subtitle:"Da camisa à jaqueta, novos volumes para o guarda-roupa masculino.",image:"homem.webp",mobile:"homem.webp",link:"masculino",label:"Masculino"},
{title:"Leveza em movimento.",subtitle:"Vestidos fluidos e alfaiataria leve em tons que se encontram.",image:"mulher.webp",mobile:"mulher.webp",link:"feminino",label:"Feminino"}];
const defaultStore=()=>({products:structuredClone(products),categories:{...labels},banners:structuredClone(campaigns),coupons:[{code:"ORVELI10",rate:10,active:true}],orders:[],revision:0});
const statuses=["Confirmado","Em preparação","Enviado","Entregue","Cancelado"];
function quote(lines,items,rate=0,service="normal"){
 const subtotal=lines.reduce((sum,line)=>sum+(items.find(p=>p.id===line.id)?.price||0)*line.qty,0);
 const discount=Math.round(subtotal*rate/100);
 const fee=service==="expresso"?2490:subtotal>=19900?0:1290;
 return {subtotal,discount,fee,total:subtotal-discount+fee};
}

