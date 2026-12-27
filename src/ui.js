import {music} from './music.js'
const paths={
  note:'<path d="M9 17V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="18" cy="16" rx="3" ry="2.4"/>',
  repeat:'<path d="M3 11V9a3 3 0 0 1 3-3h14l-3-3m3 3-3 3m4 4v2a3 3 0 0 1-3 3H4l3 3m-3-3 3-3"/>',
  volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  story:'<path d="M5 3.5h14v17H5zM5 8h14M5 16h14M9 4v4m6-4v4M9 16v4m6-4v4"/>',
  orbit:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="11" ry="3.6" transform="rotate(-27 12 12)"/>',
  moon:'<path d="M20.7 14.5A9 9 0 0 1 9.5 3.3 9 9 0 1 0 20.7 14.5z"/><path d="m17 3 .7 2.3L20 6l-2.3.7L17 9l-.7-2.3L14 6l2.3-.7z"/>',
  dusk:'<path d="M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2"/>',
  dawn:'<path d="M2 12h20M4 16h12m2 0h3M7 20h12M6 12a6 6 0 0 1 12 0"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  hide:'<path d="M1 12Q12 -4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="3.4"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>',
  pause:'<path fill="currentColor" stroke="none" d="M5 4h4.5v16H5zm9.5 0H19v16h-4.5z"/>',
  reset:'<path d="M4 11a8 8 0 1 1 1.9 6.6M4 5v6h6"/>',
  copy:'<path d="M3 8V5h18v3M12 5v14m-4 0h8"/>',
  video:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
  stop:'<rect x="5" y="5" width="14" height="14" fill="currentColor"/>'
}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[name]+'</svg>'
const labels=['月夜','薄暮','晨雾']
const lightLabel=i=>icon(['moon','dusk','dawn'][i])+labels[i]
export const get=id=>document.getElementById(id)
export function ui(s,api){
  const button=(id,title,key,content='')=>'<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(key)+content+'</button>'
  document.body.insertAdjacentHTML('beforeend',`
    <section id="poem">
      <div id="heading">
        <h1>兰若寺</h1>
        <aside><span>借宿一夜</span><b>兰若<br>寺印</b></aside>
      </div>
      <div id="lines"><p id="first">书生只带来一盏灯。</p><p id="second">可水里，怎么亮起了两盏？</p></div>
    </section>
    <div id="hud">
      <header>
        <nav>${button('story','故事模式','story','故事模式')}${button('free','自由展示','orbit','自由展示')}</nav>
        <div class="cluster">
          <div class="anchor" id="soundControl">
            <button id="music" aria-label="背景音乐" title="背景音乐" aria-expanded="false" aria-controls="player">${icon('note')}<span class="beats"><i></i><i></i><i></i></span></button>
            <section class="panel" id="player" hidden>
              <audio id="song" preload="auto" loop></audio>
              <strong>Lanruo Shadows（纯净版）</strong>
              <div class="byline">可乐味的多肉 <span id="audioState"></span></div>
              <input type="range" id="track" aria-label="音乐进度" value="0" step=".1" min="0" max="1">
              <div class="musicRow">
                <button id="musicPlay" title="播放或暂停音乐"></button>
                <span id="duration"></span>
                ${button('repeat','单曲循环','repeat')}
              </div>
              <div class="musicRow"><button id="mute" aria-label="切换静音" title="静音或恢复声音"></button><input id="volume" aria-label="音量" type="range" min="0" max="100" value="40"></div>
            </section>
          </div>
          <div class="anchor">
            <button id="light" aria-label="照明"></button>
            <div class="panel" id="lights" hidden>${labels.map((v,i)=>'<button id="light'+i+'">'+lightLabel(i)+'</button>').join('')}</div>
          </div>
          <div class="anchor">
            ${button('settings','画质与快捷键','settings')}
            <div class="panel" id="options" hidden><div>画质<button id="high">精细</button><button id="low">流畅</button></div>
              <small>暂停 / 播放 <kbd>Space</kbd><br>复位 <kbd>R</kbd><br>隐藏界面 <kbd>H</kbd></small>
            </div>
          </div>
          ${button('hide','隐藏界面 (H)','hide')}
        </div>
      </header>
      <footer>
        <div id="seek"><div id="rail"><div id="progress"></div>${[6,12,19,24].map(i=>'<i style="left:'+i/30*100+'%"></i>').join('')}</div>
          <input type="range" min="0" max="30" step="0.01" aria-label="故事进度" id="time"></div>
        <div id="bar">
          <div class="cluster">
            ${button('run','播放或暂停 (Space)','pause')}
            ${button('reset','复位 (R)','reset')}
            <div id="clock"><span id="now">00:00</span><em>/</em>00:30</div>
            <div id="orbitControls" hidden>
              <button id="spin">自动旋转</button>
              <select id="speed" aria-label="旋转速度">${[.25,.5,1,1.5,2].map(n=>'<option '+(n===1?'selected':'')+' value="'+n+'">'+n+'×</option>').join('')}</select>
            </div>
          </div>
          <div class="cluster">
            ${button('copy','切换文案','copy','<span>文案</span>')}
            <u></u>${button('record','录制横屏视频','video','<span>录制</span>')}
            ${button('full','全屏','full')}
          </div>
        </div>
      </footer>
    </div><div id="message" role="status" hidden></div>
  `)
  music(icon)
  let timer
  function message(text){
    get('message').textContent=text;get('message').hidden=false
    clearTimeout(timer);timer=setTimeout(()=>get('message').hidden=true,2850)
  }
  const on=(id,fn)=>get(id).onclick=()=>{fn();sync()}
  const active=(id,v)=>get(id).setAttribute('aria-pressed',!!v)
  function sync(){
    const story=s.mode==='story'
    active('story',story);active('free',!story);active('copy',s.copy)
    active('high',!s.low);active('low',s.low);active('spin',s.spin)
    get('light').innerHTML=lightLabel(s.preset)+icon('down')
    labels.forEach((_,i)=>active('light'+i,s.preset===i))
    get('clock').hidden=get('seek').hidden=!story
    get('orbitControls').hidden=story
    get('run').innerHTML=icon(s.play?'pause':'play')
    get('poem').hidden=!s.copy||!story||s.recording
    get('copy').hidden=get('copy').nextElementSibling.hidden=!story
    get('record').innerHTML=s.recording?icon('stop')+'停止':icon('video')+'<span>录制</span>'
    document.body.classList.toggle('recording',s.recording)
    api.invalidate()
  }
  const hide=()=>document.body.classList.toggle('clean')
  const toggle=()=>s.play=!s.play
  on('run',toggle);on('hide',hide)
  on('story',()=>api.mode('story'));on('free',()=>api.mode('free'))
  on('reset',api.reset)
  on('spin',()=>{s.spin=!s.spin;if(s.spin)s.play=true})
  get('speed').onchange=e=>s.speed=Number(e.target.value)
  get('time').oninput=e=>{s.t=Number(e.target.value);s.play=false;sync()}
  on('copy',()=>{s.copy=!s.copy;api.resize()})
  on('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>message('浏览器未允许全屏')))
  on('record',()=>api.record(message))
  for(const [btn,panel] of [['light','lights'],['settings','options']]){
    on(btn,()=>get(panel).hidden=!get(panel).hidden)
    document.addEventListener('click',e=>{if(!get(btn).contains(e.target))get(panel).hidden=true},true)
  }
  labels.forEach((_,i)=>on('light'+i,()=>api.preset(i)))
  on('low',()=>api.quality(true));on('high',()=>api.quality(false))
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.code==='Space'&&e.target.closest('#soundControl'))return
    if(e.code==='KeyH')hide()
    else if(e.code==='Space')toggle()
    else if(e.code==='KeyR')api.reset()
    else if(e.code==='Escape'){document.body.classList.remove('clean');get('lights').hidden=get('options').hidden=true}
    else return
    e.preventDefault();sync()
  })
  document.querySelector('canvas').addEventListener('click',()=>document.body.classList.remove('clean'))
  sync()
  return {sync,render(f){
    get('time').value=s.t
    get('now').textContent='00:'+String(Math.floor(s.t)).padStart(2,'0')
    get('progress').style.width=s.t/30*100+'%'
    get('first').style.opacity=f.first
    get('second').style.opacity=f.second
  }}
}



