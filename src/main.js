import * as T from 'three'
import './style.css'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {story,motion} from './timeline.js'
import {ui} from './ui.js'
import {pond} from './water.js'
import {finish} from './finish.js'
import {video,titles} from './record.js'
import {frame,view,center} from './camera.js'
import {batch,group} from './geometry.js'
import {palette,shadow} from './materials.js'
import {architecture} from './architecture.js'
import {roofCat} from './cat.js'
import {yard} from './yard.js'
import {lighting} from './lighting.js'

const params=new URLSearchParams(location.search)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.setSize(innerWidth,innerHeight,false)
document.body.append(renderer.domElement)
const render=finish(renderer)
const scene=new T.Scene(),root=group(scene),fixed=group(root),fx=group(root)
const camera=new T.OrthographicCamera(-1,1,1,-1,.1,110)
frame(camera,innerWidth/innerHeight,true)
view(camera,Number(params.get('angle')??16))
await Promise.all(['Brush','Song','SongExt'].map(name=>document.fonts.load('32px '+name,'蘭若寺兰')))
const caption=titles(renderer)
const m=palette()
const flames=architecture(fixed,m,fx)
yard(fixed,m,fx)
batch(fixed)
const walk=roofCat(root)
const lights=lighting(root,scene,m,flames)
const water=pond(root),animate=motion(root,m)
shadow(root,0,-.43,0,26,26,1)
shadow(root,0,-.52,0,22,22,1)



const test=params.has('angle')
const state={mode:'story',play:!test,copy:true,spin:false,low:false,recording:false,preset:0,speed:1,t:+params.get('t')||0}
const controls=new OrbitControls(camera,renderer.domElement)
controls.target.copy(center)
controls.enablePan=true
controls.zoomToCursor=true
controls.minPolarAngle=.18;controls.maxPolarAngle=Math.PI*.487
controls.minZoom=.64;controls.maxZoom=5
controls.rotateSpeed=.64
controls.zoomSpeed=.89
controls.update()
let dirty=true,previous=0,stopRecording,interfaceUI,transition
const invalidate=()=>dirty=true
function resize(){
  transition=null
  const aspect=state.recording?16/9:innerWidth/innerHeight
  const ratio=state.low?1:Math.min(devicePixelRatio,1.65,Math.max(1,2160/innerWidth))
  renderer.setPixelRatio(state.recording?1:ratio)
  renderer.setSize(state.recording?1920:innerWidth,state.recording?1080:innerHeight,false)
  frame(camera,aspect,state.copy&&state.mode==='story'&&(!test||+params.get("angle")===16))
  if(test&&params.has('detail')){
    const area={cat:[.414,.321,.165],entry:[.458,.426,.293],tree:[.21,.044,.439],wall:[.246,.437,.353],lotus:[.547,.578,.344],lamp:[.316,.551,.247]}[params.get('detail')]
    if(area){
      const [left,y,ratio]=area,w=camera.right-camera.left,h=camera.top-camera.bottom
      let x=left
      if(params.get('detail')==='cat'){
        const at=((state.t+2)%30),k=Math.min(1,(at%15)/12.5)
        x=.518+(at<15?1:-1)*(k-Math.sin(k*2*Math.PI)*.045-.5)*.272
      }
      camera.left+=x*w;camera.right=camera.left+ratio*w
      camera.top-=y*h;camera.bottom=camera.top-ratio*h
      camera.updateProjectionMatrix()
    }
  }
  lights.crop(aspect)
  invalidate()
}
function mode(value){
  if(value===state.mode)return
  const from=[camera.left,camera.right]
  state.mode=value
  if(value==='story'){controls.target.copy(center);camera.zoom=1;state.spin=false}
  else {state.spin=true;state.play=true}
  resize()
  transition={start:performance.now(),from,to:[camera.left,camera.right]}
}
function reset(){
  state.t=0;state.spin=false
  camera.zoom=1
  controls.target.copy(center)
  controls.autoRotate=false
  view(camera);controls.update();resize()
}
function record(notify){
  if(state.recording){stopRecording();return}
  const looping=state.mode==='story'
  state.recording=true
  if(looping)reset()
  state.play=true;resize()
  try{
    stopRecording=video(renderer.domElement,success=>{
      state.recording=false;resize();interfaceUI.sync()
      notify(success?'视频已导出 · 1920 × 1080':'录制失败')
    })
    notify(looping?'正在录制一轮故事 · 30 秒':'正在录制 · 再次点击停止')
    previous=0
  }catch{
    state.recording=false;resize();notify('当前浏览器不支持 WebM 录制')
  }
}
interfaceUI=ui(state,{mode,reset,invalidate,resize,record,
  preset(i){state.preset=i;lights.preset(i)},
  quality(low){state.low=low;lights.quality(low);resize()}
})
let manual=false
controls.addEventListener('start',()=>{
  manual=true
  controls.autoRotate=false
})
controls.addEventListener('end',()=>manual=false)
controls.addEventListener('change',()=>{
  if(manual&&(state.mode==='story'||state.spin)){
    const play=state.play
    mode('free');state.spin=false;state.play=play;interfaceUI.sync()
  }
  invalidate()
})
window.addEventListener('resize',resize)
resize()
const angle=Number(params.get('angle'))
if(test && !params.has('ui'))document.body.classList.add('clean')
function draw(now){
  const dt=previous?Math.max(0,(now-previous)*.001):0
  previous=now
  if(state.play){
    state.t+=dt
    if(state.t>=30){
      if(state.recording&&state.mode==='story')stopRecording()
      state.t%=30
    }
  }
  if(!state.play&&!dirty&&!transition)return
  if(transition){
    const {start,from,to}=transition
    const amount=T.MathUtils.smoothstep(now-start,0,390)
    camera.left=T.MathUtils.lerp(from[0],to[0],amount)
    camera.right=T.MathUtils.lerp(from[1],to[1],amount)
    camera.updateProjectionMatrix()
    if(amount===1)transition=null
  }
  const f=story(state.t,state.copy&&state.mode==='story'&&params.get('detail')!=='lamp',state.preset,state.low)
  if(state.mode==='story')view(camera,test && !params.has("ui")?angle:f.angle)
  else{
    controls.autoRotate=state.play&&state.spin&&!manual
    controls.autoRotateSpeed=2*state.speed
    controls.update(dt)
  }
  walk(f.t);animate(f);lights.update(f);water(f,camera,controls.target);interfaceUI.render(f)
  render(scene,camera,state.low)
  if(state.recording&&state.copy&&state.mode==="story")caption(f)
  dirty=false
}
draw(0)
window.done=true
renderer.setAnimationLoop(draw)








