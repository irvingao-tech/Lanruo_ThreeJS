import * as T from 'three'
import {V,pi,tau,random,mesh,oval,group,surface,rod,line} from './geometry.js'
import {cushion} from './patina.js'
const rand=random(2718)
export const loose=V(-3.24,6.47,.04)
const blade=surface(2,4,(u,t)=>V((u-.5)*Math.sin(t*pi)*.47,(t-.5),.12*t*t-.09*Math.abs(u-.5)))
export function leaf(parent,m,p,length){
  const a=mesh(parent,blade,m,...p)
  a.scale.setScalar(length)
  a.rotation.set(rand(-.6,1.2),rand(-pi,pi),rand(-pi,pi))
  return a
}
export function tree(g,m){
  const S=Math.sin,C=Math.cos
  // Sweep a changing radius on a transported frame. Flutes and fissures
  // are sampled in angular coordinates so they survive bends and taper.
  function limb(nodes,start,end,detail=1){
    const path=new T.CatmullRomCurve3(nodes.map(p=>V(...p)))
    const len=path.getLength(),N=Math.max(10,Math.ceil(len*(detail===2?24:13)))
    const seg=detail===2?64:detail?28:10,f=path.computeFrenetFrames(N,false)
    const seed=rand(0,tau)
    const centers=Array.from({length:N+1},(_,j)=>path.getPointAt(j/N))
    function skin(u,t,extra=0){
      const i=Math.round(t*N),a=u*tau
      const w=a+t*len*.37+.146*S(t*len*2+seed)+.089*S(a*3+t*len*1.7)
      const r=(end+(start-end)*(1-t)**.86)*(1+.076*S(t*len*6+seed)+.064*S(t*len*11))
      const groove=Math.pow(.5+.5*C(w*9+S(w*4+t*13)),4)
      const radius=r*(1+.122*S(w*5)+.091*C(w*7+t*3)-.169*groove+.052*S(23*w+t*18)+.052*S(39*a+23*t*len))+extra
      return centers[i].clone().addScaledVector(f.normals[i],C(a)*radius).addScaledVector(f.binormals[i],S(a)*radius)
    }
    const geo=surface(seg,N,(u,t)=>skin(u,t))
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(.34,3.62*start)+seed,uv.getY(i)*len*.72)
    mesh(g,geo,m.bark)
    if(detail){
      for(let j=0;j<(detail===2?38:7);j++){
        const a=rand(),first=Math.floor(rand(0,N*.87)),last=Math.min(N,first+Math.ceil(rand(5,32)))
        const width=rand(.004,.026)
        mesh(g,surface(4,last-first,(v,s)=>{
          const t=(first+s*(last-first))/N
          return skin(a-t*len*.051+.024*S(t*len*4+a*9)+(v-.5)*width*S(pi*s),t,start*.061*S(pi*s)*S(pi*v))
        }),j%8===0?m.lichen:j%3?m.bark:m.root)
      }
    }
    if(detail===2)for(let j=2;j<N;j+=3){
      const p=skin(.28+.06*S(j/N*9),j/N)
      if(p.y>1.98&&rand()<.67)cushion(g,m,...p,.144,.146,.042,8)
    }
  }
  limb([[-5.46,-.13,-.38],[-5.49,1.02,-.27],[-5.48,1.89,.12],[-5.69,2.37,.46],[-6.22,2.73,.54],[-6.46,3.17,.36],[-6.28,3.61,.14],[-5.93,4.04,-.08],[-5.63,4.43,-.28],[-5.51,5,-.25],[-5.23,5.46,-.31],[-4.74,5.87,-.38],[-4.04,6.19,-.39],[-3.73,6.54,-.44],[-3.16,6.78,-.4],[-2.84,7.24,-.29]],.627,.052,2)
  for(const [x,y,z,r] of [[-6.176,2.796,1.023,.149],[-5.455,4.816,.046,.095],[-5.11,5.466,-.03,.087]]){
    const knot=group(g,x,y,z)
    knot.rotation.y=.4
    oval(knot,m.root,0,0,0,r*.81,r,.047)
    for(let i=0;i<3;i++){
      const points=Array.from({length:21},(_,j)=>{
        const a=j*pi*.1
        return V((1+i*.18)*r*.76*C(a),r*(1+i*.39)*S(a),.028+.017*C(3*a))
      })
      line(knot,m.bark,points,r*.131)
    }
  }
  const roots=[
    [[-6.43,3.35,.4],[-6.34,2.84,.69],[-5.95,2.56,.97],[-5.67,2.25,1.09],[-5.56,1.96,1.18],[-5.68,1.48,1.31],[-5.66,1.21,1.74],[-5.86,.88,2.11],[-5.98,.82,2.57],[-6.12,.59,2.93]],
    [[-6.14,2.88,.64],[-5.82,2.56,.78],[-5.48,2.05,.82],[-5.41,1.68,.91],[-5.55,1.23,.92],[-5.21,.83,1.17],[-5.24,.36,1.48],[-4.87,.04,1.85]],
    [[-6.31,2.98,.51],[-6.11,2.52,.91],[-6.09,2.22,1.31],[-6.27,1.99,1.67],[-6.43,1.17,1.79],[-6.41,.52,2.22],[-6.83,.05,2.93]],
    [[-5.75,2.41,.62],[-5.18,2.27,.37],[-4.98,2.08,.46],[-4.81,1.59,.45],[-4.5,1.23,.68],[-4.45,.72,.59]],
    [[-6.2,2.61,.53],[-6.25,1.95,.41],[-6.17,1.45,.32],[-6.54,.91,.09],[-6.61,.3,-.32],[-7.24,.03,-.54]]
  ]
  roots.forEach((p,j)=>limb(p,j<3?.255:.19,.012,2))
  for(const p of roots){
    for(let k=2;k<p.length-1;k++){
      const [x,y,z]=p[k]
      limb([p[k], [x+.045,y-.16,z+.12],[x-.031,y-.37,z+.31],[x+.047,y-.47,z+.38]],.036,.002,0)
    }
  }
  for(let i=0;i<10;i++){
    const a=i*tau/10
    limb([[-5.56,1.85,.02],[-5.58+.51*C(a),1.06,.54*S(a)],[-5.61+.74*C(a),.42,.91*S(a)],[-5.61+1.16*C(a),.13,1.23*S(a)],[-5.6+1.84*C(a),.016,1.86*S(a)]],.241,.014)
  }
  // Secondary scaffold, then fine spur shoots and rosettes of individual leaves.
  function twig(p,dir,r,depth){
    let a=p.clone(),d=dir.clone()
    for(let j=0;j<4;j++){
      const b=a.clone().addScaledVector(d,.25).add(V(rand(-.086,.086),rand(-.083,.077),rand(-.08,.08)))
      b.y=Math.min(b.y,(8.79-.342*Math.hypot(b.x,b.z))/.94,7.52)
      const size=r*(1-j*.174)
      rod(g,m.bark,a,b,size,size*.8,7)
      if(depth>0&&(j===1||j===3)){
        const side=d.clone().multiplyScalar(.29).add(V(rand(-.44,.44),rand(-.46,.43),rand(-.31,.31)))
        twig(b,side,r*.51,depth-1)
      }
      if(depth===0&&j===2&&rand()<.68){
        for(let k=0;k<rand(3,6);k++){
          const v=V(rand(-1,1),rand(-.77,.55),rand(-.8,.8)).normalize()
          const l=rand(.133,.281)
          const o=leaf(g,m.leaf[Math.floor(rand(0,4))],b.clone().addScaledVector(v,l*.52),l)
          o.quaternion.setFromUnitVectors(V(0,1,0),v);o.rotateY(rand(-1.5,1.5))
          o.scale.x*=.76
        }
      }
      a=b
    }
  }
  twig(V(-2.84,7.24,-.29),V(.82,.19,.31),.052,2)
  for(const [radius,pts] of [
    [.126,[[-5.57,6.18,-.71],[-5.29,6.53,-.72],[-5.32,6.86,-.69],[-5.18,7.16,-.7]]],
    [.104,[[-6.51,5.2,.38],[-6.49,5.67,.49],[-6.21,5.9,.68],[-6.14,6.16,.74]]],
    [.087,[[-7.01,3.26,.83],[-7.19,3.69,.82],[-7.04,3.91,.77],[-7.1,4.16,.84]]],
    [.29,[[-5.54,4.71,-.24],[-5.99,4.99,.21],[-6.42,5.09,.35],[-6.77,5.47,.44],[-7.14,5.36,.52],[-7.46,5.07,.56],[-7.96,5.05,.53]]],
    [.24,[[-5.33,5.27,-.28],[-5.61,5.79,-.75],[-5.6,6.24,-.78],[-6,6.54,-.88],[-6.41,6.51,-1],[-6.85,6.68,-1.15]]],
    [.187,[[-4.54,5.98,-.36],[-4.13,6.41,-.54],[-4.29,6.85,-.62],[-4.7,7.07,-.53],[-4.86,7.45,-.56]]],
    [.203,[[-4.3,6.05,-.35],[-3.73,6.21,.01],[-3.22,6.45,.04],[-2.84,6.34,.19],[-2.25,6.53,.19],[-1.68,6.31,.26],[-1.09,6.49,.11],[-.34,6.46,.25]]],
    [.21,[[-5.57,4.74,-.19],[-5.44,5.09,-1.1],[-5.86,5.51,-2.1],[-5.47,5.94,-3.16],[-4.93,6.04,-3.63]]],
    [.155,[[-6.37,2.87,.61],[-6.95,3.05,.71],[-7.06,3.37,.83],[-7.41,3.44,.91],[-7.59,3.33,1.07]]],
    [.117,[[-3.24,6.75,-.38],[-2.92,7.02,-.47],[-2.38,7.12,-.41],[-2.07,6.95,-.31],[-1.52,7.01,-.38]]]
  ]){
    limb(pts,radius,.028)
    for(let j=2;j<pts.length;j++){
      const side=j%2?1:-1
      twig(V(...pts[j]),V((pts[j][0]<-4.4?-1:1)*rand(.39,.98),side*rand(.19,.63),rand(-.61,.62)),.038,2)
    }
  }
}




