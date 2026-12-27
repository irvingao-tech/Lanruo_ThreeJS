import * as T from 'three'
import {pi,tau,V,mesh,box,cyl,line,rod,oval,surface,group,random} from './geometry.js'
import {solid,shadow} from './materials.js'

const randomDetail=random(446)
const dark=solid(0x25140b,{roughness:.74})
const gilt=solid(0xc88940,{metalness:.54,roughness:.36})
const bronze=solid(0x855021,{metalness:.41,roughness:.51})
const skin=solid(0xa1743b,{metalness:.34,roughness:.48})
function turned(parent,material,profile,y=0){
  const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),36)
  return mesh(parent,geo,material,0,y,0)
}
function statue(parent){
  const a=group(parent,0,1.177,-.127)
  a.rotation.y=.155
  turned(a,bronze,[[0,0],[.279,0],[.311,.023],[.31,.042],[.247,.054],[.217,.086],[.246,.132],[.328,.19],[.332,.207],[0,.209]])
  for(const [y,r] of [[.016,.316],[.057,.278],[.105,.235],[.205,.343]])cyl(a,gilt,0,y,0,r,r,.012,32)
  for(let j=0;j<18;j++){
    const petal=group(a);petal.rotation.y=tau*j/18
    mesh(petal,surface(8,12,(u,t)=>{
      const b=2*u-1,spread=Math.sin(t*pi)**.64
      return V(b*.061*spread,.085+t*.118,.224+t*.098+.055*spread*(1-b*b*.7))
    }),bronze)
    line(petal,gilt,[V(0,.085,.227),V(0,.139,.327),V(0,.203,.324)],.004,5)
  }
  const body=group(a,0,.206,0)
  // Broad lap, tapering torso, neck and a separate robe crossing the chest.
  turned(body,skin,[[0,.039],[.145,.062],[.104,.142],[.092,.22],[.119,.305],[.119,.332],[.097,.361],[.05,.387],[.043,.435],[0,.441]]).scale.z=.74
  for(const s of [-1,1]){
    oval(body,bronze,s*.131,.065,.028,.155,.07,.13)
    const foot=oval(body,skin,s*.051,.121,.099,.105,.035,.049)
    foot.rotation.z=s*.23
    const knee=oval(body,bronze,s*.128,.076,.12,.157,.056,.074)
    knee.rotation.z=s*.17
    for(let j=0;j<4;j++){
      const y=.023+j*.018
      line(body,j===1?gilt:bronze,[V(s*.031,y+.01,.182),V(s*.142,y,.19),V(s*.232,y+.021,.161),V(s*.272,y+.034,.084)],.007)
    }
    oval(body,bronze,s*.121,.272,-.001,.052,.106,.07).rotation.z=s*.26
    line(body,bronze,[V(s*.126,.308,0),V(s*.163,.203,.016),V(s*.147,.168,.091),V(s*.073,.151,.149)],.036,14)
    for(let j=0;j<3;j++)line(body,j===0?gilt:bronze,[V(s*(.13+j*.01),.272,.057),V(s*(.13+j*.011),.192,.091),V(s*.077,.13+j*.012,.178)],.007)
    oval(body,skin,s*.037,.147+s*.012,.16,.066,.02,.031)
    oval(body,skin,s*.021,.172,.168,.027,.009,.011).rotation.z=-s*.63
  }
  mesh(body,surface(24,24,(u,t)=>{
    const x=-.117+.248*u
    const y=.215+.154*u-t*(.092+.091*u)
    return V(x,y,.095-.039*(2*u-1)**2+.007*Math.sin(19*t+u*4))
  }),bronze)
  for(let j=0;j<5;j++){
    const h=j*.018
    line(body,j===0?gilt:bronze,[V(-.106,.221-h,.072),V(-.034,.241-h,.101),V(.047,.29-h,.096),V(.115,.359-h,.057)],.007)
  }
  const head=group(body,0,.452,0)
  head.rotation.x=.095
  oval(head,skin,0,0,.005,.073,.095,.077)
  oval(head,skin,0,-.032,.036,.055,.059,.049)
  for(const s of [-1,1]){
    oval(head,skin,s*.073,-.024,.012,.012,.048,.017)
    oval(head,bronze,s*.073,-.036,.027,.006,.021,.005)
    line(head,dark,[V(s*.009,.008,.081),V(s*.028,.014,.077),V(s*.051,.008,.063)],.0028)
    line(head,dark,[V(s*.012,-.01,.084),V(s*.028,-.013,.081),V(s*.044,-.009,.073)],.0026)
  }
  oval(head,skin,0,-.017,.085,.009,.021,.012)
  line(head,bronze,[V(-.019,-.046,.081),V(0,-.049,.086),V(.019,-.046,.081)],.0038)
  oval(head,gilt,0,.016,.081,.004)
  oval(head,dark,0,.051,-.012,.083,.068,.085)
  oval(head,dark,0,.111,-.014,.044,.041,.045)
  for(let j=0;j<5;j++)for(let k=0;k<16;k++){
    const theta=(k+.5*(j%2))*tau/16,r=.079-.0023*j*j
    oval(head,bronze,r*Math.cos(theta),.038+j*.018,r*Math.sin(theta)-.011,.011)
  }
  oval(head,gilt,0,.149,-.014,.012)
  a.scale.set(1.12,1.13,1.12)
}
function curtain(g,m){
  const silk=solid(0x996543,{map:m.lit.map,roughness:.81,side:T.DoubleSide})
  const drape=(u,t)=>{
    const fold=Math.sin(u*34+t*1.37)
    const width=.158+1.04*(1-t)**1.67
    return V(-1.345+u*width-.062*Math.sin(t*pi),3.19-t*1.26-.115*u*Math.sin(t*pi),.361+fold*(.035+.031*(1-t))+.095*Math.sin(t*pi))
  }
  mesh(g,surface(76,36,drape),silk)
  for(const u of [.96,1])line(g,gilt,Array.from({length:16},(_,j)=>drape(u,j/15)),.006)
  mesh(g,surface(42,27,(u,t)=>V(-1.344+u*(.148+.245*t)+.059*Math.sin(t*4),1.987-t*1.196+.039*Math.cos(u*14)*t,.36+.042*Math.sin(u*23+t))),silk)
  for(let i=0;i<3;i++)rod(g,gilt,V(-1.352,1.96-i*.019,.442),V(-1.174,1.923-i*.019,.435),.009)
}
export function shrine(g,m,fx){
  const timber=solid(0x452517,{map:m.dark.map,bumpMap:m.dark.map,bumpScale:.032})
  const blackwood=solid(0x271611,{map:m.dark.map})
  for(let i=-11;i<=11;i++){
    box(g,i%3?timber:blackwood,i*.294,2.072,-2.403,.288,2.844,.106)
    box(g,blackwood,i*.294+.14,2.072,-2.334,.023,2.844,.038)
  }
  for(const x of [-1.92,-1.24,.295,1.05])box(g,blackwood,x,2.071,-2.251,.094,2.83,.167)
  for(const y of [.799,1.29,2.72,3.19])box(g,blackwood,0,y,-2.291,6.48,.094,.093)
  for(const s of [-1,1]){
    box(g,blackwood,s*1.829,2.056,-.983,.13,2.835,2.744)
    for(let j=0;j<9;j++)box(g,timber,s*1.754,2.05,.22-j*.292,.048,2.8,.28)
  }
  for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
    box(g,i%2?blackwood:timber,i*.531,.648,.57-j*.49,.524,.035,.482)
  }
  curtain(g,m)
  const x=-.486,z=-1.192
  const table=group(g,x,0,z)
  for(const s of [-1,1])for(const k of [-1,1]){
    box(table,timber,s*.78,.898,k*.258,.088,.491,.105)
    box(table,blackwood,s*.78,.709,k*.258,.113,.084,.129)
    line(table,timber,[V(s*.792,.858,k*.26),V(s*.704,.983,k*.26),V(s*.566,1.031,k*.26)],.033)
  }
  box(table,blackwood,0,1.035,0,1.711,.153,.574)
  for(const y of [.968,1.089])box(table,timber,0,y,.297,1.718,.022,.044)
  for(let j=-1;j<=1;j++){
    box(table,timber,j*.499,1.03,.301,.461,.097,.021)
    oval(table,bronze,j*.499,1.037,.327,.031,.024,.012)
  }
  box(table,timber,0,1.138,0,1.919,.077,.74)
  box(table,blackwood,0,1.101,0,1.855,.02,.699)
  statue(table)
  shadow(fx,x,.668,z,3.28,1.54)
  const flames=[]
  for(const [dx,h] of [[-.593,.166],[-.397,.228],[.43,.148]]){
    const c=group(table,dx,1.177,.226)
    turned(c,bronze,[[0,0],[.095,0],[.099,.018],[.066,.036],[.043,.04],[.092,.068],[.095,.081],[0,.081]])
    cyl(c,m.paper,0,.078+h/2,0,.027,.033,h,14)
    for(let j=0;j<4;j++)oval(c,m.paper,Math.sin(j*1.64)*.028,.057+h,Math.cos(j*1.64)*.028,.006,randomDetail(.017,.046),.006)
    flames.push(V(x+dx,1.294+h,z+.226))
  }
  return flames
}

