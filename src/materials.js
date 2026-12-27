import * as T from 'three'
import {random,tau} from './geometry.js'
export function canvas(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
const rng=random(412), values=Float32Array.from({length:65536},()=>rng())
const get=(x,y)=>values[(x&255)+((y&255)<<8)]
export function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v)
  return (get(i,j)*(1-u)+get(i+1,j)*u)*(1-v)+(get(i,j+1)*(1-u)+get(i+1,j+1)*u)*v
}
export function fbm(x,y){
  return .53*noise(x,y)+.26*noise(x*2.2,y*2.2)+.135*noise(x*4.8,y*4.8)+.075*noise(x*10,y*10)
}
function grain(kind){
  const t=canvas(512,512,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
      const x=i/512,y=j/512,s=fbm(x*6,y*5)
      const u=x+.019*noise(x*6,y*4)+.005*noise(x*19,y*15)
      const grain=kind==='stone'?fbm(x*41,y*41):fbm(u*103,y*6)
      let v=72+s*106+grain*116+rng(-25,25)
      let chip=0
      if(kind!=='stone'){
        v-=Math.max(0,.36-noise(u*207,y*4))*173
        if(kind==='paint'){
          const chips=s*.54+grain*.25+fbm(x*47,y*83)*.21+.079*Math.abs(y-.5)+.086*y**5
          chip=Math.min(1,Math.max(0,(chips-.665)*28))
          v-=Math.max(0,noise(x*103,y*8)-.845)*244
        }
      }
      im.data[k]=v-chip*81;im.data[k+1]=v+chip*38;im.data[k+2]=v+chip*67;im.data[k+3]=255
    }
    c.putImageData(im,0,0)
  })
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}
export const basic=(color,params)=>new T.MeshBasicMaterial({color,...params})
export const solid=(color,params)=>new T.MeshStandardMaterial({color,roughness:.72,...params})
export function palette(){
  const stone=grain('stone'),paint=grain('paint'),wood=grain('wood')
  const mat=(color,map=stone,roughness=.8,bumpScale=.035)=>solid(color,{map,bumpMap:map,bumpScale,roughness,side:T.DoubleSide})
  const m={
    stone:mat(0x888683),pale:mat(0xb1a695),slate:mat(0x54545b,stone,.58),rock:mat(0x464548),soil:mat(0x292423),
    wet:mat(0x757880,stone,.28),tile:mat(0x485c77,stone,.43,.014),tile2:mat(0x354559,stone,.5,.01),
    ridge:mat(0x627385,stone,.54),ink:mat(0x201a19),black:mat(0x141418),
    red:mat(0x984637,paint),dark:mat(0x4e2d24,wood),wood:mat(0x805442,paint),lit:mat(0xb57b54,wood),
    bark:mat(0x665146,wood,.9,.085),root:mat(0x372b28,wood),plaster:mat(0xb7ac9a),clay:mat(0x875c4c),
    moss:mat(0x526132),fern:mat(0x829346),grass:mat(0x434f2a),
    brass:solid(0xc68735,{metalness:.42,roughness:.4}),gold:solid(0xedb663,{metalness:.3}),
    bronze:mat(0xa86a32,stone,.48),paper:mat(0xe0bc84),iron:solid(0x352721),
    leaf:[0xbf4728,0x952918,0xe06536,0x7e231a].map(color=>solid(color,{side:T.DoubleSide,emissive:color,emissiveIntensity:.19})),
    ember:basic(0xffdf88),fire:basic(0xfff6bd)
  }
  return m
}
export const falloff=canvas(128,128,(c,w)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=12;i++)g.addColorStop(i/12,'rgba(255,255,255,'+(1-i/12)**2+')')
  c.fillStyle=g;c.fillRect(0,0,w,w)
})
export function glow(parent,x,y,z,size,opacity=.5,color=0xff8831){
  const o=new T.Sprite(new T.SpriteMaterial({map:falloff,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}))
  o.scale.setScalar(size);o.position.set(x,y,z);parent.add(o);return o
}
export function shadow(parent,x,y,z,w,d,opacity=.85){
  const o=new T.Mesh(new T.PlaneGeometry(w,d),basic(0x04050b,{map:falloff,transparent:true,depthWrite:false,opacity}))
  o.position.set(x,y,z);o.rotation.x=-Math.PI/2;parent.add(o)
}
export function sign(){
  const map=canvas(1024,320,(c,w,h)=>{
    c.fillStyle='#1a120e';c.fillRect(0,0,w,h)
    c.strokeStyle='#b27b41'
    for(const d of [10,21]){
      c.lineWidth=d===10?6:2;c.strokeRect(d,d,w-2*d,h-2*d)
    }
    c.fillStyle='#f9b452';c.textAlign='center';c.textBaseline='middle';c.font='215px Brush, KaiTi, Song, SongExt'
    ;[...'蘭若寺'].forEach((a,i)=>c.fillText(a,245+i*267,163))
    for(let i=0;i<16000;i++){c.fillStyle=rng()<.7?'#0d09065a':'#e4ba8217';c.fillRect(rng(0,w),rng(0,h),rng(1,7),rng(1,3))}
  })
  return basic(0xffffff,{map})
}




