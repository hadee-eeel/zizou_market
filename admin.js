const app=$('#app');
let P=[],C=[],S={},tab='apercu',shop='';
const SHOPS=[['Homme','Zizou Market — Homme'],['Femme','Zizou Jewellery — Femme'],['Unisexe','Les deux boutiques']];
const shopName=a=>SHOPS.find(s=>s[0]===a)?.[1]||a;
const fail=e=>{if(e){alert('Erreur : '+e.message);throw e}};
const input=(n,t,v='',type='text')=>`<label>${t}<input class="field" name="${n}" type="${type}" value="${esc(v)}" ${['name','price','stock','slug'].includes(n)?'required':''} ${type==='number'?'min="0" step="1"':''}></label>`;
const area=(n,t,v)=>`<label>${t}<textarea class="field" name="${n}">${esc(v)}</textarea></label>`;
const check=(n,t,v)=>`<label><input type="checkbox" name="${n}" ${v?'checked':''}> ${t}</label>`;
const files=(n,t,m='')=>`<label>${t}<input class="field" type="file" name="${n}" accept="image/*" ${m}></label>`;
// Aperçu avant enregistrement : rien n'est envoyé tant que le formulaire n'est pas validé.
function picker(box,current,multiple){
 let slots=current.map(url=>({url,file:null,preview:'',removed:false}));
 const free=x=>{if(x.preview)URL.revokeObjectURL(x.preview);x.preview='';x.file=null};
 const accept=f=>f&&f.type.startsWith('image/');
 const set=(x,f)=>{free(x);x.file=f;x.preview=URL.createObjectURL(f);x.removed=false};
 const choose=(cb,many)=>{const i=box.querySelector('[data-file]');i.value='';i.multiple=many;i.onchange=()=>{const all=[...i.files],good=all.filter(accept);if(good.length<all.length)alert('Seules les images sont acceptées.');if(good.length)cb(good);draw()};i.click()};
 function draw(){
  box.querySelector('[data-thumbs]').innerHTML=slots.map((x,k)=>`<figure class="${x.removed?'removed':''}"><img src="${esc(x.preview||x.url)}" alt="Aperçu"><figcaption>${x.removed?'Sera retirée':x.file?(x.url?'Nouvelle image (remplace l’actuelle)':'Nouvelle image'):'Image actuelle'}</figcaption>
   <div>${x.removed?`<button type="button" data-undo="${k}">Restaurer</button>`:`<button type="button" data-change="${k}">Changer</button><button type="button" data-remove="${k}">${x.file?(x.url?'Annuler':'Retirer'):'Retirer'}</button>`}</div></figure>`).join('');
  box.querySelector('[data-add-img]').hidden=!multiple&&slots.length>0;
  box.querySelectorAll('[data-thumbs] img').forEach(i=>i.onerror=()=>{i.alt='Image illisible : choisissez un fichier JPG ou PNG'});
  box.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>choose(f=>set(slots[b.dataset.change],f[0]),false));
  box.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const x=slots[b.dataset.remove];if(x.file){free(x);if(!x.url)slots.splice(b.dataset.remove,1)}else x.removed=true;draw()});
  box.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{slots[b.dataset.undo].removed=false;draw()});
 }
 box.innerHTML=`<div data-thumbs class="thumbs-admin"></div><button type="button" class="btn btn--ghost" data-add-img>${multiple?'+ Choisir des images':'+ Choisir une image'}</button><input type="file" accept="image/*" data-file hidden>`;
 box.querySelector('[data-add-img]').onclick=()=>choose(f=>(multiple?f:f.slice(0,1)).forEach(file=>{const x={url:'',file:null,preview:'',removed:false};set(x,file);slots.push(x)}),multiple);
 draw();
 return{
  // Envoie les nouveaux fichiers et renvoie la liste finale des adresses.
  async commit(sent){const out=[];for(const x of slots){if(x.removed)continue;if(x.file){const u=await upload(x.file);sent.push(u);out.push(u)}else out.push(x.url)}return out},
  free(){slots.forEach(x=>x.preview&&URL.revokeObjectURL(x.preview))}
 };
}
// Si l'enregistrement échoue, on retire les fichiers tout juste envoyés.
const discard=urls=>urls.length&&db.storage.from('media').remove(urls.map(u=>u.split('/').pop()));
async function upload(file){
 const bmp=await createImageBitmap(file),k=Math.min(1,1400/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');
 c.width=bmp.width*k;c.height=bmp.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82)),path=crypto.randomUUID()+'.jpg';
 fail((await db.storage.from('media').upload(path,blob,{contentType:'image/jpeg'})).error);
 return db.storage.from('media').getPublicUrl(path).data.publicUrl;
}
function onSubmit(fn){const f=$('#f');f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button[type=submit]');b.disabled=true;const label=b.textContent;b.textContent='Enregistrement…';try{await fn(new FormData(f),f);await load()}catch(err){if(!err.code)alert(err.message);b.disabled=false;b.textContent=label}}}
function login(){
 app.innerHTML=`<form id="f" class="panel-adm login"><img src="logo.png" alt="Zizou Market"><h1>Connexion</h1>${input('email','E-mail','','email')}${input('password','Mot de passe','','password')}<button type="submit" class="btn">Se connecter</button></form>`;
 $('#f').onsubmit=async e=>{e.preventDefault();const {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));error?alert('Identifiants refusés.'):start()};
}
async function load(){
 const r=await Promise.all([db.from('products').select('*').order('updated_at',{ascending:false}),db.from('categories').select('*').order('sort'),db.from('settings').select('data').single()]);
 r.forEach(x=>fail(x.error));P=r[0].data;C=r[1].data;S=r[2].data.data;render();
}
const NAV=[['apercu','Aperçu','<path d="m3 11 9-8 9 8v10H3z"/>'],['produits','Produits','<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>'],['categories','Catégories','<path d="M3 6h7l2 3h9v11H3z"/>'],['boutique','Accueil et boutique','<path d="M4 4h16v16H4zM4 10h16"/>']];
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const money=n=>n>0?da(n):'Prix sur demande';
const thumb=src=>src?`<img src="${esc(src)}" alt="">`:'<span class="noimg">—</span>';
function render(){
 app.innerHTML=`<div class="adm"><aside><img src="logo.png" alt="Zizou Market">${NAV.map(([k,t,i])=>`<button type="button" data-t="${k}" aria-pressed="${k===tab}">${svg(i)}<span>${t}</span></button>`).join('')}<button type="button" id="out">${svg('<path d="M14 4H4v16h10M10 12h11m-4-4 4 4-4 4"/>')}<span>Déconnexion</span></button></aside><div id="v"></div></div>`;
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
 $('#out').onclick=async()=>{await db.auth.signOut();login()};
 const v=$('#v');
 if(tab==='apercu'){const n=P.filter(p=>p.available&&p.stock>0),low=n.filter(p=>p.stock<=3).length;
  v.innerHTML=`<h1>Aperçu</h1><div class="stats">${[[P.length,'Produits'],[n.length,'Disponibles'],[low,'Stock faible'],[C.length,'Catégories'],[P.filter(p=>p.audience!=='Femme').length,'Zizou Market'],[P.filter(p=>p.audience!=='Homme').length,'Zizou Jewellery']].map(([x,t])=>`<p><b>${x}</b>${t}</p>`).join('')}</div>
  <div class="panel-adm"><h3>Produits récents</h3>${P.slice(0,5).map(p=>`<div class="item">${thumb(p.images[0])}<div>${esc(p.name)}<p class="price">${money(p.price)}</p></div></div>`).join('')||'<p class="muted">Aucun produit.</p>'}<button type="button" class="btn" id="all">Gérer les produits</button></div>`;
  $('#all').onclick=()=>{tab='produits';render()}}
 else if(tab==='boutique'){
  const A=[['delivery','Informations de livraison'],['store_info','Informations boutique']];
  v.innerHTML=`<h1>Accueil et boutique</h1><form id="f" class="panel-adm">${input('promo','Texte promotionnel',S.promo)}${input('whatsapp','Numéro WhatsApp (format international, ex. 213550123456)',S.whatsapp,'tel')}${input('instagram','Lien Instagram (https://…)',S.instagram,'url')}${A.map(([k,t])=>area(k,t,S[k])).join('')}<button type="submit" class="btn">Enregistrer</button></form>`;
  onSubmit(async d=>{const data={...S};['promo','whatsapp','instagram',...A.map(a=>a[0])].forEach(k=>data[k]=d.get(k).trim());fail((await db.from('settings').update({data}).eq('id',1)).error);alert('Enregistré')});
 } else crud(v,tab==='produits'?'products':'categories');
}
function crud(v,table){
 const prod=table==='products',L=prod?P.filter(p=>!shop||p.audience===shop||p.audience==='Unisexe'):C;
 v.innerHTML=`<div class="head"><h1>${prod?'Produits':'Catégories'}</h1><button type="button" class="btn" id="new">+ Ajouter</button></div>${prod?`<label>Boutique<select class="field" id="shop"><option value="">Tous les produits</option>${SHOPS.slice(0,2).map(([a,t])=>`<option value="${a}" ${a===shop?'selected':''}>${t}</option>`).join('')}</select></label>`:''}${L.map((x,i)=>`<div class="item">${thumb(prod?x.images?.[0]:x.image)}<div><b>${esc(x.name)}</b>${prod?`<p class="muted">${shopName(x.audience)}</p><p><span class="price">${money(x.price)}</span> · stock ${x.stock}</p>`:''}</div><div class="actions"><button type="button" class="btn btn--ghost" data-e="${i}">Modifier</button><button type="button" class="btn danger" data-x="${i}">Supprimer</button></div></div>`).join('')||'<p class="muted">Rien pour le moment.</p>'}`;
 const edit=(x={})=>{
  const fieldset=(t,html)=>`<fieldset><legend>${t}</legend>${html}</fieldset>`;
  v.innerHTML=`<h1>${x.id?'Modifier':'Ajouter'} ${prod?'un produit':'une catégorie'}</h1><form id="f">${prod?
   fieldset('Images',`<div id="pics"></div>`)+
   fieldset('Informations',`${input('name','Nom du produit',x.name)}${area('description','Description',x.description)}<div class="two">${input('price','Prix (DA)',x.price,'number')}${input('stock','Stock',x.stock??0,'number')}</div>`)+
   fieldset('Classement',`<label>Boutique<select class="field" name="audience" required><option value="">Choisir la boutique…</option>${SHOPS.map(([a,t])=>`<option value="${a}" ${a===x.audience?'selected':''}>${t}</option>`).join('')}</select></label>
   <label>Catégorie<select class="field" name="category_id" required>${C.map(c=>`<option value="${c.id}" ${c.id===x.category_id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
   ${input('variants','Variantes (facultatif, séparées par des virgules)',x.variants?.join(', '))}<div class="checks">${check('available','Disponible',x.available??true)}${check('is_best','Best Seller',x.is_best)}${check('is_new','Nouveauté',x.is_new)}${check('is_featured','En sélection',x.is_featured)}</div>`)
   :fieldset('Catégorie',`${input('name','Nom',x.name)}${input('slug','Identifiant (minuscules et tirets)',x.slug)}${input('sort','Ordre',x.sort??0,'number')}`)+fieldset('Image',`<div id="pics"></div>`)}
   <div class="formbar"><button type="button" class="btn btn--ghost" id="cancel">Annuler</button><button type="submit" class="btn">${x.id?'Enregistrer':'Ajouter'}</button></div></form>`;
  const pics=picker($('#pics'),prod?x.images||[]:x.image?[x.image]:[],prod);
  scrollTo(0,0);
  $('#cancel').onclick=()=>{pics.free();render()};
  onSubmit(async d=>{
   const sent=[];
   try{
    const urls=await pics.commit(sent),row={name:d.get('name').trim()};
    if(prod){Object.assign(row,{description:d.get('description'),price:+d.get('price'),stock:+d.get('stock'),category_id:d.get('category_id'),audience:d.get('audience'),variants:d.get('variants').split(',').map(s=>s.trim()).filter(Boolean),images:urls,updated_at:new Date().toISOString()});['available','is_best','is_new','is_featured'].forEach(k=>row[k]=!!d.get(k))}
    else Object.assign(row,{slug:d.get('slug').trim(),sort:+d.get('sort'),image:urls[0]||null});
    fail((await(x.id?db.from(table).update(row).eq('id',x.id):db.from(table).insert(row))).error);
    pics.free();
   }catch(err){await discard(sent);throw err}
  });
 };
 $('#new').onclick=()=>edit();
 if(prod)$('#shop').onchange=e=>{shop=e.target.value;render()};
 v.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>edit(L[b.dataset.e]));
 v.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const x=L[b.dataset.x];if(!confirm('Supprimer « '+x.name+' » ?'))return;const {error}=await db.from(table).delete().eq('id',x.id);if(error)alert(prod?error.message:'Déplacez ou supprimez d’abord les produits de cette catégorie.');else load()});
}
async function start(){
 if(!db){app.textContent='Configurez Supabase dans config.js (voir README).';return}
 if(!(await db.auth.getSession()).data.session)return login();
 if(!(await db.rpc('is_admin')).data){await db.auth.signOut();login();alert('Ce compte n’est pas administrateur.');return}
 load();
}
start();
