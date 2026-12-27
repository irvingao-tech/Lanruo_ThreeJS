import * as T from 'three'
import {pi,tau,V,box,mesh,group,rod,cyl,line,oval,random} from './geometry.js'
import {sign,basic,canvas,shadow,glow,solid} from './materials.js'
import {roof} from './roof.js'
const rand=random(847)
function lattice(parent,m,x,y,z,w,h,door){
  const g=group(parent,x,y,z),bottom=door?.79:0
  const b=(mat,x,y,w,h,z=0,d=.077)=>box(g,mat,x,y,z,w,h,d)
  for(const s of [-1,1]){
    b(m.wood,s*(w/2-.037),h/2,.074,h,0,.119)
    b(m.lit,s*(w/2-.061),h/2,.009,h,.055,.018)
    b(m.lit,s*(w/2-.093),h/2,.02,h,.032)
  }
  for(const yy of [bottom+.05,h-.05])b(m.wood,0,yy,w-.06,.1,0,.106)
  if(door){
    b(m.dark,0,.39,w-.062,.78)
    for(let j=-1;j<=1;j++)b(m.wood,j*(w-.2)/3,.387,(w-.215)/3,.61,.02,.057)
    for(const yy of [.083,.69]){
      b(m.wood,0,yy,w-.1,.078,.037)
      b(m.lit,0,yy+.022,w-.106,.011,.079,.009)
      for(const s of [-1,1])oval(g,m.iron,s*(w/2-.111),yy,.083,.015,.015,.008)
    }
  }
  const mid=(bottom+h)/2,l=h-bottom-.14
  for(let j=-2;j<=2;j++){
    const px=j*(w-.18)/6
    if(rand()<.076) b(m.wood,px,mid+l*.23,.025,l*.51)
    else b(m.wood,px,mid,.026,l)
    for(const k of [-1,1])if(rand()>.08){
      b(m.wood,px,k*l*(j%2?.22:.31)+mid,(w-.18)/3,.026,.006)
    }
  }
  for(const k of [-1,1])b(m.wood,0,mid+k*l*.395,w-.1,.035)
  return g
}
function courtyardHall(g,m){
  // Stone plinth, joists and individual paving slabs
  for(const sx of [-4.36,-2.85,-1.56,0,1.56,2.85,4.36]){
    for(const z of [-4.18,-1.6,1.41])box(g,m.slate,sx,.21,z,.43,.53,.51)
  }
  for(const z of [-4.1,-2.42,-.56,1.43])box(g,m.dark,0,.395,z,9.28,.21,.33)
  for(let i=-5;i<=5;i++)for(let j=0;j<7;j++){
    box(g,j<5?m.ink:(rand()<.4?m.pale:m.stone),i*.864,.558,-4.125+j*.897,.853,.186,.887)
  }
  box(g,m.ink,0,2.12,-4.17,8.75,2.91,.135)
  box(g,m.plaster,0,2.08,-4.262,8.72,2.87,.09)
  for(let i=0;i<5;i++)for(let j=-8;j<=8;j++)if(rand()<.92-i*.19){
    box(g,rand()<.4?m.clay:m.stone,j*.48+(i%2)*.22,.747+i*.18,-4.312,.465,.167,.04)
  }
  for(const x of [-2.82,2.82]){
    const w=group(g,x,1.55,-4.356)
    w.rotation.y=pi
    box(w,m.black,0,.68,0,1.85,1.48,.1)
    for(const s of [-1,1])lattice(w,m,s*.465,0,.082,.92,1.43,false)
    if(x<0)for(let i=0;i<4;i++){
      const board=group(w,.44,.218+i*.313,.16)
      board.rotation.z=.06*(i-2);box(board,m.wood,0,0,0,1.05,.262,.061)
    }
    for(const yy of [-.045,1.48])box(w,m.wood,0,yy,0,2.14,.116,.26)
  }
  for(const s of [-1,1]){
    const side=group(g,s*4.348,0,-1.65)
    side.rotation.y=pi/2*s
    for(let j=-9;j<=9;j++){
      box(side,rand()<.48?m.dark:m.wood,j*.27,2.12,0,.264,2.89,.116)
    }
    for(const yy of [.85,1.24,3.17,3.52])box(side,m.red,0,yy,0,5.36,.14,.18)
    for(const x of [-1,1])box(side,m.red,x,2.125,0,.197,2.91,.204)
    for(const x of [-4.36,-1.56,1.56,4.36]){
      const z=s===1?1.05:-4.19
      cyl(g,m.stone,x,.744,z,.23,.26,.185)
      cyl(g,m.pale,x,.846,z,.226,.242,.06)
      cyl(g,m.red,x,2.18,z,.158,.186,2.72,24)
      for(const y of [.932,3.06,3.26])cyl(g,m.dark,x,y,z,.186,.191,.052)
      for(const axis of [0,pi/2]){
        const rack=group(g,x,3.29,z)
        rack.rotation.y=axis
        for(let j=0;j<3;j++){
          const l=.3+j*.25
          box(rack,j===1?m.red:m.dark,0,j*.14,0,l,.115,.25)
          for(const k of [-1,1])box(rack,m.wood,k*l*.429,.063+j*.14,0,.129,.147,.24)
        }
      }
    }
    for(const yy of [3.235,3.559])box(g,m.red,0,yy,s===1?1.03:-4.18,9.47,.189,.28)
    box(g,m.dark,0,3.41,s===1?1.03:-4.18,9.1,.165,.291)
    for(let i=-1;i<=1;i++){
      const x=s*2.948+i*.808
      box(g,m.black,x,2,.798,.815,2.49,.073)
      lattice(g,m,x,.665,.92,.81,2.496,true)
    }
    const door=group(g,s*1.407,.667,.936)
    door.rotation.y=s*(s===-1?-1.333:-.39)
    lattice(door,m,-s*.351,0,0,.703,2.5,true)
    oval(door,m.brass,-s*.581,.973,.096,.024)
    for(const k of [-1,1])box(door,m.lit,-s*.35,.726+k*.027,.075,.576,.012,.016)
    for(const yy of [.24,1.39,2.19])cyl(door,m.iron,0,yy,0,.036,.036,.174,12)
    box(g,m.wood,s*1.442,1.95,.904,.11,2.59,.18)
  }
  box(g,m.dark,0,3.664,-1.65,10.36,.19,6.34)
  box(g,m.wood,0,.702,1,2.95,.109,.198)
  for(const x of [-.91,.91])box(g,m.dark,x,3.416,1.288,.084,.175,.612)
  box(g,m.ink,0,3.123,1.568,2.515,.754,.124)
  mesh(g,new T.PlaneGeometry(2.495,.743),sign(),0,3.123,1.632)
  for(const s of [-1,1])for(const k of [-1,1])oval(g,m.brass,s*1.152,3.123+k*.298,1.639,.042,.042,.019)
}
import {shrine} from './shrine.js'
export const lampPos=V(1.108,1.118,1.531)
function luggage(g,m,effects){
  const chest=group(g,.153,.656,1.5)
  chest.rotation.y=-.085
  chest.scale.set(1,.91,.94)
  box(chest,m.dark,0,.261,0,1.01,.522,.603)
  for(let i=0;i<13;i++)box(chest,i%3===0?m.lit:m.wood,0,.034+i*.0396,0,1.036,.034,.636)
  for(const y of [.02,.408,.532])box(chest,m.iron,0,y,0,1.06,.043,.659)
  for(const x of [-.348,.348]){
    box(chest,m.root,x,.279,0,.079,.565,.68)
    for(const y of [.099,.46])oval(chest,m.brass,x,y,.344,.02)
  }
  box(chest,m.brass,0,.387,.339,.149,.139,.03)
  oval(chest,m.iron,0,.377,.36,.031)
  for(let j=0;j<2;j++){
    const scroll=group(chest,.023,.728,.105-.184*j)
    scroll.rotation.y=.14-j*.17
    for(const [w,r,mat] of [[.84,.036,m.dark],[.72,.085,m.paper],[.061,.089,m.red]]){
      rod(scroll,mat,V(-w/2,0,0),V(w/2,0,0),r,r,16)
    }
  }
  for(let j=-1;j<=1;j++){
    const book=group(chest,.063,.582+j*.042,-.014)
    book.rotation.y=.08*j
    box(book,m.paper,0,0,0,.591,.038,.324)
    for(const s of [-1,1])box(book,m.iron,0,s*.018,0,.609,.005,.34)
  }
  const string=solid(0xb99363)
  for(const x of [-.34,.34]){
    for(let j=0;j<3;j++)line(chest,string,[V(x+j*.012,-.004,-.33),V(x+j*.012,.53,-.338),V(x+j*.012,.569,0),V(x+j*.012,.546,.331),V(x+j*.012,.038,.344)],.006)
    for(let y=.08;y<.5;y+=.063)oval(chest,m.brass,x,y,.348,.008)
  }
  line(chest,string,[V(0,.735,-.16),V(0,.772,.082),V(-.026,.658,.267),V(.005,.484,.359),V(-.033,.267,.361)],.012)
  oval(chest,m.brass,-.032,.267,.362,.026)
  cyl(chest,m.red,-.033,.181,.357,.014,.04,.151,12)
  const lamp=group(g,...lampPos)
  lamp.rotation.y=-.16
  const paper=canvas(1024,384,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    ;['#d56515','#ffb739','#fff7ad','#ffcf55','#e57712'].forEach((col,i)=>grad.addColorStop(i/4,col))
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    // Ink-painted grass and flower silhouettes on each paper panel.
    c.strokeStyle='#73290ec9';c.lineWidth=2
    for(let i=0;i<8;i++){
      const x=128*i+63
      for(let j=0;j<8;j++){
        const xx=x+rand(-49,49),yy=rand(76,298)
        c.beginPath();c.moveTo(x+rand(-26,26),390)
        c.quadraticCurveTo(x+rand(-38,38),yy+24,xx,yy);c.stroke()
        c.fillStyle='#7e32168f'
        for(let k=0;k<3;k++){
          c.beginPath();c.ellipse(xx,yy+21*k,3,rand(10,21),k%2?.66:-.66,0,tau);c.fill()
        }
        if(j%3===1)for(let k=0;k<6;k++){
          c.beginPath();c.ellipse(xx+Math.cos(k)*6,yy+Math.sin(k)*6,5,7,k,0,tau);c.fill()
        }
      }
    }
    for(let j=0;j<860;j++){c.fillStyle='#92360216';c.fillRect(rand(0,w),rand(0,h),.85,rand(12,60))}
  })
  cyl(lamp,basic(0xffffff,{map:paper}),0,.006,0,.2,.2,.552,8)
  for(const s of [-1,1]){
    cyl(lamp,m.iron,0,.302*s,0,.248,.25,.063,8)
    cyl(lamp,m.brass,0,.254*s,0,.211,.211,.025,8)
  }
  for(let j=0;j<8;j++)cyl(lamp,m.iron,.202*Math.cos(j*pi/4),0,.202*Math.sin(j*pi/4),.013,.013,.59,6)
  cyl(lamp,m.iron,0,.361,0,.089,.258,.074,8)
  cyl(lamp,m.iron,0,-.377,0,.153,.189,.112,8)
  cyl(lamp,m.iron,0,.423,0,.059,.088,.058)
  line(lamp,m.iron,[V(-.103,.39,0),V(-.086,.496,0),V(0,.537,0),V(.086,.496,0),V(.103,.39,0)],.012)
  for(let j=0;j<4;j++){
    const a=j*pi/2+.395
    cyl(lamp,m.iron,Math.sin(a)*.179,-.38,Math.cos(a)*.179,.013,.021,.166,8)
  }
  shadow(effects,.36,.657,1.58,2.44,1.17)
  shadow(effects,1.14,.658,1.54,.91,.83)
  glow(effects,1.174,1.114,1.755,1.76,.43)
}
export function architecture(g,m,effects){
  courtyardHall(g,m)
  roof(g,m)
  luggage(g,m,effects)
  return shrine(g,m,effects)
}








