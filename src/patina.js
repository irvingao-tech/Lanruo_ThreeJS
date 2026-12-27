import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {noise,fbm,canvas,solid} from './materials.js'
import {mesh,V,random,tau} from './geometry.js'

const rng=random(982),sat=x=>Math.max(0,Math.min(1,x))
// Bake independent relief, pigment and roughness maps. Bark follows the curve UV.
function relief(kind){
  const n=512, bark=kind==='bark', moss=kind==='moss'
  const H=new Float32Array(n*n),R=new Uint8Array(n*n)
  const map=canvas(n,n,c=>{
    const im=c.createImageData(n,n)
    for(let k=0;k<H.length;k++){
      const u=k%n/n,v=Math.floor(k/n)/n
      const a=fbm(u*8,v*8),b=fbm(73+u*43,v*43),grit=rng(-.5,.5)
      let h=.47*a+.41*b+.12*grit
      let value=.53+(a-.5)*.71+(b-.5)*.94+.31*grit
      if(bark){
        const x=u*31+1.89*fbm(u*5,v*7)+.64*fbm(u*22,v*24)+.14*b
        const ridge=Math.abs(Math.sin(3.14*x+noise(x*2,v*4)))
        const groove=1-sat((ridge+.42*noise(x*2,v*5)-.21)*2.6)
        const fiber=noise(x*5,v*24)
        h+=ridge*.12+fiber*.18-groove*.39
        value=value*.76+.25*ridge+.26*(fiber-.5)-groove*.48
      }
      if(moss)value=.25+a*.31+grit*.58+(b-.5)*.85
      H[k]=h;R[k]=255*sat(.68+.29*a-.65*sat((b-.48)*7))
      const tone=255*sat(kind==='lime'?.79+(value-.5)*.29-.17*noise(u*43,v*3):value+.11)
      im.data.set([tone,tone*(bark?.88:.99),tone*(bark?.78:.98),255],k*4)
    }
    c.putImageData(im,0,0)
  })
  const normal=canvas(n,n,c=>{
    const im=c.createImageData(n,n)
    for(let i=0;i<H.length;i++){
      const x=H[i-1] - H[i+1] || 0,y=H[i+n]-H[i-n]||0
      const norm=V(x*3,y*3,1).normalize()
      im.data.set([128+norm.x*127,128+norm.y*127,128+norm.z*127,255],4*i)
    }
    c.putImageData(im,0,0)
  })
  const rough=canvas(n,n,c=>{
    const im=c.createImageData(n,n)
    for(let i=0;i<R.length;i++)im.data.set([R[i],R[i],R[i],255],4*i)
    c.putImageData(im,0,0)
  })
  normal.colorSpace=rough.colorSpace=T.NoColorSpace
  for(const t of [map,normal,rough])t.wrapS=t.wrapT=T.RepeatWrapping
  return (color,power,wet=false)=>solid(color,{map,normalMap:normal,normalScale:new T.Vector2(power,power),side:T.DoubleSide,roughness:wet?.71:.84,roughnessMap:wet?rough:null})
}
export function weather(m){
  const lime=relief('lime'),stone=relief('stone'),bark=relief('bark'),green=relief('moss')
  Object.assign(m,{
    bark:bark(0x756051,.87),root:bark(0x644c3e,.94),lichen:bark(0x7e8052,.9),
    granite:stone(0xbdb2a4,.74),basalt:stone(0x716f70,1.2,true),
    damp:stone(0x96939a,.74,true),lime:lime(0xdad2c8,.56),
    rubble:stone(0x666365,1.05),brick:[0x985f49,0x8e6651,0x6d4940,0x765747].map(c=>stone(c,.86)),
    turf:green(0x97a343,.88),peat:green(0x697431,.82),sprout:green(0xbcc25d,.59)
  })
  // Grazing light on wet fibres and exposed mineral edges.
  for(const material of [m.bark,m.root,m.granite,m.basalt,m.damp,m.turf,m.lime]){
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        float rim=pow(1.-abs(n.z),3.4);
        vec3 moon=normalize(mat3(viewMatrix)*vec3(.5,.74,-.49));
        float glancing=pow(max(dot(n,moon),0.),3.);
        outgoingLight+=vec3(.39,.56,.8)*rim*(.05+glancing*.82);
        #include <opaque_fragment>
      `)
    }
  }
}
// Shared spatial noise keeps split vertices of the chipped edges together.
export function hewn(parent,mat,x,y,z,w,h,d,bevel=.022,chip=.014){
  const radius=Math.min(w*.21,h*.32,d*.21,bevel)
  const geo=new RoundedBoxGeometry(w,h,d,2,radius)
  const p=geo.attributes.position,uv=geo.attributes.uv,seed=rng(0,90)
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
    const grit=noise(seed+a*37+c*18,b*36-c*23)
    const r=chip*(.23-grit**3)
    p.setXYZ(i,a+r*Math.sign(a),b+r*Math.sign(b),c+r*Math.sign(c))
    uv.setXY(i,uv.getX(i)*.74+seed,uv.getY(i)*.74+seed)
  }
  geo.computeVertexNormals()
  return mesh(parent,geo,mat,x,y,z)
}
const lump=new T.IcosahedronGeometry(1,1)
const lp=lump.attributes.position
for(let i=0;i<lp.count;i++){
  const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i)
  lp.setXYZ(i,x,y*(.64+.53*noise(5*x,7*z)),z)
}
lump.computeVertexNormals()
const tip=new T.ConeGeometry(.24,1,4)
export function cushion(parent,m,x,y,z,w,d,h=.04,count=14){
  for(let i=0;i<count;i++){
    const angle=rng(0,tau),l=Math.sqrt(rng()),s=rng( .41,.81)*(1-.53*l)
    const px=x+w*l*Math.cos(angle),pz=z+d*l*Math.sin(angle)
    const mat=i%4?m.peat:m.turf
    mesh(parent,lump,mat,px,y,pz).scale.set(w*s,h*s*1.08,d*s)
    for(let k=0;k<5;k++){
      const f=mesh(parent,tip,k===1?m.sprout:m.turf,px+rng(-w,w)*s*.61,y+h*s*.76,pz+rng(-d,d)*s*.61)
      f.scale.setScalar(rng(.028,.078))
      f.rotation.set(rng(-.89,.89),angle,rng(-.88,.88))
    }
  }
}


