const STORES={market:{name:'Zizou Market',who:'Homme',aud:'Homme',tag:'Montres & accessoires',suffix:''},jewellery:{name:'Zizou Jewellery',who:'Femme',aud:'Femme',tag:'Bijoux & accessoires',suffix:'_f'}};
const WILAYAS='Adrar,Chlef,Laghouat,Oum El Bouaghi,Batna,Béjaïa,Biskra,Béchar,Blida,Bouira,Tamanrasset,Tébessa,Tlemcen,Tiaret,Tizi Ouzou,Alger,Djelfa,Jijel,Sétif,Saïda,Skikda,Sidi Bel Abbès,Annaba,Guelma,Constantine,Médéa,Mostaganem,M’Sila,Mascara,Ouargla,Oran,El Bayadh,Illizi,Bordj Bou Arréridj,Boumerdès,El Tarf,Tindouf,Tissemsilt,El Oued,Khenchela,Souk Ahras,Tipaza,Mila,Aïn Defla,Naâma,Aïn Témouchent,Ghardaïa,Relizane,Timimoun,Bordj Badji Mokhtar,Ouled Djellal,Béni Abbès,In Salah,In Guezzam,Touggourt,Djanet,El M’Ghair,El Meniaa,Aflou,Barika,El Kantara,Bir El Ater,El Aricha,Ksar Chellala,Aïn Oussara,Messaad,Ksar El Boukhari,Bou Saâda,El Abiodh Sidi Cheikh'.split(',');
let P=[],C=[],S={},store='market',cart=[],fav=[];
const app=$('#app');
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
cart=read('zm_cart');fav=read('zm_fav');
const save=()=>{write('zm_cart',cart);badge()};
const badge=()=>document.querySelectorAll('.count').forEach(b=>b.textContent=cart.reduce((n,i)=>n+i.qty,0));
const ICON={truck:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',chat:'<path d="M4 20l1.500-4A8 8 0 1 1 8 18.500z"/>',help:'<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z"/>',cart:'<path d="M2 3h3l3 12h10l3-8H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const price=n=>n>0?da(n):'Prix sur demande';
const total=l=>l.some(i=>!(i.p.price>0))?'à confirmer':da(l.reduce((n,i)=>n+i.qty*i.p.price,0));
const money=n=>n>0?da(n):'Prix sur demande';
const ok=p=>p.available&&p.stock>0;
const byId=id=>P.find(p=>p.id===id);
const inStore=(p,s=store)=>p.audience===STORES[s].aud||p.audience==='Unisexe';
const storeOf=p=>p.audience==='Femme'?'jewellery':p.audience==='Homme'?'market':store;
const products=()=>P.filter(p=>inStore(p));
const cats=()=>C.filter(c=>products().some(p=>p.category_id===c.id));
const img=(src,alt)=>src?`<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`:'<span>Photo à venir</span>';
const insta=()=>/^https:\/\//.test(S.instagram||'')?S.instagram:'https://www.instagram.com/zizou.market/';
const card=p=>{const k=storeOf(p);return `<article class="card card--${k}"><button class="heart" data-fav="${esc(p.id)}" aria-label="Favori" aria-pressed="${fav.includes(p.id)}">♥</button><a href="#${k}/p-${esc(p.id)}"><div class="card__media">${img(p.images[0],p.name)}</div></a><div class="card__body"><a href="#${k}/p-${esc(p.id)}"><h3>${esc(p.name)}</h3><p class="price">${price(p.price)}</p><p class="avail ${ok(p)?'':'avail--no'}">${ok(p)?'Disponible':'Rupture de stock'}</p></a><button class="cartbtn" data-add="${esc(p.id)}" ${ok(p)?'':'disabled'}>${ok(p)?'Commander':'Rupture de stock'}</button></div></article>`};
const grid=l=>`<div class="grid-products">${l.map(card).join('')}</div>`;
const section=(t,l)=>l.length?`<section>${head(t)}${grid(l.slice(0,8))}</section>`:'';
const head=(t,sub,href)=>`<div class="head"><div><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</div>${href?`<a href="${href}">Voir tout →</a>`:''}</div>`;
// La rangée n'apparaît que si des produits sont cochés « Best Seller ».
const best=(l,href)=>{const b=l.filter(p=>p.is_best);return b.length?`<section class="best">${head('Nos Best Sellers','Les plus aimés par nos clients',href)}<div class="rail">${b.slice(0,4).map(card).join('')}</div></section>`:''};
const news=(l,href)=>{const n=l.filter(p=>p.is_new);return `<a class="banner" href="${href}"><div><h2>Nos Nouveautés</h2><p>Soyez parmi les premiers</p></div><span class="btn btn--ghost">Découvrir →</span></a>${n.length?`<div class="rail">${n.slice(0,4).map(card).join('')}</div>`:''}`};
const perks=()=>`<ul class="perks">${[['truck','Livraison dans<br>69 wilayas'],['chat','Commande via<br>WhatsApp'],['help','Service client<br>sur WhatsApp']].map(([i,t])=>`<li>${icon(i)}<span>${t}</span></li>`).join('')}</ul>`;
const text=(t,v)=>`<section><h1>${t}</h1><p style="white-space:pre-line">${esc(v||'Informations bientôt disponibles.')}</p></section>`;
const ART='assets/images/';
const HERO={market:['hero_homme_large','hero_homme_mobile'],jewellery:['hero_femme_large','hero_femme_mobile']};
const picture=(wide,small)=>`<picture><source media="(max-width:767px)" srcset="${ART}${small}.jpg"><img src="${ART}${wide}.jpg" alt=""></picture>`;
function toast(msg){
 const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span><button type="button" data-cart>Commander</button>`;t.hidden=false;
 clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,3500);
}
function add(p,variant=''){
 if(!p||!ok(p))return false;
 const i=cart.find(i=>i.id===p.id&&i.variant===variant);
 if(cart.filter(i=>i.id===p.id).reduce((n,i)=>n+i.qty,0)>=p.stock)return false;
 i?i.qty++:cart.push({id:p.id,variant,qty:1});save();return true;
}
function lines(){
 cart=cart.filter(i=>{const p=byId(i.id);return p&&ok(p)});
 const left={};cart.forEach(i=>{left[i.id]??=byId(i.id).stock;i.qty=Math.min(i.qty,left[i.id]);left[i.id]-=i.qty});
 cart=cart.filter(i=>i.qty>0);save();
 return cart.map(i=>({...i,p:byId(i.id)}));
}
function message(l,f){
 return ['Bonjour Zizou, je souhaite commander :','','*Produits*',
  ...l.map((i,k)=>`${k+1}. ${i.p.name}${i.variant?' ('+i.variant+')':''} [${STORES[storeOf(i.p)].name}]\n   Quantité : ${i.qty} | Prix : ${money(i.p.price)}${i.p.price>0?' | Total : '+da(i.qty*i.p.price):''}`),
  '',`*Total (hors livraison) :* ${total(l)}`,'','*Client*',
  `Nom : ${f.nom}`,`Téléphone : ${f.tel}`,`Wilaya : ${f.wilaya}`,`Commune : ${f.commune}`,`Livraison : ${f.livraison}`,`Remarques : ${f.notes||'aucune'}`].join('\n');
}
const digits=v=>v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s.-]/g,'');
function bindOrder(){
 const f=$('#order');
 $('#wilaya').insertAdjacentHTML('beforeend',WILAYAS.slice(0,58).map((w,i)=>`<option>${String(i+1).padStart(2,'0')} - ${w}</option>`).join(''));
 f.oninput=e=>{e.target.removeAttribute('aria-invalid');$('#note').textContent=''};
 f.onsubmit=e=>{e.preventDefault();
  const before=JSON.stringify(cart),l=lines(),num=(S.whatsapp||'').replace(/\D/g,''),note=$('#note');
  if(!l.length||JSON.stringify(cart)!==before){drawLines();note.textContent=l.length?'Le stock a changé, vérifiez votre commande.':'';return}
  const v=Object.fromEntries([...new FormData(f)].map(([k,x])=>[k,x.trim()]));v.tel=digits(v.tel||'');
  const bad=[['nom',v.nom,'Saisissez votre nom et prénom'],['tel',/^(0|\+213|00213)([567]\d{8}|[234]\d{7})$/.test(v.tel),'Saisissez un numéro valide, ex. 0550123456'],['wilaya',v.wilaya,'Choisissez votre wilaya'],['commune',v.commune,'Saisissez votre commune'],['livraison',v.livraison,'Choisissez le type de livraison']].filter(x=>!x[1]);
  f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
  if(bad.length){bad.forEach(([k])=>f.querySelectorAll(`[name=${k}]`).forEach(x=>x.setAttribute('aria-invalid','true')));note.textContent=bad[0][2];f.querySelector(`[name=${bad[0][0]}]`).focus();return}
  if(!num){note.textContent='La commande WhatsApp n’est pas encore configurée.';return}
  note.textContent='Envoyez le message dans WhatsApp : la commande n’est pas confirmée avant l’envoi.';
  const url=`https://wa.me/${num}?text=${encodeURIComponent(message(l,v))}`,w=window.open(url,'_blank');
  if(w)w.opener=null;else location.href=url};
 $('#cart').onclose=()=>{if(!$('#cart').open)document.body.style.overflow=''};
}
function landing(){
 const t=$('#app');
 t.innerHTML=`<section class="lhero">${picture('hero_accueil','hero_accueil_mobile')}<div><h1>L’élégance<br>n’a pas de genre</h1><p>Découvrez notre collection exclusive<br>de montres et bijoux</p><div class="choose"><a class="pill pill--m" href="#market"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M9 6.500 10 2h4l1 4.500M9 17.500l1 4.500h4l1-4.500M12 9v3h2"/></svg><span><b>Zizou Market</b>→ Homme</span></a><a class="pill pill--f" href="#jewellery"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4 5-10 11L2 9zM2 9h20M9 4 8 9l4 11 4-11-1-5"/></svg><span><b>Zizou Jewellery</b>→ Femme</span></a></div></div></section>
 ${perks()}
 <div class="brands"><a class="brand brand--m" href="#market"><img src="${ART}card_homme.jpg" alt=""><div><h2>Zizou Market</h2><p>Montres et accessoires pour homme</p><span class="btn btn--ghost">Découvrir →</span></div></a><a class="brand brand--f" href="#jewellery"><img src="${ART}05_womens_rose_gold_watch.jpg" alt=""><div><h2>Zizou Jewellery</h2><p>Bijoux et accessoires pour femme</p><span class="btn">Découvrir →</span></div></a></div>
 ${best(P,'#market/collection')}${news([],'#market/nouveautes')}`;
}
function home(){
 const s=STORES[store],all=products();
 const promo=`<a class="banner banner--${store}" href="#${store}/collection"><div><h2>${S.promo?esc(S.promo):'Une idée cadeau ?'}</h2><p>Découvrez toute la collection ${s.who.toLowerCase()}</p></div><span class="btn">Découvrir →</span></a>`;
 const fresh=all.filter(p=>p.is_new);
 app.innerHTML=`<section class="shero">${picture(...HERO[store])}<div><h1>${s.name}</h1><p>${store==='market'?'Montres & Accessoires':'Bijoux & Accessoires'}</p><div class="row"><a class="btn" href="#${store}/collection">Découvrir →</a><button type="button" class="btn btn--ghost" data-cart>Commander</button></div></div></section>
 <section id="categories">${head('Nos Catégories','',`#${store}/collection`)}${cats().length?`<div class="circles">${cats().map(c=>`<a href="#${store}/c-${esc(c.slug)}"><div>${img(all.find(p=>p.category_id===c.id&&p.images[0])?.images[0]||c.image,c.name)}</div>${esc(c.name.replace(/ (homme|femme)$/i,''))}</a>`).join('')}</div>`:'<p class="muted">Les catégories arrivent bientôt.</p>'}</section>
 ${best(all,`#${store}/collection`)}
 <section id="nouveautes">${head('Nouveautés','',`#${store}/collection`)}${fresh.length?`<div class="rail">${fresh.slice(0,8).map(card).join('')}</div>`:'<p class="muted">Les nouveautés arrivent bientôt.</p>'}</section>
 <section id="promo">${promo}${perks()}</section>
 `;
}
function collection(catId,favs){
 const s=STORES[store],all=products();
 app.innerHTML=`<section id="collection"><a class="back" href="#${store}">← ${s.name}</a>${head(favs?'Mes favoris':'La collection '+s.who.toLowerCase())}
  <input id="q" class="field" type="search" placeholder="Rechercher un produit" aria-label="Rechercher un produit">
  <div class="chips">${[{id:'',name:'Toutes'},...cats()].map(c=>`<button data-cat="${esc(c.id)}" aria-pressed="${c.id===catId}">${esc(c.name)}</button>`).join('')}</div>
  <div id="res"></div></section>`;
 let cat=catId;
 const run=()=>{const q=$('#q').value.trim().toLowerCase();
  const l=products().filter(p=>(p.name+' '+p.description).toLowerCase().includes(q)&&(!cat||p.category_id===cat)&&(!favs||fav.includes(p.id)));
  $('#res').innerHTML=l.length?grid(l):`<p class="muted">${all.length?'Aucun produit ne correspond.':'Les produits arrivent bientôt.'}</p>`};
 app.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;app.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===b));run()});
 $('#q').oninput=run;run();
}
function drawLines(){
 const l=lines(),box=$('#cart-lines');
 $('#order').hidden=!l.length;$('#empty').hidden=!!l.length;$('#shop').href=`#${store}/collection`;
 box.innerHTML=l.map((i,k)=>{const max=cart.filter(x=>x.id===i.id).reduce((n,x)=>n+x.qty,0)>=i.p.stock;
  return `<div class="oline">${img(i.p.images[0],i.p.name)}<div class="oinfo"><b dir="auto">${esc(i.p.name)}</b>${i.variant?`<small dir="auto">${esc(i.variant)}</small>`:''}<bdi class="oprice">${money(i.p.price)}</bdi>
  <span class="ostep"><button type="button" data-k="${k}" data-d="-1" aria-label="Diminuer" ${i.qty<2?'disabled':''}>−</button><span>${i.qty}</span><button type="button" data-k="${k}" data-d="1" aria-label="Augmenter" ${max?'disabled':''}>+</button></span>${max?'<small>Stock maximum atteint</small>':''}</div>
  <button type="button" class="odel" data-k="${k}" data-d="0" aria-label="Retirer">${icon('trash')}</button></div>`}).join('');
 $('#cart-sum').textContent=total(l);$('#delivery').textContent=S.delivery||'';
 box.querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=+b.dataset.k,d=+b.dataset.d,i=cart[k];
  if(!d)cart.splice(k,1);else if(d<0)i.qty--;else add(byId(i.id),i.variant);
  save();$('#note').textContent='';drawLines()});
}
function openCart(open){
 const d=$('#cart');
 if(!open){if(d.open)d.close();return}
 d.dataset.store=store;$('#toast').hidden=true;$('#note').textContent='';drawLines();
 if(!d.open)d.showModal();document.body.style.overflow='hidden';
}
function product(p){
 app.innerHTML=`<section class="product"><a class="back" href="#${store}">← ${STORES[store].name}</a>
 <div class="main card__media">${img(p.images[0],p.name)}</div>${p.images.length>1?`<div class="thumbs">${p.images.map((s,i)=>`<button data-img="${i}">${img(s,p.name)}</button>`).join('')}</div>`:''}
 <h1>${esc(p.name)}</h1><p class="price big">${price(p.price)}</p><p class="avail ${ok(p)?'':'avail--no'}">${ok(p)?'Disponible':'Rupture de stock'}</p><p style="white-space:pre-line">${esc(p.description)}</p>
 ${p.variants.length?`<label>Variante<select id="var" class="field">${p.variants.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>`:''}
 <div class="qty"><button id="less" aria-label="Diminuer">−</button><span id="n">1</span><button id="more" aria-label="Augmenter">+</button></div>
 <button class="btn" id="buy" ${ok(p)?'':'disabled'}>${ok(p)?'Commander maintenant':'Rupture de stock'}</button></section>
 ${section('Vous aimerez aussi',products().filter(x=>x.category_id===p.category_id&&x.id!==p.id))}`;
 let n=1;const put=()=>{let done=0;while(done<n&&add(p,$('#var')?.value||''))done++;return done};
 $('#less').onclick=()=>$('#n').textContent=n=Math.max(1,n-1);$('#more').onclick=()=>$('#n').textContent=n=Math.min(p.stock||1,n+1);
 $('#buy').onclick=()=>{if(!cart.some(i=>i.id===p.id&&i.variant===($('#var')?.value||'')))put();openCart(true)};
 app.querySelectorAll('[data-img]').forEach(b=>b.onclick=()=>app.querySelector('.main').innerHTML=img(p.images[b.dataset.img],p.name));
}
function setStore(s){
 store=s;try{localStorage.setItem('zm_store',s)}catch{}
}
function chrome(page){
 $('.switch').hidden=!STORES[page];document.querySelectorAll('.switch a').forEach(a=>a.classList.toggle('on',a.dataset.s===store));
 document.body.dataset.store=STORES[page]?store:'';document.body.dataset.page=STORES[page]?'store':page;
 document.querySelectorAll('.links [data-n]').forEach(a=>a.classList.toggle('on',a.dataset.n===page));
 document.querySelectorAll('[data-go]').forEach(a=>a.href='#'+store+(a.dataset.go?'/'+a.dataset.go:''));
}
function route(){
 $('#drawer').hidden=true;$('#menu').setAttribute('aria-expanded','false');$('#toast').hidden=true;openCart(false);
 let [a,b='']=(location.hash.slice(1)||'accueil').split('/');
 // Anciens liens (#panier, #c-…, #p-…)
 const wantCart=a==='panier'||a==='commander'||b==='commander';
 if(wantCart){if(!STORES[a])a='accueil';b='';history.replaceState(null,'','#'+a)}
 if(/^[cp]-/.test(a)){b=a;a=b.startsWith('p-')&&byId(b.slice(2))?storeOf(byId(b.slice(2))):b==='c-montres-femme'?'jewellery':store}
 let target;
 if(STORES[a]){
  const p=b.startsWith('p-')?byId(b.slice(2)):null;
  setStore(p&&!inStore(p,a)?storeOf(p):a);chrome(a);
  if(p){app.dataset.view='';product(p)}
  else if(b==='collection'||b==='favoris'||b.startsWith('c-')){app.dataset.view='';collection(b.startsWith('c-')?C.find(c=>c.slug===b.slice(2))?.id||'':'',b==='favoris');target=b==='favoris'?'favoris':'collection'}
  else{if(app.dataset.view!==store)home();app.dataset.view=store;target=b}
 }else{
  app.dataset.view='';chrome(a);
  if(a==='apropos')app.innerHTML=text('À propos',S.store_info||S.about);
  else if(a==='contact')app.innerHTML=text('Contact',[S.contact,S.whatsapp&&'WhatsApp : '+S.whatsapp,S.store_info,S.delivery].filter(Boolean).join('\n\n'))+`<section><a class="btn btn--ghost" href="${esc(insta())}">Instagram</a></section>`;
  else{chrome('accueil');landing();target=b}
 }
 if(wantCart)openCart(true);
 document.title=STORES[a]?STORES[store].name+' — '+STORES[store].who:'Zizou Market & Zizou Jewellery';
 document.querySelectorAll('.tabs a').forEach(t=>t.classList.toggle('on',t.dataset.go===(target||'')));
 const el=target&&document.getElementById(target);
 el?el.scrollIntoView():scrollTo(0,0);
}
async function init(){
 if(db){const r=await Promise.all([db.from('products').select('*').order('created_at',{ascending:false}),db.from('categories').select('*').order('sort'),db.from('settings').select('data').single()]);
  if(r.some(x=>x.error)){app.textContent='Impossible de charger la boutique. Actualisez la page.';return}
  P=r[0].data;C=r[1].data;S=r[2].data.data||{}}
 // Base encore vide : on affiche le catalogue local (catalogue.js).
 if(!P.length){if(!C.length)C=CATEGORIES;P=CATALOGUE.map(p=>({...p,category_id:C.find(c=>c.slug===p.slug)?.id}))}
 try{if(STORES[localStorage.getItem('zm_store')])store=localStorage.getItem('zm_store')}catch{}
 const out=(h,t)=>`<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
 $('footer').innerHTML=`<div class="foot" ><div><div class="fbrand"><img src="logo.png" alt=""><h2 dir="ltr">Zizou Market &amp; Jewellery</h2></div><p>Montres, bijoux et accessoires pour homme et femme. Commandez facilement via WhatsApp.</p></div>
 <nav><h3>Liens rapides</h3><a href="#accueil">Accueil</a><a data-go="collection" href="#market/collection">Produits</a><a href="#contact">Contact</a></nav>
 <nav><h3>Suivez-nous</h3>${out('https://www.instagram.com/zizou.market/','Instagram Market')}${out('https://www.instagram.com/zizou_jewellery/','Instagram Jewellery')}${out('https://www.facebook.com/832827169907410','Facebook')}${out('https://www.tiktok.com/@zizou_jewellert','TikTok')}</nav></div>
 <p class="copy">© 2027 hadeel_dev. Tous droits réservés.</p>`;
 $('#menu').onclick=()=>{const n=$('#drawer');n.hidden=!n.hidden;$('#menu').setAttribute('aria-expanded',!n.hidden)};
 document.onclick=e=>{
  if(e.target.closest('[data-cart]'))openCart(true);else if(e.target.closest('[data-close]')||e.target.id==='cart')openCart(false);
 const a=e.target.closest('[data-add]'),h=e.target.closest('[data-fav]'),link=e.target.closest('a[href^="#"]');
  if(a){const p=byId(a.dataset.add);if(p.variants.length)location.hash=`${store}/p-${p.id}`;else{if(!cart.some(i=>i.id===p.id))add(p);openCart(true)}}
  if(h){const id=h.dataset.fav;fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];write('zm_fav',fav);document.querySelectorAll('[data-fav]').forEach(b=>b.setAttribute('aria-pressed',fav.includes(b.dataset.fav)))}
  // Un lien vers l'ancre déjà active ne déclenche pas hashchange.
  if(link&&link.getAttribute('href')===location.hash&&location.hash){e.preventDefault();route()}};
 bindOrder();lines();badge();onhashchange=route;route();
}
init();
