const MENU=[
{id:1,name:"Chicken Biryani",cat:"Biryani",price:249,rate:4.6,veg:false,e:"🍛",d:"Basmati rice slow-cooked with spiced chicken and herbs."},
{id:2,name:"Veg Dum Biryani",cat:"Biryani",price:199,rate:4.3,veg:true,e:"🍚",d:"Seasonal vegetables layered with saffron rice."},
{id:3,name:"Masala Dosa",cat:"Tiffin",price:99,rate:4.7,veg:true,e:"🥞",d:"Crisp dosa with potato masala, sambar and chutneys."},
{id:4,name:"Idli Vada Combo",cat:"Tiffin",price:89,rate:4.5,veg:true,e:"🍘",d:"Two idlis and a vada with sambar and coconut chutney."},
{id:5,name:"Paneer Butter Masala",cat:"Curries",price:229,rate:4.4,veg:true,e:"🍲",d:"Soft paneer in a rich tomato and butter gravy."},
{id:6,name:"Butter Chicken",cat:"Curries",price:279,rate:4.6,veg:false,e:"🍗",d:"Tandoori chicken simmered in creamy tomato gravy."},
{id:7,name:"Garlic Naan",cat:"Breads",price:49,rate:4.2,veg:true,e:"🫓",d:"Tandoor-baked naan brushed with garlic butter."},
{id:8,name:"Chicken 65",cat:"Starters",price:179,rate:4.5,veg:false,e:"🍤",d:"Crispy, spicy fried chicken bites with curry leaves."},
{id:9,name:"Gobi Manchurian",cat:"Starters",price:149,rate:4.1,veg:true,e:"🥦",d:"Fried cauliflower tossed in a tangy Indo-Chinese sauce."},
{id:10,name:"Veg Thali",cat:"Meals",price:179,rate:4.4,veg:true,e:"🍱",d:"Rice, two curries, dal, roti, curd and a sweet."},
{id:11,name:"Gulab Jamun",cat:"Desserts",price:79,rate:4.8,veg:true,e:"🍩",d:"Warm milk dumplings soaked in cardamom syrup."},
{id:12,name:"Filter Coffee",cat:"Drinks",price:49,rate:4.6,veg:true,e:"☕",d:"Strong decoction coffee, served hot and frothy."}
];
const FEE=30,FREE_OVER=499,GST=0.05;
const $=s=>document.querySelector(s);
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
let cart={},cat="All",view="cart";
try{cart=JSON.parse(localStorage.getItem("tf-cart")||"{}")}catch(e){cart={}}
const save=()=>{try{localStorage.setItem("tf-cart",JSON.stringify(cart))}catch(e){}};

