import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {V} from './geometry.js'
import {lampPos} from './architecture.js'

export const impact=V(1.394,-.034,4.46)
const shader={
  name:'MoonPond',
  uniforms:Object.fromEntries(['color','tDiffuse','textureMatrix','phase','age','ghost','light','copy','eye','lamp','hit','low','day'].map(k=>[k,{value:null}])),
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      projected=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float phase, age, ghost, light, copy, low, day;
    uniform vec3 eye, lamp, hit;
    varying vec4 projected;
    varying vec3 world;
    float hash(vec2 p){
      vec3 p3=fract(p.xyx*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float ring(float t,float r){
      float x=(r-t*.62)*26.;
      return smoothstep(0.,.12,t)*(1.-smoothstep(.5,2.25,t))*exp(-x*x);
    }
    // Streaks follow the horizontal viewing direction, not the screen UV.
    float glint(vec3 source, vec2 dir,float ripple,float spark){
      vec2 gap=world.xz-source.xz;
      float lon=dot(gap,dir);
      float side=dot(gap,vec2(-dir.y,dir.x))+.31*ripple;
      float aim=clamp(source.y/max(.17,eye.y)*length(eye.xz),.7,3.2);
      float core=exp(-pow(abs(side)*6.33,2.));
      return smoothstep(.02,.62,lon)*exp(-pow(abs(lon-aim)*.646,2.))*(core*(.094+spark*3.26)+.102*exp(-side*side*5.));
    }
    void main(){
      vec2 dir=normalize(eye.xz+vec2(.00001));
      vec2 p=vec2(dot(world.xz,vec2(-dir.y,dir.x)),dot(world.xz,dir));
      float dist=distance(world.xz,hit.xz);
      float pulse=ring(age,dist)+ring(age-.42,dist);
      vec2 drift=vec2(cos(phase*3.),sin(phase*3.));
      float n=noise(p*vec2(4.,22.)+drift*1.2)*.7+noise(p*vec2(13.,49.)-drift)*.3;
      float ripple=n-.5+pulse*.26;
      float spark=smoothstep(.49,.86,n)*(.55+.6*sin(p.y*81.+phase*7.));
      vec2 uv=projected.xy/projected.w+vec2(ripple*.012,ripple*.024);
      vec3 reflected=vec3(.008,.024,.037);
      if(low<.5){
        reflected=texture2D(tDiffuse,uv).rgb;
        if(copy>.5)reflected=min(reflected,vec3(.08,.105,.132));
      }
      vec3 water=vec3(.003,.016,.013)*(.62+n+day*.32)+reflected*.65;
      water+=vec3(.132,.214,.221)*(pulse*.96+spark*.064);
      float first=glint(lamp,dir,ripple,spark);
      float second=glint(vec3(4.96,.55,2.153),dir,ripple,spark)*ghost;
      float interior=glint(vec3(-.45,1.5,-.37),dir,ripple,spark)*(1.-copy)*light;
      water+=vec3(1.,.329,.058)*(first+second+interior*.81);
      gl_FragColor=vec4(water,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}
export function pond(root){
  const surface=new Reflector(new T.CircleGeometry(7.895,160),{shader,textureWidth:1152,textureHeight:648,multisample:0})
  surface.rotation.x=-Math.PI/2;surface.position.y=-.054
  root.add(surface)
  const u=surface.material.uniforms,reflect=surface.onBeforeRender
  u.lamp.value=lampPos;u.hit.value=impact
  u.eye.value=V()
  surface.onBeforeRender=function(...args){if(!u.low.value)reflect.apply(this,args)}
  return (s,camera,center)=>{
    u.phase.value=s.phase;u.age.value=s.t-10.6
    u.ghost.value=s.ghost;u.light.value=s.light;u.copy.value=Number(s.copy)
    u.low.value=Number(s.low);u.day.value=s.preset
    u.eye.value.subVectors(camera.position,center).normalize()
  }
}


