from pathlib import Path
import threading,http.server
from playwright.sync_api import sync_playwright
import sys
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('screens/call-041')
out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def translate_path(self,path):
    if path.startswith('/api/fisharium/media/'):return str(Path('assets/media')/Path(path).name)
    return super().translate_path('/demo'+path)
with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 browser=pw.chromium.launch()
 page=browser.new_page(viewport=dict(width=1440,height=900))
 page.set_default_timeout(6500)
 errors=[]
 page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 page.route('**/client.js',lambda route:route.fulfill(path='client.js',content_type='application/javascript'))
 page.route('**/index.html',lambda route:route.fulfill(body=Path('demo/index.html').read_text('utf8').replace('DEMO__ = true','DEMO__ = false'),content_type='text/html; charset=utf-8'))
 page.goto('http://127.0.0.1:%d/index.html'%server.server_port)
 loc=page.locator
 js=page.evaluate
 def shot(name):
    page.wait_for_timeout(540)
    page.screenshot(path=out/(name+'.png'))
 def size(w,h): page.set_viewport_size(dict(width=w,height=h))
 def click(c): loc(c).first.click()
 click('.access-other summary')
 click('[data-connect-choice=sample]')
 loc('.fh-ref-calltoggle').wait_for()
 js("""()=>{
 const badge=document.createElement('b')
 badge.style.cssText='position:fixed;right:8px;top:0;z-index:99999;background:#270e08;color:#fff;font:12px system-ui;padding:3px;pointer-events:none'
 badge.innerText='MOCK · 非真实通话'
 document.body.append(badge)
 window.stops=0
 window.provider={contract:'fisharium.call.v1',id:'test',label:'测试通话',capabilities:{audioOut:true,audioIn:true,text:true},handsFree:true,pushToTalk:true,
 start(s){window.session=s;window.emit=s.emit;emit('state',{state:'connected'})},stop(){stops++},
 beginTalk(){emit('state',{state:'listening'})},endTalk(){emit('state',{state:'connected'})},
 setHandsFree(on){emit('handsFree',{on});emit('state',{state:on?'listening':'connected'})},
 onPlayback(e){window.playback=e},
 sendText(){},interrupt(){}}
 window.cameraEvent=()=>{}
 provider.camera={subscribe(fn){window.cameraEvent=fn;return ()=>{}},start(){},stop(){cameraEvent({state:'idle'})}}
 window.seen=visible=>cameraEvent({state:'ready',presence:{visible}})
 window.unregister=Fisharium.registerCallProvider(provider)
 window.part=(seq,turnId=1)=>{
 const buf=new ArrayBuffer(44+32000*2),v=new DataView(buf)
 for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))
 for(const [i,n] of [[4,buf.byteLength-8],[16,16],[24,16000],[28,32000],[40,buf.byteLength-44]])v.setUint32(i,n,true)
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true)
 for(let i=44;i<buf.byteLength;i+=2)v.setInt16(i,1000*Math.sin(i*.08),true)
 const blob=new Blob([buf],{type:'audio/wav'}); blob.seq=seq
 emit('audio',{blob,seq,turnId})
 }
 window.order=[]
 const create=URL.createObjectURL.bind(URL)
 URL.createObjectURL=b=>{if(b.seq!=null)order.push(b.seq);return create(b)}
 const old=HTMLMediaElement.prototype.play
 HTMLMediaElement.prototype.play=function(){if(this.tagName==='AUDIO')window.audioEl=this;return old.apply(this,arguments)}
 }""")
 page.wait_for_timeout(1300)
 click('.fh-ref-calltoggle')
 def approach(width, height):
    size(width,height)
    page.wait_for_timeout(750)
    js("""()=>{
      window.steps=[]
      provider.start=s=>{window.session=s;window.emit=s.emit;setTimeout(()=>s.emit('state',{state:'connected'}),650)}
      function sample(){
        const fig=document.querySelector('.fh-room-figure')
        const v=fig.querySelector('.is-on'),r=v.getBoundingClientRect()
        steps.push([performance.now(),r.width/fig.offsetWidth,v.src.split('/').pop(),v.readyState,
          [...fig.querySelectorAll('video')].some(el=>+getComputedStyle(el).opacity>0 && /bust|withdraw|approach/.test(el.src))])
        window.stepFrame=requestAnimationFrame(sample)
      }
      sample()
    }""")
    click('.fh-call-mainbtn')
    page.wait_for_function("document.querySelector('.fh-room-figure.in-call:not(.is-stepping)')")
    page.wait_for_timeout(250)
    frames=js("cancelAnimationFrame(stepFrame);steps")
    import json
    (out/('steps-%s.json'%width)).write_text(json.dumps(frames))
    scales=[f[1] for f in frames]
    assert abs(scales[0]-.96)<.01 and scales[-1]>scales[0]*1.17 and len(set(round(x,3) for x in scales))>=6, scales
    assert all(b>=a-.001 for a,b in zip(scales,scales[1:])), scales
    assert all(f[3]>=2 and not f[4] for f in frames), frames
    print('forward',width,len(frames),min(scales),max(scales),flush=True)
 approach(1631,975)
 click('.fh-call-mainbtn')
 approach(1440,900)
 def clip(name):
    page.wait_for_function("""name=>document.querySelector('.fh-room-vid.is-on')?.src.endsWith('/pet-'+name+'.webm')""",arg=name,timeout=16000)
 def settled(name):
    clip(name)
    page.wait_for_function("""()=>{let vs=[...document.querySelectorAll('.fh-room-vid')]
      return vs.length>=2 && vs.every(v=>+getComputedStyle(v).opacity===Number(v.classList.contains('is-on')))}""")
 page.mouse.move(0,0)
 page.wait_for_timeout(900)
 settled('idleBreath')
 shot('connected-1440')
 click('.fh-ref-calltoggle')
 shot('folded-1440')
 assert not loc('.fh-room-calltray').is_visible()
 settled('idleBreath')
 click('.fh-ref-calltoggle')
 assert js('stops===1')
 assert js("document.querySelector('.fh-room-figure.in-call:not(.is-stepping)')!==null")
 js("emit('state',{state:'connecting'})")
 page.wait_for_timeout(120)
 assert js("document.querySelector('.fh-room-figure').getBoundingClientRect().width>innerWidth*1.17")
 js("emit('state',{state:'connected'})")
 for w,h in [(1631,975),(1920,1080),(1440,900)]:
    size(w,h)
    settled('idleBreath')
    shot('expanded-'+str(w))
    assert js('''()=>{
      const dock=document.querySelector('.fh-call-dock'), r=dock.getBoundingClientRect()
      return r.left>=innerWidth*.60 && r.width<=441 && r.right<=innerWidth &&
        r.top>document.querySelector('.fh-ref-calltoggle').getBoundingClientRect().bottom &&
        r.bottom<document.querySelector('.fh-ref-bottom').getBoundingClientRect().top &&
        parseFloat(getComputedStyle(dock).borderRadius)>=22 &&
        new Set([...dock.querySelectorAll('.fh-stage-call-controls button')].map(b=>b.offsetTop)).size===1 &&
        [...dock.querySelectorAll('button')].every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)
    }''')
 loc('.fh-stage-call-controls [aria-expanded]').focus()
 page.keyboard.press('Enter')
 loc('.fh-stage-call-form input').wait_for()
 page.keyboard.press('Tab')
 assert js("document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle!=='none'")
 shot('text-1440')
 click('.fh-stage-call-controls [aria-expanded]')
 js("emit('state',{state:'listening'})")
 settled('listen')
 shot('listening-1440')
 js("emit('state',{state:'connected'})")
 settled('idleBreath')
 js("""()=>{
   window.cuts=[];window.bad=[];window.blends=0
   function sample(){
     const vs=[...document.querySelectorAll('.fh-room-vid:not(.call-cover)')]
     const on=vs.filter(v=>v.classList.contains('is-on'))
     const op=vs.map(v=>+getComputedStyle(v).opacity)
     const name=on[0]?.src.split('pet-').pop().split('.')[0]
     if(cuts.at(-1)!==name)cuts.push(name)
     if(on.length!==1 || vs.filter(v=>!v.paused).length>1 || op[0]+op[1]<.98 ||
       vs.some((v,i)=>op[i]>.05 && v.readyState<2) ||
       (['happy','wave','bust_teary_01'].includes(name)&&playback==='playing'))
       bad.push([name,op,playback,vs.map(v=>v.readyState)])
     if(op.every(o=>o>.05&&o<.95))blends++
     window.frame=requestAnimationFrame(sample)
   }
   window.playback="idle"
   sample()
 }""")
 js("emit('caption',{role:'peer',text:'我好开心！',final:true,id:'c'})")
 settled('idleBreath')
 js("part(0);part(1)")
 clip('idle')
 js("emit('action',{id:'wave'});emit('action',{id:'happy'})")
 shot('01-speaking')
 assert js("playback==='playing' && cuts.join()==='idleBreath,idle'")
 settled('wave')
 assert js("playback==='ended' && order.join()==='0,1'")
 assert js("getComputedStyle(document.querySelector('.fh-room-vid.is-on')).transitionDuration==='0.4s'")
 page.wait_for_timeout(1700)
 shot('02-wave')
 clip('idleBreath')
 # Release the second cue well inside the 1600 ms cooldown, even on slow decoders.
 js("part(0,2);audioEl.playbackRate=3;emit('action',{id:'happy'})")
 page.wait_for_function("playback==='playing'")
 clip('idle')
 page.wait_for_function("playback==='ended'")
 settled('idleBreath')
 assert js("cuts.join()==='idleBreath,idle,wave,idleBreath,idle,idleBreath'"), js("cuts")
 page.screenshot(path=out/'03-idle.png')
 js("part(0,6);emit('action',{id:'teary'})")
 clip('idle')
 page.wait_for_function("playback==='ended'")
 settled('idleBreath')
 assert js("cuts.every(c=>['idleBreath','listen','idle','wave'].includes(c))"),js('cuts')
 size(390,844)
 page.wait_for_timeout(1550)
 js("emit('caption',{role:'peer',text:'太棒了！',final:true,id:'d'});part(0,3)")
 clip('bust_speak_01')
 settled('happy')
 page.wait_for_timeout(2800)
 shot('04-phone-happy')
 js("emit('state',{state:'listening'})")
 settled('bust_listen_01')
 js("emit('state',{state:'connected'})")
 settled('bust_idle_01')
 page.wait_for_timeout(1700)
 js("part(0,4);emit('action',{id:'teary'})")
 clip('bust_speak_01')
 settled('bust_teary_01')
 assert js("document.querySelector('.fh-room-vid.is-on').classList.contains('is-bust')")
 js("emit('state',{state:'listening'})")
 settled('bust_listen_01')
 js("emit('state',{state:'connected'})")
 settled('bust_idle_01')
 print(js("({cuts,bad:bad.slice(0,5),blends})"),flush=True)
 assert js("!bad.length && blends>0")
 js("cancelAnimationFrame(frame)")
 page.emulate_media(reduced_motion='reduce')
 page.wait_for_timeout(1800)
 js("part(0,5);emit('action',{id:'eat'})")
 page.wait_for_function("playback==='playing'")
 clip('bust_speak_01')
 page.wait_for_function("playback==='ended'")
 settled('bust_idle_01')
 assert js("[...document.querySelectorAll('.fh-room-vid')].every(v=>v.paused&&!v.src.includes('pet-eat'))")
 size(1440,900)
 settled('idleBreath')
 assert js("document.querySelector('.fh-room-figure.in-call:not(.is-stepping)')?.getBoundingClientRect().width>innerWidth*1.17")
 js("part(0,7);emit('action',{id:'eat'})")
 page.wait_for_function("playback==='playing'")
 settled('idleBreath')
 page.wait_for_function("playback==='ended'")
 assert js("[...document.querySelectorAll('.fh-room-vid')].every(v=>v.paused&&!v.src.includes('pet-eat'))")
 # A stale camera shot must never crossfade into the desktop call.
 click('.fh-call-mainbtn')
 page.emulate_media(reduced_motion='no-preference')
 page.wait_for_selector('.fh-ref-pause:enabled')
 if loc('.fh-ref-pause-glyph.is-play').count(): click('.fh-ref-pause')
 page.wait_for_timeout(850)
 for stale in ['approach_01','bust_idle_01','withdraw_01']:
    js("seen(true)")
    if stale=='withdraw_01':
        settled('approach_01')
        js("seen(false)")
    settled(stale)
    js("""()=>{
      window.invalid=[]
      function monitor(){
        const fig=document.querySelector('.fh-room-figure.in-call')
        if(fig){
          const visible=[...fig.querySelectorAll('video')].filter(v=>+getComputedStyle(v).opacity>0)
          if(!visible.length || visible.some(v=>v.readyState<2 || /bust|withdraw|approach/.test(v.src)))
            invalid.push(visible.map(v=>[v.src,v.readyState]))
        }
        window.monitorFrame=requestAnimationFrame(monitor)
      }
      monitor()
    }""")
    click('.fh-call-mainbtn')
    settled('idleBreath')
    page.wait_for_function("document.querySelector('.fh-room-figure.in-call:not(.is-stepping)')")
    assert not js('cancelAnimationFrame(monitorFrame);invalid'), js('invalid')
    print('interrupted',stale,flush=True)
    click('.fh-call-mainbtn')
    page.wait_for_timeout(850)
 page.emulate_media(reduced_motion='reduce')
 click('.fh-call-mainbtn')
 page.wait_for_function("document.querySelector('.fh-room-figure.in-call.is-still')")
 settled('idleBreath')
 page.wait_for_timeout(1200)
 assert js("document.querySelector('.fh-room-vid.is-on').paused")
 page.reload()
 page.wait_for_selector('.access-other summary,.fh-ref-calltoggle')
 if loc('.access-other summary').is_visible():
    click('.access-other summary')
    click('[data-connect-choice=sample]')
 settled('idleBreath')
 assert js("document.querySelector('.fh-room-figure.in-call:not(.is-stepping)')?.getBoundingClientRect().width>innerWidth*1.17")
 shot('reload-front')
 assert not errors
 browser.close()
 server.shutdown()
