"use strict";
const alpha = ["PP","P","M","G","GG"];
const pants = ["36","38","40","42","44","46","48"];
const products = [
  {id:"camiseta-essencial",name:"Camiseta Essencial",price:3490,img:"p1.webp",color:"Preto",hex:"#242421",tags:["masculino","tops"],sizes:alpha,desc:"Gola redonda, mangas curtas e corpo reto. Uma base leve para usar sozinha ou por baixo de uma camisa aberta."},
  {id:"camisa-brisa",name:"Camisa Brisa",price:8990,img:"p2.webp",color:"Areia",hex:"#c2ab8d",tags:["masculino","tops"],sizes:alpha,desc:"Camisa de mangas longas com textura de linho, gola clássica e caimento solto. Use com os punhos dobrados para um visual descontraído."},
  {id:"camiseta-ampla",name:"Camiseta Ampla de Algodão",price:4990,img:"p3.webp",color:"Preto",hex:"#292925",tags:["masculino","tops"],sizes:alpha,desc:"Ombros levemente deslocados e mangas mais largas dão volume à camiseta. A malha encorpada valoriza a silhueta."},
  {id:"calca-duna",name:"Calça de Alfaiataria Duna",price:10990,img:"p4.webp",color:"Taupe",hex:"#968672",tags:["masculino"],sizes:pants,desc:"Calça de corte reto com pregas frontais, passantes e bolsos laterais. O tom terroso combina com os neutros da coleção."},
  {id:"sobrecamisa-utilitaria",name:"Sobrecamisa Utilitária",price:11990,img:"p5.webp",color:"Preto",hex:"#262724",tags:["masculino","tops"],sizes:alpha,desc:"Modelagem reta, abotoamento frontal e bolsos utilitários. Uma camada leve para vestir aberta sobre a camiseta."},
  {id:"polo-trico",name:"Polo de Tricô Canelado",price:7990,img:"p6.webp",color:"Marfim",hex:"#e2d7c3",tags:["masculino","tops"],sizes:alpha,desc:"Tricô de textura vertical, gola polo e toque macio. O marfim ilumina combinações com peças pretas e tons de areia."},
  {id:"jaqueta-sol",name:"Jaqueta de Sarja Sol",price:13990,img:"hero.jpg",fit:"hero-product",color:"Areia",hex:"#ac9470",tags:["masculino","tops"],sizes:alpha,desc:"A jaqueta da campanha tem gola de camisa, bolsos frontais e botões em contraste. A sarja dá estrutura ao corte descontraído."},
  {id:"blazer-alva",name:"Blazer de Viscolinho Alva",price:14990,img:"c-women.webp",color:"Marfim",hex:"#e0d4bb",tags:["feminino","tops"],sizes:alpha,desc:"Lapelas suaves e ombros naturais desenham este blazer claro. A modelagem aberta funciona sobre uma regata ou uma camisa."},
  {id:"camisa-noturna",name:"Camisa Noturna",price:8990,img:"c-men.webp",color:"Preto",hex:"#252421",tags:["masculino","tops"],sizes:alpha,desc:"Camisa preta de mangas longas, gola clássica e botões discretos. O caimento solto cria uma linha limpa sobre a calça."},
  {id:"bone-aba-curva",name:"Boné de Aba Curva",price:2990,img:"c-acc.webp",fit:"cap-product",color:"Preto",hex:"#242422",tags:["acessorios"],sizes:["Único"],desc:"Boné preto com copa de seis gomos, aba curva e ajuste posterior. Vendido individualmente."},
  {id:"bolsa-arco",name:"Bolsa de Alça Arco",price:8990,img:"c-acc.webp",fit:"bag-product",color:"Preto",hex:"#242422",tags:["acessorios"],sizes:["Único"],desc:"Bolsa preta de linhas arredondadas com duas alças e textura granulada. Vendida individualmente."},
  {id:"regata-alva",name:"Regata Canelada Alva",price:3990,img:"c-women.webp",fit:"tank-product",color:"Marfim",hex:"#e4d9c6",tags:["feminino","tops"],sizes:alpha,desc:"Decote arredondado e alças largas em malha canelada. Use como base sob o blazer ou com uma pantalona clara."}
];

