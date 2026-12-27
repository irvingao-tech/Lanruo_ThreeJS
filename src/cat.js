import * as T from 'three'
import {V,mesh,group,oval,line,pi,tau,surface} from './geometry.js'
import {solid,basic,shadow} from './materials.js'
import {tileHeight} from './roof.js'

const S=Math.sin,C=Math.cos,smooth=T.MathUtils.smoothstep
const up=V(0,1,0)
const fur=solid(0x0e1015,{roughness:.64,side:T.DoubleSide})
fur.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(normal.z),3.);
    outgoingLight+=vec3(.115,.193,.29)*edge*(.32+.68*max(normal.y,0.));
    #include <opaque_fragment>
  `)
}
const inside=solid(0x603c3b,{side:T.DoubleSide})
const eye=basic(0xedbd56)
const whisker=solid(0x636778)
const strideTime=30/36
// At each end the cat turns toward the courtyard before reversing direction.
function pose(seconds){
  const t=((seconds+2)%30+30)%30,k=t%15,way=t<15?1:-1
  const travel=Math.max(0,Math.min(1,k/12.5))
  const dist=travel-Math.sin(tau*travel)*.045
  const angle=(way===1?0:-pi)-pi*smooth(k,12.45,14.39)
  const x=way*(dist*6.54-3.27),z=1.53+.035*S(seconds*tau/15)
  return {x,z,angle,y:tileHeight(x,z),pace:seconds*tau/strideTime,turn:smooth(k,12.24,12.98)*(1-smooth(k,13.92,14.61))}
}
function footprint(t,fore,side){
  const {x,z,angle}=pose(t)
  const px=x+C(angle)*fore*.213+S(angle)*side*.066
  const pz=z-S(angle)*fore*.213+C(angle)*side*.066
  const spacing=5.48/23
  const offset=Math.abs(px-Math.round(px/spacing)*spacing)
  const relief=Math.sqrt(Math.max(0,.085**2-Math.max(0,offset-.034)**2))
  return V(px,tileHeight(px,pz)+relief-.081,pz)
}
function limb(a,b,o,width){
  const dir=b.clone().sub(a)
  o.position.copy(a).lerp(b,.5)
  o.scale.set(width,dir.length()*.615,width*.91)
  o.quaternion.setFromUnitVectors(up,dir.normalize())
}
function headModel(body){
  const h=group(body)
  oval(h,fur,0,0,0,.122,.117,.119)
  oval(h,fur,.072,-.033,0,.081,.064,.091)
  oval(h,inside,.152,-.019,0,.013,.012,.018)
  for(const side of [-1,1]){
    oval(h,fur,.101,-.039,.033*side,.051,.039,.044)
    const ear=group(h,-.021,.062,side*.073)
    ear.rotation.x=side*.252
    ear.userData.side=side
    for(const inner of [false,true]){
      mesh(ear,surface(14,9,(u,v)=>{
        const a=tau*u,r=(1-v)**.77
        return V(.024*v+(inner?.016:0)+C(a)*r*(inner?.027:.041),.127*v,.014*side*v+S(a)*r*(inner?.036:.064))
      }),inner?inside:fur)
    }
    const e=group(h,.101,.012,side*.061)
    e.rotation.y=-side*.49
    oval(e,eye,0,0,0,.01,.015,.021)
    oval(e,fur,.009,0,0,.003,.014,.005)
    for(let j=0;j<3;j++)line(h,whisker,[V(.112,-.039,.052*side),V(.123,-.024-.012*j,.102*side),V(.107,-.009-j*.026,side*.175)],.00096,4)
  }
  return h
}
export function roofCat(root){
  const cat=group(root),body=group(cat),head=headModel(body)
  // A single continuous ribcage and pelvis, with separate shoulder blades.
  const spine=new T.CatmullRomCurve3([
    V(-.335,.336,.004),V(-.293,.347,.087),V(-.211,.364,.119),V(-.078,.355,.105),
    V(.061,.345,.114),V(.191,.363,.106),V(.275,.394,.078),V(.334,.456,.049)
  ])
  mesh(body,surface(24,42,(u,t)=>{
    const q=spine.getPoint(t)
    return V(q.x,q.y+q.z*C(tau*u)*1.19,q.z*S(tau*u))
  }),fur)
  oval(body,fur,.269,.412,0,.101,.154,.093).rotation.z=-.61
  const legs=[]
  for(const front of [1,-1])for(const side of [1,-1]){
    const parts=Array.from({length:4},()=>oval(cat,fur,0,0,0,.04))
    const phase=(front===1?0:.24)+(side===1?.5:0)
    legs.push({front,side,phase,parts})
  }
  const tailGeo=new T.PlaneGeometry(1,1,12,32)
  const tail=mesh(body,tailGeo,fur)
  tail.frustumCulled=false
  const tip=oval(body,fur,0,0,0,.022)
  shadow(cat,0,.012,0,1.18,.56,.96)
  return seconds=>{
    const {x,y,z,angle,pace,turn}=pose(seconds)
    const p=seconds*tau/30
    cat.position.set(x,y,z);cat.rotation.y=angle
    body.position.set(0,.011*C(2*pace)+.005*S(p*7),.014*S(pace))
    body.rotation.x=.043*S(pace)
    head.position.set(.348,.477+.014*S(2*pace)+.023*turn,0)
    head.rotation.set(.057*S(p*7),-.24*C(angle)-.47*turn,.061*C(p*5)-.09)
    const blink=Math.max(.06,1-Math.pow(Math.max(0,C(p*7)),210))
    for(const o of head.children){
      if(o.userData.side){
        const s=o.userData.side
        o.rotation.x=s*(.252+.37*Math.max(0,S(5*p+s))**12)
        o.rotation.z=.09*C(3*p+s)+.2*turn
      }else if(o.isGroup)o.scale.y=blink
    }
    for(const {front,side,phase,parts} of legs){
      // World-space stance points stay fixed until the next swing.
      const cycle=seconds/strideTime+phase
      const step=(Math.floor(cycle)-phase)*strideTime
      const swing=smooth(cycle-Math.floor(cycle),.56,1)
      const foot=footprint(step+.28*strideTime,front,side)
      if(swing>0)foot.lerp(footprint(step+1.28*strideTime,front,side),swing)
      foot.sub(cat.position).applyAxisAngle(up,-angle)
      foot.y+=.027+S(swing*pi)*.118
      const hip=V(front*.208,.358+body.position.y,.064*side+body.position.z)
      const wrist=foot.clone().add(V(front>0?-.023:-.069,front>0?.071:.123,0))
      const joint=hip.clone().lerp(wrist,.54)
      const bend=Math.sqrt(Math.max(.0004,.164**2-.25*hip.distanceToSquared(wrist)))
      joint.x-=front*bend
      limb(hip,joint,parts[0],front>0?.066:.084)
      limb(joint,wrist,parts[1],.036)
      limb(wrist,foot,parts[2],.027)
      parts[3].position.copy(foot);parts[3].scale.set(.047,.027,.033)
    }
    const curve=new T.CatmullRomCurve3([
      V(-.24,.376,0),V(-.414,.435,.047*S(3*p)),V(-.49,.589,.071*S(3*p-.6)),
      V(-.514+.045*C(4*p),.729+.045*S(3*p),.124*S(3*p-1.1)),
      V(-.57+.052*C(4*p),.797+.039*S(3*p),.161*S(3*p-1.49)),
      V(-.64+.056*C(4*p),.747+.04*S(3*p),.166*S(3*p-1.65))
    ])
    const frames=curve.computeFrenetFrames(32,false)
    const pos=tailGeo.attributes.position
    for(let i=0;i<=32;i++){
      const v=curve.getPointAt(i/32),r=.041-.019*i/32
      for(let j=0;j<=12;j++){
        const a=j*tau/12
        pos.setXYZ(i*13+j,...v.clone().addScaledVector(frames.normals[i],C(a)*r).addScaledVector(frames.binormals[i],S(a)*r))
      }
    }
    tip.position.copy(curve.getPoint(1))
    pos.needsUpdate=true;tailGeo.computeVertexNormals()
  }
}


