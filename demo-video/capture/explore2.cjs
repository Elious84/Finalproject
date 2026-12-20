const {chromium}=require('playwright'); const C=require('./creds.cjs');
const B='http://localhost:5173';
async function login(p,who){ await p.goto(B+'/login',{waitUntil:'networkidle'}); await p.fill('input[type=email]',C[who].email); await p.fill('input[type=password]',C[who].password); await p.click('button[type=submit]'); await p.waitForTimeout(2500); }
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 for (const [who,pages] of [['investor',['/','/projects-catalog','/projects/1','/messages','/profile']],['founder',['/startup','/messages','/news-manage']],['admin',['/admin','/admin/startups','/admin/news','/admin/users','/admin/events']]]) {
   const ctx=await b.newContext({viewport:{width:1600,height:900}}); const p=await ctx.newPage();
   await login(p,who); console.log(who,'->',p.url());
   for (const u of pages){ await p.goto(B+u,{waitUntil:'networkidle'}); await p.waitForTimeout(1500); await p.screenshot({path:`capture/shots/${who}${u.replace(/\//g,'_')}.png`}); }
   // menu
   await p.goto(B+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(800);
   await p.mouse.click(466*1600/1568, 52); await p.waitForTimeout(1000); await p.screenshot({path:`capture/shots/${who}_menu.png`});
   await ctx.close();
 }
 await b.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
