document.addEventListener("DOMContentLoaded",async()=>{
 if(!JCS.token()){location.href="/login.html";return;}
 const cart=JCS.cart(),summary=document.querySelector("#summary");
 if(!cart.length){summary.textContent="Cart is empty";return;}
 try{
  const products=(await JCS.api("/products")).products;
  const items=cart.map(c=>{const p=products.find(x=>x.slug===c.slug);if(!p)return null;const v=(p.variants||[]).find(x=>x.id===c.variantId);return {...p,quantity:c.quantity,variant:v};}).filter(Boolean);
  const invalid=items.find(p=>p.variants?.length&&!p.variant);
  if(invalid){summary.textContent=`Please return to ${invalid.name.en} and select a size before checkout.`;return;}
  summary.innerHTML=items.map(p=>{const price=p.variant?Number(p.variant.price):Number(p.price||0);return `<p>${JCS.esc(p.name.en)} ${p.variant?`(${JCS.esc(p.variant.label)})`:""} × ${p.quantity} — ${JCS.money(price*p.quantity)}</p>`;}).join("");
  document.querySelector("#checkout").addEventListener("submit",async e=>{
   e.preventDefault();const f=new FormData(e.currentTarget),m=document.querySelector("#msg");
   try{
    const d=await JCS.api("/orders",{method:"POST",body:JSON.stringify({
     items:items.map(p=>({slug:p.slug,quantity:p.quantity,...(p.variant?{variantId:p.variant.id}:{})})),
     customer:{name:f.get("name"),phone:f.get("phone")},
     address:{line1:f.get("line1"),area:f.get("area"),city:f.get("city"),pincode:f.get("pincode"),
      lat:f.get("lat")?+f.get("lat"):undefined,lng:f.get("lng")?+f.get("lng"):undefined,manualReview:f.get("manualReview")==="on"},
     paymentMethod:f.get("paymentMethod"),notes:f.get("notes")
    })});
    JCS.saveCart([]);m.textContent=`Order ${d.order.orderNumber} placed. Total: ${JCS.money(d.order.total)}. We will confirm delivery.`;
   }catch(x){m.textContent=x.message;}
  });
 }catch(e){summary.textContent=e.message;}
});