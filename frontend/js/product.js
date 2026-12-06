document.addEventListener("DOMContentLoaded",async()=>{
 const slug=decodeURIComponent(location.pathname.split("/").filter(Boolean).pop()||"");
 const root=document.querySelector("#detail");
 try{
  const {product:p}=await JCS.api("/products/"+encodeURIComponent(slug));
  const lang=JCS.lang(),name=p.name?.[lang]||p.name.en,variants=Array.isArray(p.variants)?p.variants:[];
  const desc=p.description?.[lang]||p.description?.en||"";
  const canonical="https://jsc-77.onrender.com/product/"+encodeURIComponent(p.slug);
  document.title=`${name} Price & Sizes | Jaju Cement Suppliers`;
  setMeta("description",`${name} price and available sizes at Jaju Cement Suppliers, Shri Dungargarh, Bikaner. Check today's price and enquire online.`);
  setCanonical(canonical);
  const schema={"@context":"https://schema.org","@type":"Product","name":name,"description":desc,"brand":{"@type":"Brand","name":p.brand||"Jaju Cement Suppliers"},"url":canonical,"image":p.image||undefined,"offers":variants.length?variants.map(v=>({"@type":"Offer","priceCurrency":"INR","price":String(v.price),"availability":p.available?"https://schema.org/InStock":"https://schema.org/OutOfStock","name":v.label,"url":canonical})):{"@type":"Offer","priceCurrency":"INR","price":String(p.price||0),"availability":p.available?"https://schema.org/InStock":"https://schema.org/OutOfStock","url":canonical}};
  setSchema(schema);
  root.innerHTML=`<nav aria-label="Breadcrumb" class="breadcrumbs"><a href="/">Home</a> / <a href="/products.html">Products</a> / <span>${JCS.esc(name)}</span></nav>
  <div class="product"><div>${p.image?`<img src="${JCS.esc(p.image)}" alt="${JCS.esc(name)}" loading="eager">`:"<div style='height:320px;background:#e7e9e6;border-radius:15px'></div>"}</div>
  <div><p class="eyebrow">${JCS.esc(p.brand||"JAJU CEMENT SUPPLIERS")}</p><h1>${JCS.esc(name)}</h1><p>${JCS.esc(desc)}</p>
  ${variants.length?`<label for="variant">Select size / आकार चुनें</label><select id="variant" required>${variants.map(v=>`<option value="${JCS.esc(v.id)}">${JCS.esc(v.label)} — ${v.price>0?JCS.money(v.price):"Request today's price"}</option>`).join("")}</select>`:""}
  <h2 id="shownPrice"></h2><p>Price last updated: ${p.priceUpdatedAt?new Date(p.priceUpdatedAt).toLocaleDateString("en-IN"):"Not updated"}</p>
  <p>${p.available?"Available":"Currently unavailable"}</p><label for="qty">Quantity</label><input id="qty" type="number" min="1" max="10000" value="1">
  <button id="add" class="btn primary" ${!p.available?"disabled":""}>Add to cart</button>
  <a id="wa" class="btn quiet" target="_blank" rel="noopener noreferrer">Request today's price on WhatsApp</a>
  <p class="hint">Delivery and additional delivery charges are confirmed after address review.</p></div></div>`;
  const selected=()=>variants.find(v=>v.id===document.querySelector("#variant")?.value);
  const qty=()=>Math.max(1,Math.min(10000,Math.floor(Number(document.querySelector("#qty").value)||1)));
  function refresh(){
   const v=selected(),price=v?Number(v.price):Number(p.price||0);
   document.querySelector("#shownPrice").textContent=(price>0?JCS.money(price):"Request today's price")+" / "+(v?.label||p.unit||"unit");
   const msg=`Namaste, I want ${name}${v?" ("+v.label+")":""}. Quantity: ${qty()}. Please confirm today's price and availability.`;
   document.querySelector("#wa").href="https://wa.me/919413074911?text="+encodeURIComponent(msg);
   updateProductSchema(p,name,desc,canonical,v);
  }
  document.querySelector("#variant")?.addEventListener("change",refresh);
  document.querySelector("#qty").addEventListener("input",refresh);refresh();
  document.querySelector("#add").onclick=()=>{
   const v=selected();if(variants.length&&!v){JCS.toast("Please select a size");return;}
   const c=JCS.cart(),existing=c.find(i=>i.slug===p.slug&&(i.variantId||"")===(v?.id||""));
   if(existing)existing.quantity+=qty();else c.push({slug:p.slug,quantity:qty(),...(v?{variantId:v.id,variantLabel:v.label}:{})});
   JCS.saveCart(c);JCS.toast("Added to cart");
  };
 }catch(e){root.textContent=e.message;}
});
function setMeta(name,content){
 let el=document.querySelector(`meta[name="${name}"]`);
 if(!el){el=document.createElement("meta");el.name=name;document.head.appendChild(el);}
 el.content=content;
}
function setCanonical(url){
 let el=document.querySelector('link[rel="canonical"]');
 if(!el){el=document.createElement("link");el.rel="canonical";document.head.appendChild(el);}
 el.href=url;
}
function setSchema(obj){
 let el=document.querySelector("#product-jsonld");
 if(!el){el=document.createElement("script");el.id="product-jsonld";el.type="application/ld+json";document.head.appendChild(el);}
 el.textContent=JSON.stringify(obj);
}
function updateProductSchema(p,name,desc,url,v){
 const price=v?Number(v.price):Number(p.price||0);
 setSchema({"@context":"https://schema.org","@type":"Product","name":name,"description":desc,"brand":{"@type":"Brand","name":p.brand||"Jaju Cement Suppliers"},"url":url,"image":p.image||undefined,"offers":{"@type":"Offer","priceCurrency":"INR","price":String(price),"availability":p.available?"https://schema.org/InStock":"https://schema.org/OutOfStock","name":v?.label||p.unit||"unit","url":url}});
}