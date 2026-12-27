import * as T from 'three'
import {pi,tau,V,random,group,line,mesh,oval,cyl,surface,rod} from './geometry.js'
import {canvas,solid,fbm} from './materials.js'
const rng=random(871)
export function lotuses(g,m){
  const pigment=canvas(512,256,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
      const a=i/w*tau,t=1-j/h,n=fbm(12*a,12*t)
      const rib=Math.abs(Math.sin(9*a))
      const veins=.58*Math.max(0,1-rib*14)+.164*Math.max(0,1-6*Math.abs(Math.sin(62*t-rib*3+n*6)))
      const dry=Math.min(1,Math.max(0,(t+n*.17-1)*19))
      const v=66+n*99+veins*140+20*Math.sin(9*a)+rng(-19,19)
      im.data.set([v*.79+dry*78,v+dry*22,v*.375+dry*7,255],k)
    }
    c.putImageData(im,0,0)
  })
  const leaf=solid(0xcbc9a9,{map:pigment,bumpMap:pigment,bumpScale:.015,roughness:.34,side:T.DoubleSide})
  const rim=solid(0xbcb678,{roughness:.46})
  const drop=solid(0xb6d9e1,{metalness:.32,roughness:.09})
  for(const [x,z,r,h] of [[4.16,4.69,.406,.258],[6.17,2.21,.327,.007],[4.67,5.42,.375,.013],[6.47,3.125,.326,.02],[1.05,5.62,.416,.003],[1.67,5.85,.25,0],[4.01,6.18,.293,0],[2.5,2.46,.246,.008],[3.66,4.91,.428,.015],[3.19,5.27,.24,.003]]){
    const pad=group(g,x,h-.052,z)
    pad.rotation.y=rng(0,tau)
    const seed=rng(0,tau)
    function point(u,t){
      const a=u*6.234,fold=Math.cos(9*a+seed)*.61+Math.sin(5*a)*.7
      const d=t*r*(1+.046*fold+.015*Math.sin(24*a)+.012*Math.sin(69*a))
      const rise=.011*t+t**3*((.011+h*.104)*fold+h*.31)+t*.29*h*Math.sin(a)
      return V(d*Math.cos(a),rise,d*Math.sin(a))
    }
    mesh(pad,surface(108,14,point),leaf)
    line(pad,rim,Array.from({length:73},(_,i)=>point(i/72,1)),.004)
    for(let i=0;i<8;i++){
      const p=point(rng(),rng(.13,.94)),s=rng(.005,.014)
      oval(pad,drop,p.x,p.y+.005,p.z,s,s*.67,s)
    }
    if(h>.12)line(g,m.grass,[V(x+.05,-.08,z),V(x+.034,.124,z+.02),V(x,h-.052,z)],.014)
  }
  for(const [x,z,h] of [[3.626,4.768,.862],[4.78,5.129,.639],[1.066,5.929,.396]]){
    line(g,m.wood,[V(x-.06,-.09,z-.03),V(x+.014,h*.62,z),V(x,h,z)],.012)
    const head=group(g,x,h,z)
    head.rotation.set(.81,rng(-.53,.6),rng(-.41,.41))
    cyl(head,m.brick[1],0,0,0,.121,.029,.119,18)
    cyl(head,m.wood,0,.069,0,.107,.124,.033,18)
    for(let k=0;k<11;k++){
      const a=k*2.4,r=.027*Math.sqrt(k)
      const px=r*Math.cos(a),pz=r*Math.sin(a)
      oval(head,m.ink,px,.085,pz,.018,.007,.019)
      const edge=new T.TorusGeometry(.019,.0034,4,9)
      mesh(head,edge,m.lit,px,.089,pz).rotation.x=pi/2
    }
  }
}


