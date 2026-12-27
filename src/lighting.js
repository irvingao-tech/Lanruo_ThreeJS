import * as T from 'three'
import {canvas,fbm,noise,falloff,glow,basic} from './materials.js'
import {pi,tau,V,mesh,oval,random} from './geometry.js'
import {lampPos} from './architecture.js'
import {stoneLight} from './masonry.js'

const skies=[
  [[6,13,25],[55,86,121],[124,168,200],0xc9dfff,0x534f58,0xb5d5ff,0xbcd5ff,1.11,4.74],
  [[22,13,32],[121,74,85],[255,171,111],0xffd4bc,0xa36867,0xffb071,0xffecd3,1.53,3.38],
  [[32,47,58],[115,148,158],[205,221,213],0xe9fbff,0xac9c89,0xffebc8,0xf5fbff,1.9,2.76]
]
function background([dark,blue,haze]){
  const rand=random(256)
  return canvas(1536,864,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let i=0;i<w;i++){
      const u=i/w,coast=[0,1,2].map(j=>.68+j*.064-.26*fbm(u*9,21+j*71)-.045*fbm(u*74,j*12))
      for(let j=0;j<h;j++){
        const v=j/h,k=(i+j*w)*4
        const a=fbm(u*5,v*6),b=fbm(u*13,v*27+2*a)
        const val=.1+Math.exp(-((u-.602)**2*2.72+(v-.414)**2*6.8))*(.35+.51*a+.35*b)
        const fog=Math.max(0,a*.62+b*.7-.55)*Math.exp(-((v-.5)**2*14))
        const grain=rand(-2.2,2.2)
        let mountain=1
        coast.forEach((y,n)=>{if(v>y)mountain-=.14*Math.max(0,1-(v-y)*5)*(1-n*.11)})
        for(let l=0;l<3;l++)im.data[k+l]=(dark[l]+(blue[l]-dark[l])*val+(haze[l]-blue[l])*fog)*mountain+grain
        im.data[k+3]=255
      }
    }
    c.putImageData(im,0,0)
    for(let i=0;i<320;i++){
      const x=rand(0,w),y=rand(0,h*.71)
      c.fillStyle='rgba(245,237,211,'+rand(.09,.55)+')'
      c.beginPath();c.arc(x,y,rand(.28,.91),0,tau);c.fill()
    }
  })
}
export function lighting(root,scene,m,flames){
  const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),fill=new T.DirectionalLight()
  sun.position.set(-4,7,-9);fill.position.set(2,4,6)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:29})
  sun.shadow.normalBias=.022;sun.shadow.bias=-.00028;sun.shadow.radius=2
  root.add(sky,sun,sun.target,fill)
  const rim=new T.DirectionalLight(0xd6eaff,1.34)
  rim.position.set(5,3,-6)
  root.add(rim)
  const point=(color,p,d)=>{
    const l=new T.PointLight(color,1,d,1.63)
    root.add(l);l.position.copy(p);return l
  }
  const lantern=point(0xff962e,lampPos.clone().add(V(-.108,.093,.028)),4.61)
  const temple=point(0xff8120,V(-.467,1.563,-.528),3.28)
  const stone=point(0xffac4a,stoneLight,2.53)
  const glass=oval(root,m.ember,...stoneLight,.058,.104,.058)
  const halo=glow(root,stoneLight.x,1.478,stoneLight.z+.36,1.24)
  const flamesAndGlow=flames.map(p=>[oval(root,m.fire,...p,.019,.059,.018),glow(root,p.x,p.y,p.z+.063,.402,.53)])
  const cache=[]
  let aspect=16/9
  function crop(ratio){
    aspect=ratio
    const bg=scene.background
    bg.repeat.x=Math.min(1,aspect*9/16);bg.repeat.y=Math.min(1,16/(aspect*9))
    bg.offset.set((1-bg.repeat.x)/2,(1-bg.repeat.y)/2)
  }
  function preset(id){
    const data=skies[id]
    scene.background=cache[id]??=background(data)
    crop(aspect)
    sky.color.set(data[3]);sky.groundColor.set(data[4]);sky.intensity=data[7]
    sun.color.set(data[5]);sun.intensity=data[8]
    fill.color.set(data[6]);rim.intensity=id===0?1.51:.72
    fill.intensity=1.16+id*.27
  }
  function quality(low){
    const size=low?1024:2048
    sun.shadow.mapSize.set(size,size)
    sun.shadow.map?.dispose();sun.shadow.map=null
    sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
  }
  function update({phase,wind,light,copy}){
    sun.shadow.needsUpdate=true
    const flicker=Math.sin(phase*43)*.044+Math.cos(phase*67)*.045
    lantern.intensity=3.74+flicker
    temple.intensity=light*(1.028+flicker)
    flamesAndGlow.forEach(([fire,halo],j)=>{
      fire.scale.y=.056*light*(1+flicker*2)
      fire.rotation.z=-wind*.64+.14*Math.sin(phase*27+j)
      halo.material.opacity=light*(.465+flicker)
    })
    glass.visible=halo.visible=!copy;stone.intensity=copy?0:2.07
  }
  preset(0);quality(false)
  return {preset,quality,update,crop}
}










