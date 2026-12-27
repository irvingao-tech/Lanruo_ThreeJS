import {pi,V,group,box,cyl,oval,rod,line,random,mesh,surface} from './geometry.js'
const rand=random(236)
const rise=(x,z)=>3.76+1.84*(1-z/3.65)**1.86+.55*(Math.max(0,x-3.55)/2)**2.8*(z/3.65)**3
export const tileHeight=(x,z)=>rise(Math.abs(x),Math.min(3.65,z+1.65))+.119
const span=t=>3.85+Math.max(0,2*t-1)*1.7
// Each hip begins at half run. The upper slope ends in a timber gable.
export function roof(parent,m){
  const root=group(parent,0,0,-1.65)
  function panel(fn,sign,w,d){
    mesh(root,surface(w,d,(u,v)=>fn(u,v)),m.tile2)
    mesh(root,surface(w,d,(u,v)=>fn(u,v).add(V(0,-.116,0))),m.dark)
    mesh(root,surface(w,1,(u,v)=>fn(u,1).add(V(0,-.12*v,0))),m.red)
    line(root,m.wood,Array.from({length:w+1},(_,i)=>fn(i/w,1).add(V(0,-.135,0))),.058)
  }
  function tiles(fn,count,side=false){
    const amount=side?7:14
    for(let i=-count;i<=count;i++){
      const u=i/count
      const start=side?Math.max(0,(Math.abs(u)*3.56-1.825)/1.825):Math.max(0,(Math.abs(u)*5.48-3.85)/3.4+.5)*(Math.abs(u)*5.48>3.85?1:0)
      const sample=t=>fn(u,t).add(V(0,.036,0))
      const n=Math.ceil((1-start)*amount)
      for(let j=0;j<n;j++){
        const t=start+(1-start)*j/n,b=start+(1-start)*(j+1)/n
        const a1=sample(t),a2=sample(b)
        if(rand()<.009&&j>0&&j<n-1)continue
        if(j===n-1)a2.addScaledVector(a2.clone().sub(a1).normalize(),.085)
        rod(root,rand()<.73?m.tile:m.tile2,a1,a2,.076,.086,10)
        if(j===n-1){
          const dir=a2.clone().sub(a1).normalize()
          const at=l=>a2.clone().addScaledVector(dir,l)
          rod(root,m.ridge,at(-.024),at(.012),.099,.098,12)
          rod(root,m.tile2,at(.012),at(.021),.072,.072,12)
          oval(root,m.ridge,...at(.019),.033)
        }
        if(rand()<.038){
          for(let q=0;q<5;q++)oval(root,m.moss,...a1.clone().lerp(a2,rand()).add(V(rand(-.12,.12),.045,rand(-.07,.07))),rand(.035,.087),.032,.08)
        }
      }
      if(i%2===0)rod(root,m.dark,sample(.62).add(V(0,-.19,0)),sample(.984).add(V(0,-.195,0)),.065)
    }
  }
  for(const s of [-1,1]){
    const front=(x,t)=>V(x,rise(Math.abs(x),t*3.65),s*t*3.65)
    panel((u,v)=>front((2*u-1)*span(v),v),s,48,24)
    tiles((u,t)=>front(u*5.48,t),23)
    const side=(z,t)=>{
      const x=3.85+1.7*t,b=(1+t)*1.825
      return V(s*x,rise(x,b)+.55*t**2.8*((Math.abs(z)/b)**3-1),z)
    }
    panel((u,v)=>side((u*2-1)*(1+v)*1.825,v),s,32,12)
    tiles((u,t)=>side(u*3.56,t),15,true)
    const gable=group(root,3.83*s,0,0)
    for(let i=-15;i<=15;i++){
      const z=i*.12,h=rise(3.85,Math.abs(z))-4.18
      box(gable,m.wood,0,4.18+h*.5,z,.12,h,.117)
    }
    for(let j=0;j<3;j++)box(gable,j===1?m.red:m.dark,.09*s,4.14+j*.123,0,.17,.108,3.75-j*.34)
    box(gable,m.red,.12*s,5,0,.21,1.12,.18)
    for(const k of [-1,1]){
      const edge=Array.from({length:21},(_,i)=>front(k*span(i/20),i/20))
      for(const [offset,r,mat] of [[.045,.138,m.tile2],[.171,.086,m.ridge]]){
        line(root,mat,edge.map((p,i)=>p.clone().add(V(0,offset+.22*(i/20)**18,0))),r,10)
      }
      const end=edge[20]
      line(root,m.ridge,[end.clone().add(V(0,.38,0)),end.clone().add(V(.12*k,.51,.12*s)),end.clone().add(V(.18*k,.68,.18*s))],.065)
      oval(root,m.tile,...end.clone().add(V(.18*k,.68,.18*s)),.077)
      for(let i=0;i<3;i++){
        const p=edge[17+i].clone().add(V(0,.28+i*.04,0))
        oval(root,m.tile2,...p,.065,.11,.085)
      }
    }
  }
  box(root,m.tile2,0,5.68,0,7.96,.3,.27)
  for(const j of [-1,1])box(root,m.ridge,0,5.69,j*.15,7.9,.05,.04)
  rod(root,m.ridge,V(-4,5.85,0),V(4,5.85,0),.095,.095,12)
  for(let i=-18;i<=18;i++)oval(root,m.tile, i*.209,5.68,0,.082,.085,.17)
  for(const s of [-1,1]){
    const a=group(root,s*3.87,5.76,0)
    a.scale.x=s
    line(a,m.ridge,[V(-.33,.04,0),V(-.05,.16,0),V(.12,.45,0),V(.02,.57,0),V(-.14,.51,0),V(-.13,.37,0)],.085,10)
    oval(a,m.tile,0,.23,0,.18,.22,.14)
    for(const z of [-.14,.14])oval(a,m.ridge,0,.23,z,.091,.105,.026)
  }
}

