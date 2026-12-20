// Lit les comptes de démo depuis DEMO_ACCOUNTS.md (fichier local non commité)
const fs=require('fs');
const md=fs.readFileSync(__dirname+'/../../DEMO_ACCOUNTS.md','utf8');
const c={};
for (const l of md.split('\n')) { const m=l.match(/\|\s*([^|]+?)\s*\|\s*(\S+@example\.com)\s*\|\s*`([^`]+)`/); if(m) c[m[2].split('@')[0]]={email:m[2],password:m[3]}; }
module.exports=c;
