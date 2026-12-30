import {preview} from 'astro'
import lighthouse from 'lighthouse'
import {launch} from 'chrome-launcher'
const server=await preview({server:{host:'127.0.0.1',port:4393}})
const c=await launch({chromeFlags:['--headless=new','--disable-gpu']})
try{
const {lhr}=await lighthouse('http://127.0.0.1:4393/',{port:c.port,onlyCategories:['performance','accessibility','best-practices','seo'],logLevel:'error'})
for(const key of ['first-contentful-paint','largest-contentful-paint','total-blocking-time','speed-index','cumulative-layout-shift','mainthread-work-breakdown','network-requests','layout-shifts']){
const item=lhr.audits[key];console.log(key,item?.displayValue)
if(key==='network-requests')console.log(item.details.items.map(i=>[i.url.split('/').pop(),i.transferSize]).filter(i=>i[1]>8000))
if(key==='layout-shifts')console.log(JSON.stringify(item?.details).slice(0,900))
}
for(const v of Object.values(lhr.categories))console.log(v.title,v.score,v.auditRefs.filter(a=>a.weight&&lhr.audits[a.id].score===0).map(a=>a.id))
}finally{await c.kill();await server.stop()}
