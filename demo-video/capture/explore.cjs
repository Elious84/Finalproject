const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const p=await b.newPage({viewport:{width:1600,height:900}});
 for (const [n,u] of [['home','/'],['catalog','/projects-catalog'],['news','/news-catalog'],['events','/events-calendar'],['login','/login'],['register','/register'],['about','/about']]) {
   await p.goto('http://localhost:5173'+u,{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
   await p.screenshot({path:`capture/shots/${n}.png`});
 }
 await b.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
