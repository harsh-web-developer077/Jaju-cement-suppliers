document.addEventListener("DOMContentLoaded",async()=>{
 try{
  const [{products},{offers}]=await Promise.all([JCS.api("/products"),JCS.api("/offers")]);
  let list=products.filter(x=>x.featured).slice(0,4);if(!list.length)list=products.slice(0,4);
  document.querySelector("#featured").innerHTML=list.map(card).join("");
  if(offers[0])document.querySelector("#offers").innerHTML=`<b>FEATURED OFFER</b><h3>${JCS.esc(offers[0].title?.[JCS.lang()]||offers[0].title?.en||"Special offer")}</h3><p>${JCS.esc(offers[0].description?.[JCS.lang()]||offers[0].description?.en||"")}</p>`;
 }catch(e){document.querySelector("#featured").textContent="Products temporarily unavailable.";}
});
function card(p){
 const min=p.variants?.length?Math.min(...p.variants.map(v=>Number(v.price)||0)):Number(p.price||0);
 const price=p.variants?.length?(min>0?"From "+JCS.money(min):"Request today's price"):(min>0?JCS.money(min):"Request today's price");
 return `<article class="card"><a href="/product/${encodeURIComponent(p.slug)}">${p.image?`<img src="${JCS.esc(p.image)}" alt="${JCS.esc(p.name.en)}" loading="lazy">`:"<div style='height:175px;background:#e7e9e6'></div>"}</a><div class="card-content"><small>${JCS.esc(p.category?.en||"Materials")}</small><h3><a href="/product/${encodeURIComponent(p.slug)}">${JCS.esc(p.name?.[JCS.lang()]||p.name.en)}</a></h3><p>${JCS.esc(p.description?.[JCS.lang()]||p.description?.en||"")}</p><b>${price}</b></div></article>`;
}