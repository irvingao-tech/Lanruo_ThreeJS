import * as T from 'three'
export const center = new T.Vector3(0,2.91,0)
export const wide = aspect => aspect >= 1.48
export function frame(camera, aspect, copy) {
  const side = wide(aspect) && copy
  const h = Math.max(12.64, (side ? 22.98 : 18.6)/aspect)
  const w = h * aspect, offset = side ? w*.117 : 0
  Object.assign(camera,{left:-w/2-offset, right:w/2-offset, top:h/2,bottom:-h/2})
  camera.updateProjectionMatrix()
}
export function view(camera, azimuth=16, tilt=12) {
  camera.position.setFromSphericalCoords(32,T.MathUtils.degToRad(90-tilt),T.MathUtils.degToRad(azimuth)).add(center)
  camera.lookAt(center)
}



