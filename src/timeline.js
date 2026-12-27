import * as T from 'three'
import {V,tau,pi,random,mesh,oval,group} from './geometry.js'
import {canvas,fbm,glow} from './materials.js'
import {impact} from './water.js'
import {loose,leaf} from './tree.js'
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
export function story(time,copy,preset,low){
  const t=((time%30)+30)%30,phase=t*tau/30
  const encounter=ease(t,19,19.93)*(1-ease(t,23.31,24))
  const wind=ease(t,12,16.5)*(1-ease(t,18.4,19.3))
  return {t,phase,wind,copy,preset,low,
    angle:16+9*ease(t,6,12)*(1-ease(t,24,30)),
    ghost:copy?encounter:0, light:copy?1:1-.95*encounter,
    first:ease(t,0,2.6)*(1-ease(t,27,30)),
    second:ease(t,18.8,20.7)*(1-ease(t,26,29))}
}
function silk(root){
  const w=12,h=80
  const g=new T.PlaneGeometry(1,1,w,h),pos=g.attributes.position
  const map=canvas(192,256,(c,W,H)=>{
    for(let i=0;i<W;i++){
      const a=i/W,edge=Math.min(i,W-i)
      c.fillStyle='rgba(255,249,232,'+(edge<4?.93:edge<9?.23:.34+.18*Math.cos(a*13)+.055*Math.sin(a*79))+')'
      c.fillRect(i,0,1,H)
    }
  })
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})
  const veil=mesh(root,g,mat)
  veil.frustumCulled=false
  const hems=[0,1].map(()=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(3*(h+1)),3))
    const o=new T.Line(geo,new T.LineBasicMaterial({color:0xfff8ec,opacity:.66,transparent:true,depthWrite:false}))
    o.frustumCulled=false;root.add(o);return geo.attributes.position
  })
  return ({phase,t})=>{
    // The last fold settles a beat after the wind reaches the window.
    const stop=ease(t,18.2,19.4)*(1-ease(t,24,28.3))
    phase+=(19.4*tau/30-phase)*stop
    for(let i=0;i<=h;i++){
      const u=i/h,a=t-.89*u
      const lift=ease(a,12.3,16.3)*(1-ease(a,23.68,28.8))
      const f=phase*3-10*u,wave=phase*5-14*u
      const x=2.72+u*(1.641+2.12*lift)+.256*u*Math.sin(f)
      const y=2.812-2.49*u-.33*lift*Math.sin(u*pi*1.97)+.188*u*Math.sin(wave)
      const z=1.006+u*(2.28-.36*lift)+.197*u*Math.cos(f)
      const twist=Math.sin(phase*3.0-u*9)*1.17
      for(let j=0;j<=w;j++){
        const v=j/w-.5,d=v*(.232+.291*Math.sin(u*pi)+.031*u)
        const fold=.044*Math.sin(v*10+u*18+Math.sin(phase*5)*u)
        const px=x+d*Math.cos(twist),py=y+d*Math.sin(twist)+fold,pz=z-d*.71+fold*.56
        pos.setXYZ(i*(w+1)+j,px,py,pz)
        if(j===0||j===w)hems[j/w].setXYZ(i,px,py,pz)
      }
    }
    pos.needsUpdate=true;hems.forEach(a=>a.needsUpdate=true)
  }
}
function mist(root){
  const tex=canvas(384,96,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let i=0;i<w*h;i++){
      const x=(i%w)/w,y=Math.floor(i/w)/h
      im.data.set([159,188,211,255*Math.sin(x*pi)**2*Math.sin(y*pi)**2*Math.max(0,fbm(x*6,y*3)-.22)],i*4)
    }
    c.putImageData(im,0,0)
  })
  const clouds=[[-4.5,.55,3.31],[-3,.32,5.36],[5,.42,1.96],[.15,.31,4.46],[0,.41,-5.62],[-4,.54,-4.9],[4.61,.45,-3.211]]
  const fog=clouds.map(p=>{
    const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}))
    sprite.scale.set(6.35,1.41,1);root.add(sprite);return sprite
  })
  return ({phase,preset,t})=>fog.forEach((o,j)=>{
    o.position.set(...clouds[j]);o.position.x+=Math.sin(phase+j)*.94
    o.material.opacity=(preset===2?.93:.345)+.107*Math.sin(phase*2+j)
    if(j===3)o.material.opacity=.086+.95*ease(t,24,26)*(1-ease(t,27,29.76))
  })
}
export function motion(root,m){
  const veil=silk(root),fog=mist(root)
  const falling=leaf(root,m.leaf[2],loose,.275)
  const path=new T.CatmullRomCurve3([loose,V(-3.33,6.22,1.72),V(-2.38,4.85,2.81),V(-.684,3.51,3.21),V(-.488,2.12,3.86),V(.932,.94,4.14),impact])
  const breeze={value:0}
  for(const material of m.leaf){
    material.onBeforeCompile=shader=>{
      shader.uniforms.breeze=breeze
      shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        #ifdef USE_INSTANCING
          vec3 p = instanceMatrix[3].xyz;
          mvPosition.x += breeze*smoothstep(3.,5.,p.y)*(.064+.049*sin(p.x*6.+p.z*8.));
          gl_Position=projectionMatrix*mvPosition;
        #endif`)
    }
  }
  return s=>{
    const {phase,t}=s
    breeze.value=ease(t,11.9,13.55)*(1-ease(t,18.65,19.1))*(1+.26*Math.sin(phase*13))
    const u=ease(t,5,10.6)
    falling.position.copy(path.getPoint(u))
    falling.rotation.set(.2+u*4.5*pi,Math.sin(phase*4)*(1-u),u*6*pi+.37*Math.sin(phase*8))
    const scale=t<27?1-ease(t,25.17,26.75):ease(t,27,29.91)
    falling.scale.setScalar(.275*scale)
    if(t>=27){falling.position.copy(loose);falling.rotation.x=.2;falling.rotation.y=Math.sin(phase*4)}
    veil(s);fog(s)
  }
}





