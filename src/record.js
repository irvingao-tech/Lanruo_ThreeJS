import * as T from 'three'
import {canvas} from './materials.js'

// The render buffer switches to 16:9 for capture. DOM controls never enter the stream.
export function video(canvas,onEnd){
  const type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
  if(!type)throw Error('WebM unsupported')
  const stream=canvas.captureStream(30)
  const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:12500000})
  const chunks=[]
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recorder.onstop=()=>{
    stream.getTracks().forEach(t=>t.stop())
    if(chunks.length){
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob(chunks,{type}))
      a.download='兰若寺-借宿一夜-'+Date.now()+'.webm'
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    }
    onEnd(chunks.length>0)
  }
  recorder.start(1000)
  return ()=>{if(recorder.state!=='inactive')recorder.stop()}
}


// Recreate the story typography as three transparent planes for canvas capture.
export function titles(renderer){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1920,1080,0,.1,10)
  camera.position.z=1
  function layer(x,y,w,h,paint){
    const mat=new T.MeshBasicMaterial({map:canvas(w,h,paint),transparent:true,depthTest:false,depthWrite:false})
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    plane.position.set(x+w/2,1080-y-h/2,0);scene.add(plane)
    return mat
  }
  layer(113,242,248,420,c=>{
    c.textAlign='center';c.textBaseline='middle'
    c.shadowBlur=10;c.shadowColor='#07132088'
    c.font='117px Brush';c.fillStyle='#f5eedc'
    ;[...'兰若寺'].forEach((ch,i)=>c.fillText(ch,95,77+i*124))
    c.font='25px Song';c.fillStyle='#e6c493'
    ;[...'借宿一夜'].forEach((ch,i)=>c.fillText(ch,201,144+i*35))
    c.fillRect(201,68,1,48)
    c.translate(201,311);c.rotate(-.07)
    c.fillStyle='#a73221';c.fillRect(-20,-20,40,40)
    c.strokeStyle='#f6bc89';c.strokeRect(-18,-18,36,36)
    c.font='16px Brush';c.fillStyle='#f1c9a0'
    c.fillText('兰若',0,-7);c.fillText('寺印',0,9)
  })
  const lines=['书生只带来一盏灯。','可水里，怎么亮起了两盏？'].map((text,i)=>
    layer(149,672+54*i,386,54,c=>{
      c.font='24px Song';c.fillStyle=i?'#f1d9b5':'#e5e4db'
      c.shadowBlur=8;c.shadowColor='#071320'
      ;[...text].forEach((ch,j)=>c.fillText(ch,8+27*j,37))
    }))
  return ({first,second})=>{
    lines[0].opacity=first;lines[1].opacity=second
    renderer.autoClear=false
    renderer.render(scene,camera)
    renderer.autoClear=true
  }
}
