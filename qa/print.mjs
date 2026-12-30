import {chromium} from "playwright";
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage();
await page.goto(new URL('../resume.html',import.meta.url).href);
await page.pdf({path:'public/resume.pdf',preferCSSPageSize:true,printBackground:true});
await browser.close();
