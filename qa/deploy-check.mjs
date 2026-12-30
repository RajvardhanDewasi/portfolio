import {preview} from 'astro'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const s=await preview({server:{host:'127.0.0.1',port:4397}})
const b=await chromium.launch({channel:'chrome'})
try{
const base="http://127.0.0.1:4397"
const p=await b.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400&&!r.url().includes('missing-page')) errors.push(r.url())})
const routesOrigin=new URL(readFileSync('dist/sitemap-index.xml','utf8').match(/<loc>(.*?)<\/loc>/)[1]).origin
const routes=Array.from(readFileSync('dist/sitemap-0.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g),m=>new URL(m[1]).pathname)
for(const path of routes){
 const resp=await p.goto(base+(path.slice(0,-1)||'/'))
 assert.equal(resp.status(),200)
 const title=await p.title()
 assert.equal((await p.reload()).status(),200)
 assert.equal(await p.title(),title)
 assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),new URL(path,routesOrigin).href)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))})
}
const missing=await p.goto(base+'/missing-page')
assert.equal(missing.status(),404)
assert((await p.title()).includes('404'))
assert.deepEqual(errors,[])
console.log(routes.length,'direct visits and reloads passed. Custom 404 passed. Local images decoded.')
}finally{await b.close();await s.stop()}
