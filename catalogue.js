// Affiché seulement tant que la base Supabase ne contient aucun produit. price: 0 = « Prix sur demande ».
window.CATEGORIES=[['montres-homme','Montres homme'],['montres-femme','Montres femme'],['montres-luxe','Montres de luxe'],['bracelets','Bracelets'],['bagues','Bagues'],['accessoires','Accessoires']].map(([slug,name])=>({id:slug,slug,name}));
window.CATALOGUE=[
 ['local-castro','montres-homme','Homme','Montre Castro Chronographe','Montre homme Castro, cadran noir et bracelet métal argenté.','castro-argent'],
 ['local-bracelet','bracelets','Homme','Bracelet à maillons noir et argent','Bracelet à maillons, ton argent et noir.','bracelet-acier-noir'],
 ['local-ieke-goutte','montres-femme','Femme','Montre IEKE Goutte','Montre femme IEKE, boîtier en forme de goutte serti, bracelet argenté et doré.','ieke-goutte'],
 ['local-ieke-bordeaux','montres-femme','Femme','Montre IEKE Bordeaux','Montre femme IEKE, boîtier rectangulaire doré et bracelet bordeaux.','ieke-bordeaux']
].map(([id,slug,audience,name,description,f])=>({id,slug,audience,name,description,price:0,stock:1,available:true,images:[`images/${f}.jpg`],variants:[],is_new:true,is_best:false,is_featured:false}));
