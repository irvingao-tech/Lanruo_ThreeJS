import {preview} from 'vite'
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=resolve('.check')
await mkdir(dir,{recursive:true})
const app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 await mkdir('shots',{recursive:true})
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1400))})

 await page.setViewport({width:1920,height:1080})
 await page.goto(app.resolvedUrls.local[0])
 await page.waitForFunction('window.done')
 console.log(await browser.version(),await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 }))
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const click=id=>page.click('#'+id)
 const frames=()=>page.evaluate(async()=>{
    let stamps=[]
    for(let i=0;i<65;i++){
      await new Promise(requestAnimationFrame)
      stamps.push(performance.now())
      if(stamps.at(-1)-stamps[0]>5000)break
    }
    return ((stamps.length-1)*1000/(stamps.at(-1)-stamps[0])).toFixed(1)
 })
 console.log('fps',await frames())
 await page.keyboard.press('Space')
 const seek=async t=>{
   await page.$eval('#time',(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 }
 await page.keyboard.press('h')
 await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)))
 await wait(150)
 await seek(0)
 const a=await page.screenshot({path:'.check/zero.png'})
 await seek(30)
 const b=await page.screenshot({path:'.check/end.png'})
 const diff=await page.evaluate(async images=>{
   const [start,end]=await Promise.all(images.map(async src=>{
     const img=new Image()
     img.src='data:image/png;base64,'+src
     await img.decode()
     const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d')
     ctx.drawImage(img,0,0)
     return ctx.getImageData(0,0,img.width,img.height).data
   }))
   let max=0,changed=0
   for(let i=0;i<start.length;i++){
     const d=Math.abs(start[i]-end[i])
     if(d)changed++
     max=Math.max(max,d)
   }
   return {max,changed}
 },[a,b].map(buf=>Buffer.from(buf).toString('base64')))
 console.log('Loop pixel comparison',diff)
 // Allow a one-code rounding difference in isolated GPU samples.
 assert.ok(diff.max<=1&&diff.changed<=32,'Loop mismatch')
 await page.keyboard.press('h')
 await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)))
 await wait(150)
 await seek(4)
 await page.screenshot({path:'shots/opening.png'})
 await seek(21)
 await page.screenshot({path:'shots/story.png'})
 await click('music')
 await page.waitForFunction('!song.paused && song.currentTime>0 && song.duration>199')
 assert.equal(await page.$eval('#song',a=>a.loop),true)
 await click('musicPlay')
 assert.equal(await page.$eval('#song',a=>a.paused),true)
 await click('repeat')
 assert.equal(await page.$eval('#song',a=>a.loop),false)
 await click('repeat')
 await click('mute')
 assert.equal(await page.$eval('#song',a=>a.muted),true)
 await click('mute')
 await page.$eval('#volume',e=>{e.value=25;e.dispatchEvent(new Event('input'))})
 assert.equal(await page.$eval('#song',a=>a.volume),.25)
 await page.$eval('#track',e=>{e.value=Number(e.max)-.45;e.dispatchEvent(new Event('input'))})
 await page.waitForFunction('song.currentTime>198')
 await click('musicPlay')
 await page.waitForFunction('song.currentTime<2 && !song.paused')
 console.log('Music controls and loop passed')
 await page.screenshot({path:'shots/music.png'})
 await click('music')
 await click('settings');await click('low')
 await page.keyboard.press('Space')
 console.log('low fps',await frames())
 await click('free')
 await page.mouse.move(1000,540);await page.mouse.down();await page.mouse.move(1100,522,{steps:3});await page.mouse.up()
 await page.mouse.wheel({deltaY:-120})
 assert.equal(await page.$eval('#spin',e=>e.ariaPressed),'false')
 await page.keyboard.press('r')
 await click('light');await click('light1')
 await click('light');await click('light2')
 await click('story');await click('copy')
 await seek(21.5)
 await page.screenshot({path:'.check/dawn.png'})
 await page.setViewport({width:390,height:844})
 await wait(500)
 await page.screenshot({path:'.check/mobile.png'})
 await page.setViewport({width:1920,height:1080})
 await wait(300);await click('copy');await click('light');await click('light0')
 await click('settings');await click('high')
 assert.deepEqual(errors,[])
}finally{await browser.close();await app.close()}





