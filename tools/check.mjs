import {preview} from 'vite'
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'

const small=process.argv.includes('--small')
const dir=small?'.check':'shots'
await mkdir(dir,{recursive:true})
const app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
const page=await browser.newPage()
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1500))})
page.on('pageerror',e=>console.log(e))
await page.setViewport({width:small?1152:1920,height:small?648:1080})
const detail=process.argv.includes('--detail')
for(const [name,angle] of Object.entries(detail?{entry:16,cat:16,wall:16,tree:16,lotus:16,lamp:16}:{main:16,rear:180,left:-90,right:90})){
  if(process.argv.includes("--one") && name!=="main"&&name!=="entry")break; await page.goto(app.resolvedUrls.local[0]+'?angle='+angle+(detail?'&detail='+name:'')+(process.argv.includes('--ui')?'&ui&t=21':''))
  await page.waitForFunction('window.done',{timeout:20000})
  await page.evaluate(()=>Promise.all([document.fonts.ready,...document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(o=>o.finished)]))
  await page.screenshot({path:dir+'/'+name+'.png'})
  if(name==='cat'){
    for(const t of [11.35,18.5,26.5]){
      await page.goto(app.resolvedUrls.local[0]+'?angle=16&t='+t+'&detail=cat')
      await page.waitForFunction('window.done')
      await page.screenshot({path:dir+'/walk-'+t+'.png'})
    }
  }
}
}finally{await browser.close();await app.close()}











