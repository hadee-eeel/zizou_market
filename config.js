// Supabase > Project Settings > API. Clé publique "anon" uniquement, JAMAIS "service_role".
window.CONFIG={url:'https://qsbjowjmqcgwkvrkdixi.supabase.co',anonKey:'sb_publishable_tPP236Bv2OGsi6zwDQsvvg_eFAxfQHz'};
window.db=CONFIG.url&&CONFIG.anonKey?supabase.createClient(CONFIG.url,CONFIG.anonKey):null;
window.$=s=>document.querySelector(s);
window.esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
window.da=n=>new Intl.NumberFormat('fr-DZ').format(n)+' DA';
