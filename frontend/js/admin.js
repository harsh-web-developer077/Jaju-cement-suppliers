const $=s=>document.querySelector(s);
let tok=localStorage.getItem("jcs_admin");
document.addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="a"){e.preventDefault();location.href="/admin.html";}});
const API_BASE="https://jcs-backend-e3hs.onrender.com/api";
async function req(url,opt={}){
 let r=await fetch(API_BASE+url,{...opt,headers:{"Content-Type":"application/json",Authorization:"Bearer "+tok,...opt.headers}});
 let d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||"Request failed");return d;
}
$("#loginBtn").onclick=async()=>{
 try{
  let r=await fetch(API_BASE+"/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:$("#email").value,password:$("#password").value})});
  let d=await r.json();if(!r.ok)throw Error(d.message);tok=d.token;localStorage.setItem("jcs_admin",tok);await init();
 }catch(e){$("#loginMsg").textContent=e.message;}
};
$("#logout").onclick=()=>{localStorage.removeItem("jcs_admin");location.reload();};
$("#cancelProduct").onclick=()=>{$("#productForm").hidden=true;$("#productForm").reset();};
async function init(){
 try{
  let d=await req("/admin/overview");$("#login").hidden=true;$("#dashboard").hidden=false;
  $("#stats").innerHTML=Object.entries(d.stats).map(([k,v])=>`<div class="stat"><b>${v}</b><br>${k}</div>`).join("");
  await Promise.all([loadProducts(),loadOrders(),loadOffers(),loadSettings()]);
 }catch(e){localStorage.removeItem("jcs_admin");tok=null;$("#login").hidden=false;$("#dashboard").hidden=true;$("#loginMsg").textContent=e.message;}
}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>["products","orders","offers","delivery","portfolio"].forEach(id=>$("#"+id).hidden=id!==b.dataset.tab));
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function parseVariants(text){
 return text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{
  let m=line.match(/^(.+?)\s*=\s*(\d+(?:\.\d{1,2})?)$/);
  if(!m)throw Error("Invalid size line: "+line+". Use format 25 kg = 350");
  let label=m[1].trim(),id=label.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  return {id,label,price:Number(m[2])};
 });
}
async function loadProducts(){
 let {products}=await req("/admin/products");
 $("#productRows").innerHTML=`<div class="tablewrap"><table><tr><th>Product</th><th>Prices</th><th>Availability</th><th>Action</th></tr>${products.map(p=>`<tr><td>${esc(p.name.en)}</td><td>${p.variants?.length?p.variants.map(v=>`${esc(v.label)}: ₹${v.price}`).join("<br>"):`₹${p.price} / ${esc(p.unit)}`}</td><td>${p.available?"Available":"Unavailable"}</td><td><button data-edit="${p._id}">Edit</button> <button data-del="${p._id}">Delete</button></td></tr>`).join("")}</table></div>`;
 $("#productRows").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(products.find(p=>p._id===b.dataset.edit)));
 $("#productRows").querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(confirm("Delete product?")){await req("/admin/products/"+b.dataset.del,{method:"DELETE"});await loadProducts();}});
}
function edit(p){
 let f=$("#productForm");f.hidden=false;f.elements.id.value=p?._id||"";
 f.elements.slug.value=p?.slug||"";f.elements.nameEn.value=p?.name?.en||"";f.elements.nameHi.value=p?.name?.hi||"";
 f.elements.catEn.value=p?.category?.en||"";f.elements.catHi.value=p?.category?.hi||"";
 f.elements.brand.value=p?.brand||"";f.elements.descEn.value=p?.description?.en||"";
 f.elements.descHi.value=p?.description?.hi||"";f.elements.image.value=p?.image||"";
 f.elements.price.value=p?.price||0;f.elements.variantsText.value=(p?.variants||[]).map(v=>`${v.label} = ${v.price}`).join("\n");
 f.elements.unit.value=p?.unit||"bag";f.elements.available.checked=p?.available??true;f.elements.featured.checked=p?.featured??false;
 f.scrollIntoView({behavior:"smooth",block:"start"});
}
$("#addProduct").onclick=()=>edit(null);
$("#productForm").onsubmit=async e=>{
 e.preventDefault();let f=e.currentTarget,id=f.elements.id.value;
 try{
  let variants=parseVariants(f.elements.variantsText.value);
  let b={slug:f.elements.slug.value,name:{en:f.elements.nameEn.value,hi:f.elements.nameHi.value},
   category:{en:f.elements.catEn.value,hi:f.elements.catHi.value},brand:f.elements.brand.value,
   description:{en:f.elements.descEn.value,hi:f.elements.descHi.value},image:f.elements.image.value,
   price:+f.elements.price.value,variants,unit:f.elements.unit.value,
   available:f.elements.available.checked,featured:f.elements.featured.checked};
  await req("/admin/products"+(id?"/"+id:""),{method:id?"PUT":"POST",body:JSON.stringify(b)});
  f.hidden=true;f.reset();await loadProducts();alert("Product saved");
 }catch(x){alert(x.message);}
};
async function loadOrders(){
 let {orders}=await req("/admin/orders");
 $("#orderRows").innerHTML=`<div class="tablewrap"><table><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr>${orders.map(o=>`<tr><td>${esc(o.orderNumber)}</td><td>${esc(o.customer.name)}<br>${esc(o.customer.phone)}</td><td>${o.items.map(i=>`${esc(i.name.en)} ${i.variantLabel?"("+esc(i.variantLabel)+")":""} × ${i.quantity} @ ₹${i.unitPriceSnapshot}`).join("<br>")}</td><td>₹${o.total}</td><td>${esc(o.status)}</td><td><select data-order="${o._id}">${["received","confirmed","preparing","out_for_delivery","completed","cancelled"].map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join("")}</table></div>`;
 $("#orderRows").querySelectorAll("[data-order]").forEach(x=>x.onchange=async()=>{try{await req("/admin/orders/"+x.dataset.order,{method:"PUT",body:JSON.stringify({status:x.value})});}catch(e){alert(e.message);}});
}
async function loadOffers(){
 let {offers}=await req("/admin/offers");
 $("#offerRows").innerHTML=offers.map(o=>`<p>${esc(o.title.en)} — ${o.active?"Active":"Inactive"} <button data-offer="${o._id}">Delete</button></p>`).join("");
 $("#offerRows").querySelectorAll("[data-offer]").forEach(b=>b.onclick=async()=>{await req("/admin/offers/"+b.dataset.offer,{method:"DELETE"});loadOffers();});
}
$("#offerForm").onsubmit=async e=>{
 e.preventDefault();let f=e.currentTarget;
 try{await req("/admin/offers",{method:"POST",body:JSON.stringify({title:{en:f.elements.titleEn.value,hi:f.elements.titleHi.value},description:{en:f.elements.descEn.value,hi:f.elements.descHi.value},image:f.elements.image.value,active:f.elements.active.checked})});f.reset();await loadOffers();}
 catch(x){alert(x.message);}
};
async function loadSettings(){
 let {settings}=await req("/admin/settings"),d=settings.delivery||{},p=settings.portfolio||{};
 $("#deliveryForm").elements.baseFee.value=d.baseFee||0;$("#deliveryForm").elements.perKmFee.value=d.perKmFee||0;$("#deliveryForm").elements.freeAbove.value=d.freeAbove||0;
 $("#portfolioForm").elements.storyEn.value=p.storyEn||"";$("#portfolioForm").elements.storyHi.value=p.storyHi||"";
 $("#portfolioForm").elements.owner.value=p.owner||"";$("#portfolioForm").elements.partner.value=p.partner||"";
}
$("#deliveryForm").onsubmit=async e=>{
 e.preventDefault();let f=e.currentTarget;
 try{await req("/admin/settings/delivery",{method:"PUT",body:JSON.stringify({value:{baseFee:+f.elements.baseFee.value,perKmFee:+f.elements.perKmFee.value,freeAbove:+f.elements.freeAbove.value}})});$("#deliveryMsg").textContent="Saved";}
 catch(x){$("#deliveryMsg").textContent=x.message;}
};
$("#portfolioForm").onsubmit=async e=>{
 e.preventDefault();let f=e.currentTarget;
 try{await req("/admin/settings/portfolio",{method:"PUT",body:JSON.stringify({value:{storyEn:f.elements.storyEn.value,storyHi:f.elements.storyHi.value,owner:f.elements.owner.value,partner:f.elements.partner.value}})});alert("Saved");}
 catch(x){alert(x.message);}
};
if(tok)init();