import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Orthographic depth is linear. Opposing samples cancel slopes on flat surfaces.
export function finish(renderer){
  const target=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const size=new T.Vector2()
  const uniforms={
    image:{value:target.texture},depth:{value:target.depthTexture},
    texel:{value:new T.Vector2()},span:{value:0},range:{value:0}
  }
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      uniform sampler2D image,depth;
      uniform vec2 texel;
      uniform float span,range;
      varying vec2 vUv;
      float nearSample(vec2 p,float z,float r){
        float d=(z-texture2D(depth,p).r)*range;
        return d*inversesqrt(d*d+r*r)*(1.-smoothstep(.15,.63,abs(d)));
      }
      void main(){
        vec3 c=texture2D(image,vUv).rgb;
        float z=texture2D(depth,vUv).r;
        if(z<.9999){
          float occlusion=0.;
          vec3 glow=vec3(0.);
          for(int i=0;i<16;i++){
            float a=float(i)*2.39996;
            vec2 dir=vec2(cos(a),sin(a));
            float r=.025+.285*pow((float(i)+.5)/16.,1.8);
            vec2 offset=dir*texel*r/span;
            float v=nearSample(vUv+offset,z,r)+nearSample(vUv-offset,z,r);
            occlusion+=max(0.,v-.08);
            vec3 tap=texture2D(image,vUv+.28*offset).rgb;
            glow+=min(vec3(2.),max(tap-.49,0.));
          }
          c*=1.-min(.59,occlusion*.074);
          c+=glow*.009;
          c*=vec3(1.045,1.046,1.057);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  return (scene,camera,low)=>{
    if(low||!renderer.extensions.has('EXT_color_buffer_float')){
      renderer.render(scene,camera)
      return
    }
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    uniforms.texel.value.set(1/size.x,1/size.y)
    uniforms.span.value=(camera.top-camera.bottom)/camera.zoom/size.y
    uniforms.range.value=camera.far-camera.near
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}