/* ---- menu ---- */
function renderChips(){
  const cats=["All",...new Set(MENU.map(m=>m.cat))];
  $("#chips").innerHTML=cats.map(c=>`<button class="chip" aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join("");
}
function renderMenu(){
  const q=$("#q").value.trim().toLowerCase(),s=$("#sort").value;
  let list=MENU.filter(m=>(cat==="All"||m.cat===cat)&&(m.name.toLowerCase().includes(q)||m.cat.toLowerCase().includes(q)));
  if(s==="low")list.sort((a,b)=>a.price-b.price);
  if(s==="high")list.sort((a,b)=>b.price-a.price);
  if(s==="rate")list.sort((a,b)=>b.rate-a.rate);
  $("#grid").innerHTML=list.length?list.map(m=>`
  <article class="card"><div class="art" aria-hidden="true">${m.e}</div>
  <div class="body"><div class="row"><h3>${m.name}</h3><span class="veg ${m.veg?"":"non"}" title="${m.veg?"Veg":"Non-veg"}"></span></div>
  <p class="desc">${m.d}</p><div class="meta">★ ${m.rate} · ${m.cat}</div>
  <div class="row"><span class="price">${inr(m.price)}</span>
  ${cart[m.id]?qtyHTML(m.id):`<button class="add" data-add="${m.id}">Add to cart</button>`}</div></div></article>`).join("")
  :`<p class="empty">No dishes match your search. Try a different word or category.</p>`;
}
const qtyHTML=id=>`<div class="qty"><button data-dec="${id}" aria-label="Remove one">−</button><span>${cart[id]}</span><button data-inc="${id}" aria-label="Add one">+</button></div>`;

/* ---- cart ---- */
const items=()=>Object.keys(cart).map(id=>({...MENU.find(m=>m.id==id),q:cart[id]}));
function totals(){
  const sub=items().reduce((t,i)=>t+i.price*i.q,0);
  const fee=sub===0||sub>=FREE_OVER?0:FEE,tax=sub*GST;
  return{sub,fee,tax,total:sub+fee+tax};
}
function change(id,d){
  cart[id]=(cart[id]||0)+d;
  if(cart[id]<=0)delete cart[id];
  save();renderMenu();update();
}
function update(){
  $("#count").textContent=Object.values(cart).reduce((a,b)=>a+b,0);
  if($("#drawer").classList.contains("on"))drawer();
}
function sums(t){return`<div class="sum"><span>Subtotal</span><span>${inr(t.sub)}</span></div>
<div class="sum"><span>Delivery ${t.fee===0?"(free over "+inr(FREE_OVER)+")":""}</span><span>${t.fee?inr(t.fee):"Free"}</span></div>
<div class="sum"><span>GST (5%)</span><span>${inr(t.tax)}</span></div>
<div class="sum total"><span>Total</span><span>${inr(t.total)}</span></div>`}
function stepper(n){return`<ol class="steps">${["Cart","Details","Done"].map((s,i)=>`<li class="${i<=n?"on":""}">${s}</li>`).join("")}</ol>`}

function drawer(){
  const b=$("#dBody"),f=$("#dFoot"),t=totals(),list=items();
  if(view==="cart"){
    $("#dTitle").textContent="Your cart";
    b.innerHTML=stepper(0)+(list.length?list.map(i=>`<div class="line"><div>${i.e} ${i.name}<small>${inr(i.price)} each</small></div>${qtyHTML(i.id)}</div>`).join(""):`<p class="empty">Your cart is empty. Add a dish to get started.</p>`);
    f.innerHTML=list.length?sums(t)+`<button class="primary" id="toCheckout">Continue to checkout</button>`:"";
  }else if(view==="checkout"){
    $("#dTitle").textContent="Delivery details";
    b.innerHTML=stepper(1)+`<button class="link" id="back">← Back to cart</button>
    <form id="form" novalidate>
    <label for="fn">Full name</label><input class="field" id="fn" autocomplete="name"><p class="err" id="e-fn"></p>
    <label for="ph">Phone (10 digits)</label><input class="field" id="ph" inputmode="numeric" maxlength="10" autocomplete="tel"><p class="err" id="e-ph"></p>
    <label for="ad">Delivery address</label><textarea class="field" id="ad" autocomplete="street-address"></textarea><p class="err" id="e-ad"></p>
    <label>Payment</label><div class="pay">
    <label><input type="radio" name="pay" value="UPI" checked> UPI</label>
    <label><input type="radio" name="pay" value="Card"> Card</label>
    <label><input type="radio" name="pay" value="Cash"> Cash on delivery</label></div></form>`;
    f.innerHTML=sums(t)+`<button class="primary" id="place">Place order · ${inr(t.total)}</button>`;
  }else{
    $("#dTitle").textContent="Order placed";
    b.innerHTML=stepper(2)+`<div class="done"><div class="big">🎉</div><h2>Thank you, <span id="who"></span>!</h2>
    <p>Order <strong id="oid"></strong> is being prepared. Estimated arrival: 30–40 minutes.</p></div>`;
    $("#who").textContent=window._name;$("#oid").textContent=window._oid;
    f.innerHTML=`<button class="primary" id="again">Order more</button>`;
  }
}
function validate(){
  const v={fn:$("#fn").value.trim(),ph:$("#ph").value.trim(),ad:$("#ad").value.trim()};
  const e={
    fn:v.fn.length<2?"Enter your full name.":"",
    ph:/^[6-9]\d{9}$/.test(v.ph)?"":"Enter a valid 10-digit mobile number.",
    ad:v.ad.length<10?"Enter a complete address (at least 10 characters).":""};
  for(const k in e){$("#e-"+k).textContent=e[k];$("#"+k).setAttribute("aria-invalid",e[k]?"true":"false")}
  return{ok:!Object.values(e).some(Boolean),v};
}
function open(on){
  $("#drawer").classList.toggle("on",on);$("#scrim").classList.toggle("on",on);
  $("#drawer").setAttribute("aria-hidden",!on);
  document.body.style.overflow=on?"hidden":"";
  if(on){if(view==="done")view="cart";drawer()}
}

/* ---- events ---- */
document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.dataset.add)change(+t.dataset.add,1);
  else if(t.dataset.inc)change(+t.dataset.inc,1);
  else if(t.dataset.dec)change(+t.dataset.dec,-1);
  else if(t.dataset.c){cat=t.dataset.c;renderChips();renderMenu()}
  else if(t.id==="openCart")open(true);
  else if(t.id==="closeCart")open(false);
  else if(t.id==="toCheckout"){view="checkout";drawer()}
  else if(t.id==="back"){view="cart";drawer()}
  else if(t.id==="place"){
    const r=validate();if(!r.ok)return;
    window._name=r.v.fn.split(" ")[0];window._oid="#TE"+Math.floor(10000+Math.random()*90000);
    cart={};save();view="done";renderMenu();update();drawer();
  }
  else if(t.id==="again"){view="cart";open(false)}
  else if(t.id==="theme"){
    const r=document.documentElement,dark=getComputedStyle(r).colorScheme==="dark";
    r.dataset.theme=dark?"light":"dark";
  }
});
$("#scrim").onclick=()=>open(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape")open(false)});
$("#q").oninput=renderMenu;$("#sort").onchange=renderMenu;

renderChips();renderMenu();update();
