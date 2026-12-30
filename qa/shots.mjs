import {chromium} from 'playwright'
import sharp from 'sharp'
const b=await chromium.launch({channel:'chrome'})
for(const [id,url] of Object.entries(process.argv[2]?{paper:'http://localhost:5173'}:{triage:'https://triagedeskh2s.netlify.app/',agri:'https://agrisense-frontend-three.vercel.app/'})){
const p=await b.newPage({viewport:{width:1440,height:900}})
try{console.log((await p.goto(url)).status());await p.waitForTimeout(1600);console.log((await p.innerText('body')).slice(0,500))
if(await p.locator('#consent-offline-btn').isVisible())await p.locator('#consent-offline-btn').click()
await p.evaluate(()=>scrollTo(0,0))
await sharp(await p.screenshot()).webp().toFile('public/'+id+'.webp')
}catch(e){console.log(e.message)}}
await b.close()
