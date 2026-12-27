import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const pi=Math.PI, tau=pi*2, V=(...p)=>new T.Vector3(...p)
export function random(seed){
  return (min=0,max=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return min+(max-min)*seed/4294967296
  }
}
export function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m)
  o.castShadow=o.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial
  parent.add(o)
  o.position.set(x,y,z)
  return o
}
export function group(parent,x=0,y=0,z=0){
  const o=new T.Group()
  o.position.set(x,y,z);parent.add(o);return o
}
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,9,6), cylinders=new Map()
export function box(parent,m,x,y,z,w,h,d){
  const o=mesh(parent,cube,m,x,y,z)
  if(w>h && w>d){o.rotation.z=pi/2;o.scale.set(h,w,d)}
  else if(d>h){o.rotation.x=pi/2;o.scale.set(w,d,h)}
  else o.scale.set(w,h,d)
  return o
}
export function cyl(parent,m,x,y,z,rt,rb,h,n=16){
  const ratio=rt/rb,key=n+':'+ratio
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(ratio,1,1,n))
  const o=mesh(parent,cylinders.get(key),m,x,y,z)
  o.scale.set(rb,h,rb);return o
}
export function oval(parent,m,x,y,z,w,h=w,d=w){
  const o=mesh(parent,ball,m,x,y,z);o.scale.set(w,h,d);return o
}
export function rod(parent,m,a,b,r,tip=r,n=8){
  const v=b.clone().sub(a),o=cyl(parent,m,...a.clone().lerp(b,.5),tip,r,v.length(),n)
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function line(parent,m,points,r,n=8){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(8,points.length*3),r,n),m)
}
export function surface(w,h,fn){
  const g=new T.PlaneGeometry(1,1,w,h),pos=g.attributes.position
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn((i%(w+1))/w,Math.floor(i/(w+1))/h))
  g.computeVertexNormals();return g
}
// Bake local transforms once. Repeated shapes share GPU buffers, unique meshes share a draw.
export function batch(root){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(), materials=new Map()
  root.traverse(o=>{
    if(!o.isMesh)return
    if(!materials.has(o.material))materials.set(o.material,new Map())
    const sets=materials.get(o.material)
    if(!sets.has(o.geometry))sets.set(o.geometry,[])
    sets.get(o.geometry).push(inv.clone().multiply(o.matrixWorld))

  })
  root.clear()
  for(const [m,sets] of materials){
    const unique=[]
    for(const [g,ms] of sets){
      if(ms.length>=6){
        const o=new T.InstancedMesh(g,m,ms.length)
        ms.forEach((mat,i)=>o.setMatrixAt(i,mat))
        root.add(o)
        o.castShadow=o.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial
      }else for(const mat of ms)unique.push((g.index?g.toNonIndexed():g.clone()).applyMatrix4(mat))
    }
    if(unique.length)mesh(root,unique.length===1?unique[0]:mergeGeometries(unique),m)
  }
}

