document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.querySelector("#products");
 try{
  const {products}=await JCS.api("/products");
  function draw(){
   const q=document.querySelector("#search").value.toLowerCase();
   root.innerHTML=products.filter(p=>(p.name.en+" "+(p.name.hi||"")+" "+(p.brand||"")).toLowerCase().includes(q)).map(p=>{
    const from=p.variants?.length?Math.min(...p.variants.map(v=>Number(v.price)||0)):Number(p.price||0);
    const price=p.variants?.length?(from>0?"From "+JCS.money(from):"Request today's price"):(from>0?JCS.money(from):"Request today's price");
    return `<article class="card"><a href="/product/${encodeURIComponent(p.slug)}" aria-label="View ${JCS.esc(p.name.en)}">${p.image?`<img src="${JCS.esc(p.image)}" alt="${JCS.esc(p.name.en)}" loading="lazy">`:"<div style='height:175px;background:#e7e9e6'></div>"}</a><div class="card-content"><h3><a href="/product/${encodeURIComponent(p.slug)}">${JCS.esc(p.name?.[JCS.lang()]||p.name.en)}</a></h3><p>${JCS.esc(p.description?.[JCS.lang()]||p.description?.en||"")}</p><b>${price}</b></div></article>`;
   }).join("")||"No products found";
  }
  document.querySelector("#search").addEventListener("input",draw);draw();
 }catch(e){root.textContent=e.message;}
});