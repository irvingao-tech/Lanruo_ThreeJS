import * as T from 'three'
import {pi,tau,V,random,mesh,group,line,rod,cyl,oval,surface} from './geometry.js'
import {hewn,cushion} from './patina.js'
import {shadow,fbm} from './materials.js'
const rand=random(418)
export const stoneLight=V(-3.07,1.479,5.19)
function slab(g,mat,points,depth,bevel=.008){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel})
  return mesh(g,geo,mat)
}
function border(points,scale){
  const result=[]
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i],[xx,yy]=points[(i+1)%points.length]
    const n=Math.ceil(Math.hypot(xx-x,yy-y)/.059)
    for(let j=0;j<n;j++)result.push([x+(xx-x)*j/n+rand(-scale,scale),y+(yy-y)*j/n+rand(-scale,scale)])
  }
  return result
}
export function ruinedWall(parent,m){
  const w=group(parent,-5.51,0,-.13)
  w.rotation.y=-.345
  // Wall local +X is length. The two broken plaster skins leave an exposed end.
  const g=group(w);g.rotation.y=-pi/2
  for(let j=0;j<11;j++){
    let x=0
    while(x<3.91){
      let width=(j%2&&x===0)?.22:rand(.36,.54)
      if(3.96-x-width<.17)width=3.96-x
      const y=.093+j*.19
      if(j<9||j===9&&x<2.28||x<1.53){
        const length=width-rand(.009,.018)
        const mat=j<2?m.basalt:m.brick[Math.floor(rand(0,4))]
        const b=hewn(g,mat,x+width/2,y,rand(-.01,.01),length,.182,rand(.392,.437),.018,.019)
        b.rotation.z=rand(-.012,.012)
      }
      x+=width
    }
  }
  const outline=[[.04,.31],[.56,.39],[.89,.69],[1.35,.62],[1.65,.43],[1.93,.73],[2.1,.72],[2.23,.91],[2.76,.86],[2.94,.68],[3.12,.7],[3.32,.44],[3.57,.42],[3.71,.6],[3.86,.64],[3.91,.93],[3.74,1.08],[3.67,1.4],[3.8,1.58],[3.81,1.69],[2.31,1.69],[2.23,1.84],[1.47,1.86],[1.34,2.04],[.15,2.05]]
  for(const sign of [-1,1]){
    const a=group(g,0,0,.205*sign)
    a.scale.z=sign
    slab(a,m.lime,border(outline,.033),.04)
    for(const [x,y] of [[1.93,1.78],[2.84,1.69],[3.68,1.41],[1.43,1.85]]){
      const pts=[V(x,y,.05)]
      for(let i=1;i<7;i++)pts.push(V(x+rand(-.076,.076)-.041*i,y-.119*i,.049))
      for(let i=1;i<pts.length;i++)rod(a,m.rubble,pts[i-1],pts[i],.011-i*.001,.01-i*.001,5)
    }
    for(let i=0;i<16;i++){
      const x=rand(.1,3.79)
      cushion(a,m,x,.354,.22,.139,.059,.068,7)
    }
  }
  for(let i=0;i<9;i++){
    const y=i<3?2.09:i<5?1.908:1.714
    const o=hewn(g,m.granite,.445*(i+.5),y+.068,0,.439,.153,.593,.032,.024)
    o.rotation.z=rand(-.043,.043)
    hewn(g,m.rubble,.445*(i+.5),y+.17,0,.469,.083,.637,.029,.019)
    for(let j=0;j<3;j++)cushion(g,m,.445*(i+.5)+rand(-.18,.18),y+.214,rand(-.247,.247),.241,.14,.075,17)
  }
}
export function lantern(parent,m,fx){
  const a=group(parent,stoneLight.x,0,stoneLight.z)
  a.rotation.y=.127
  for(const [y,w,h,mat] of [[.087,1.019,.214,m.basalt],[.238,.872,.122,m.granite],[.343,.734,.112,m.basalt],[1.086,.728,.098,m.basalt],[1.196,.921,.138,m.granite],[1.282,.738,.049,m.basalt],[1.728,.761,.109,m.granite]]){
    hewn(a,mat,0,y,0,w,h,w,.034,.017)
  }
  hewn(a,m.rubble,0,.699,0,.376,.672,.376)
  for(let j=0;j<4;j++){
    const side=group(a)
    side.rotation.y=j*pi/2
    // Jagged recesses run into the shaft. A dark core catches the broken outline.
    const profile=[[-.32,.4],[.32,.4],[.275,1.07],[-.275,1.07],[-.29,.76],[-.207,.693],[-.163,.617],[-.131,.78],[-.074,.819],[.009,.953],[.024,.847],[.11,.795],[.092,.714],[.171,.562],[.042,.599],[-.033,.563],[-.11,.601],[-.164,.552],[-.254,.67],[-.304,.65]]
    slab(side,m.granite,profile,.127,.009).position.z=.183
    const trim=group(side,0,1.476,.287)
    for(const s of [-1,1]){
      hewn(trim,m.granite,s*.228,0,0,.105,.409,.097,.013,.007)
      hewn(trim,m.basalt,s*.158,0,0,.031,.394,.069,.009,.003)
      hewn(trim,m.granite,0,s*.168,0,.407,.064,.089,.012,.005)
    }
    const roof=(u,v)=>{
      const k=2*u-1,t=.624-.526*v
      const chip=j===0&&u<.22?Math.max(0,.122-v)*(.81+Math.sin(u*32)*.38):0
      return V(k*t,1.794+.316*v**1.84+.092*k**4*(1-v)+.006*Math.sin(31*u),t-chip)
    }
    mesh(side,surface(32,13,roof),m.granite)
    mesh(side,surface(32,1,(u,v)=>roof(u,0).add(V(0,-v*.068,0))),m.basalt)
    for(const u of [0,.25,.5,.75])if(j!==0||u>0)line(side,m.granite,Array.from({length:7},(_,i)=>roof(u,i/6)),u===0?.031:.014)
    for(let i=0;i<(j===0?10:5);i++){
      const p=roof(rand(.09,.62),rand(.09,.72))
      cushion(side,m,...p,.083,.086,.037,8)
    }
    cushion(side,m,rand(-.32,.31),.184,.411,.173,.069,.043)
    cushion(side,m,rand(-.26,.26),1.265,.391,.113,.058,.024,7)
  }
  for(const [y,r,h] of [[2.112,.155,.075],[2.168,.115,.037],[2.335,.04,.071]]){
    cyl(a,m.granite,0,y,0,r*.86,r,h,16)
  }
  oval(a,m.granite,0,2.242,0,.135,.123,.135)
  cyl(a,m.iron,0,1.322,0,.113,.168,.054)
  cyl(a,m.paper,0,1.384,0,.061,.069,.114)
  shadow(fx,stoneLight.x,.013,stoneLight.z,3,2.79)
}



