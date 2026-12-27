import url from '../sound/M500002Up8H42WHtA6.mp3'

const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')

export function music(icon){
  const el=id=>document.getElementById(id)
  const button=el('music'), panel=el('player'), song=el('song')
  const volume=el('volume'),seek=el('track')
  song.volume=.4
  song.loop=true
  const sync=()=>{
    const playing=!song.paused
    button.classList.toggle('playing',playing)
    el('musicPlay').innerHTML=icon(playing?'pause':'play')
    el('musicPlay').setAttribute('aria-label',playing?'暂停音乐':'播放音乐')
    el('repeat').setAttribute('aria-pressed',song.loop)
    el('mute').innerHTML=icon(song.muted||!song.volume?'muted':'volume')
    volume.value=song.muted?0:song.volume*100
    seek.max=song.duration||1
    seek.value=song.currentTime
    el('duration').textContent=clock(song.currentTime)+' / '+clock(song.duration||0)
    el('audioState').textContent=song.error?'无法加载音乐':playing?'播放中':'已暂停'
  }
  for(const name of ['loadedmetadata','timeupdate','playing','pause','ended','volumechange','error'])song.addEventListener(name,sync)
  const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false')}
  button.onclick=()=>{
    panel.hidden=!panel.hidden
    button.setAttribute('aria-expanded',String(!panel.hidden))
  }
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#soundControl'))close()})
  document.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyH')close()})
  // Retry audible autoplay only until the first permitted gesture.
  let pending=true
  async function play(){
    try{
      await song.play()
      pending=false
    }catch(e){
      if(e.name==='NotAllowedError')el('audioState').textContent='点击播放'
    }
  }
  const unlock=e=>{
    if(!pending||e.target.closest('#player'))return
    play()
  }
  document.addEventListener('click',unlock)
  document.addEventListener('keydown',unlock)
  el('musicPlay').onclick=()=>{
    pending=false
    if(song.paused)play()
    else song.pause()
  }
  el('repeat').onclick=()=>{song.loop=!song.loop;sync()}
  el('mute').onclick=()=>{
    if(!song.volume){song.volume=.4;song.muted=false}
    else song.muted=!song.muted
  }
  volume.oninput=()=>{song.muted=false;song.volume=Number(volume.value)/100}
  seek.oninput=()=>{if(song.duration)song.currentTime=Number(seek.value)}
  song.src=url
  sync()
  play()
}
