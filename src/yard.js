import * as T from 'three'
import {V,pi,tau,random,mesh,box,oval,rod,cyl,group,line,surface} from './geometry.js'
import {shadow,basic} from './materials.js'
import {tree,leaf} from './tree.js'
const rand=random(653)
import {ruinedWall,lantern} from './masonry.js'
import {weather,cushion,hewn} from './patina.js'
import {lotuses} from './lotus.js'
const boulders=Array.from({length:7},()=>{
  const geo=new T.DodecahedronGeometry(1,1),p=geo.attributes.position
  const seed=rand(0,20)
  for(let i=0;i<p.count;i++){
    const v=V().fromBufferAttribute(p,i)
    v.multiplyScalar(1+.093*Math.sin(v.x*11+v.y*14+v.z*12+seed))
    p.setXYZ(i,...v)
  }
  geo.computeVertexNormals();return geo
})
function rock(g,mat,x,y,z,r,h=r,d=r){
  const o=mesh(g,boulders[Math.floor(rand(0,7))],mat,x,y,z)
  o.rotation.y=rand(0,tau);o.scale.set(r,h,d)
  return o
}
function brush(g,m,x,y,z,len){
  for(let k=0;k<29;k++){
    const a=rand(0,tau),l=rand(.58,1.26)*len,b=rand(.3,1.21)
    const geo=surface(1,4,(u,t)=>{
      const w=(u-.5)*.079*l*(1-t*t)
      return V(x+Math.cos(a)*l*b*t*t-Math.sin(a)*w,y+l*(t-.71*b*t*t),z+Math.sin(a)*l*b*t*t+Math.cos(a)*w)
    })
    mesh(g,geo,k%4?m.fern:m.sprout)
  }
}
function bank(g,m,x,z,r,y=0){
  const h=rand(.52,.98)*r
  rock(g,rand()<.4?m.basalt:m.rubble,x,y,z,r,h,r*.99)
  cushion(g,m,x+.09*r,y+h*.815,z+.07*r,r*.76,r*.64,r*.213,14)
  if(rand()<.48)brush(g,m,x+.17,y+h*.5,z+.12,rand(.25,.64))
}
function ground(g,m){
  cyl(g,m.rock,0,-.255,0,8,7.98,.297,192)
  for(const [y,r,rt,h,mat] of [[-.39,7.88,7.99,.055,m.slate],[-.1,8,7.974,.036,m.slate]]){
    cyl(g,mat,0,y,0,rt,r,h,192)
  }
  const rings=[[7.87,-.114],[7.87,-.024],[7.91,.007],[7.976,.007],[8,-.025],[8,-.115]]
  mesh(g,new T.LatheGeometry(rings.map(([x,y])=>new T.Vector2(x,y)),192),m.slate)
  const arc=Array.from({length:151},(_,i)=>{
    const a=1.66+(tau+.129-1.66)*i/150
    return [Math.cos(a)*7.9,Math.sin(a)*7.9]
  })
  const outline=[...arc,[6.55,1.26],[5.18,1.32],[4.22,1.19],[1.3,1.28],[.75,1.68],[.92,2.52],[.53,3.66],[.41,4.48],[.03,5.53],[-.33,6.36],[-.76,7.03]]
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const land=new T.ExtrudeGeometry(shape,{depth:.145,bevelEnabled:false})
  mesh(g,land,m.soil,0,-.144,0).rotation.x=-pi/2
  for(const [ax,az,bx,bz] of [[.92,2.52,-.57,7.47],[4.6,1.22,7.4,1.24],[-7.25,-1,-6.54,3.56],[-5.27,-4.58,4.8,-4.75]]){
    for(let i=0;i<20;i++){
      const t=i/20
      bank(g,m,ax+(bx-ax)*t+rand(-.22,.22),az+(bz-az)*t+rand(-.15,.15),rand(.19,.58))
    }
  }
  const east=random(390)
  for(let i=0;i<54;i++){
    const x=east(5.07,7.65),z=east(-4.3,1.13)
    if(x*x+z*z<56)rock(g,i%3?m.rock:m.moss,x,.011,z,east(.129,.447),east(.063,.174),east(.144,.381))
  }
  for(let j=0;j<210;j++){
    const a=rand(1.82,tau+.068),r=rand(5.16,7.51),x=Math.cos(a)*r,z=Math.sin(a)*r
    if(Math.abs(x)<4.82 && Math.abs(z+1.2)<3.5||z>3&&x>-2.15)continue
    rock(g,rand()<.42?m.grass:m.rock,x,0,z,rand(.09,.31),rand(.031,.104),rand(.12,.32))
    if(rand()<.17)brush(g,m,x,.035,z,rand(.21,.493))
  }
}
function steps(g,m,fx){
  for(let i=0;i<6;i++){
    const x=-.272-.218*i,z=2.548+.865*i,y=Math.max(.045,.542-.133*i)
    const row=group(g,x,y,z)
    row.rotation.y=rand(-.067,.03)-.099
    if(i<4)box(row,m.rock,0,-y/2-.045,0,2.13,y+.054,.829)
    for(let j=-1;j<=1;j++){
      const p=group(row,j*.737,rand(-.016,0),0)
      p.rotation.y=rand(-.058,.058)
      hewn(p,rand()<.47?m.granite:m.damp,0,-.076,0,.728,.167,.855,.046,.031)
      for(let k=0;k<3;k++)rock(p,m.wet,rand(-.26,.26),.002,rand(-.25,.25),rand(.08,.25),.009,rand(.046,.123))
    }
    for(const s of [-1,1])bank(g,m,x+1.239*s,z,rand(.23,.48),y*.44)
    shadow(fx,x,.015,z,3.91,2.52)
  }
  // Scatter damp, half-buried cobbles between the stair and the cracked wall.
  const debris=random(183)
  for(let i=0;i<195;i++){
    const x=debris(-6.43,-2.15),z=debris(1.96,7.08)
    if(Math.hypot(x,z)>7.49)continue
    const r=debris(.033,.32)
    rock(g,i%4?m.basalt:m.damp,x,.003,z,r,.023+r*.094,r*.74)
  }
  for(const [x,z,l] of [[-2.49,5.57,.5],[-3.66,5.38,.69],[-3.17,4.53,.38],[-1.73,3.88,.52],[-5.46,3.31,.51],[-6.31,3.39,.55],[-3.66,6.41,.7],[-4.89,4.33,.43],[-.32,6.75,.67],[.16,5.67,.63]]){
    brush(g,m,x,.047,z,l)
  }
  for(let i=0;i<240;i++){
    const z=rand(1.8,7.52),x=rand(-6.1,-.31)
    if(x*x+z*z>60)continue
    const j=Math.round((z-2.548)/.865)
    const y=j>=0&&Math.abs(x+.272+j*.218)<1.13?Math.max(.045,.542-.133*j):.023
    const a=leaf(g,m.leaf[i%4],V(x,y+.019,z),rand(.095,.236))
    a.rotation.set(pi/2,0,rand(0,tau))
  }
}
function wall(g,m){
  ruinedWall(g,m)
  for(let i=0;i<12;i++){
    const x=i*.45-3.6
    box(g,m.slate,x,.072,-5.01,.44,.132,.463)
    for(const s of [-1,1])box(g,m.stone,x,.146,-5.01+s*.233,.44,.159,.085)
  }
  for(let i=0;i<24;i++)cyl(g,m.tile2,rand(-3.76,3.97),.064,rand(-5.83,-5.35),.09,.107,.25,9).rotation.set(1.48,0,rand(-1,1))
}

export function yard(g,m,fx){
  weather(m)
  ground(g,m);steps(g,m,fx);wall(g,m);tree(g,m);lantern(g,m,fx);lotuses(g,m)
}









