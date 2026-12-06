document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.querySelector("#orders");
 if(!JCS.token()){location.href="/login.html";return;}
 try{
  const {orders}=await JCS.api("/orders/mine");
  root.innerHTML=orders.map(o=>`<article class="panel"><b>${JCS.esc(o.orderNumber)}</b> · ${JCS.esc(o.status)}
   <p>${new Date(o.createdAt).toLocaleString("en-IN")}</p>
   ${o.items.map(i=>`<p>${JCS.esc(i.name.en)} ${i.variantLabel?`(${JCS.esc(i.variantLabel)})`:""} × ${i.quantity} — ${JCS.money(i.lineTotal)}</p>`).join("")}
   <hr><b>Total ${JCS.money(o.total)}</b></article>`).join("")||"No orders yet";
 }catch(e){root.textContent=e.message;}
});