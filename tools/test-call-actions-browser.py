from pathlib import Path
import threading,http.server
from playwright.sync_api import sync_playwright
import sys
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('screens/call-038-actions')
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
 click('.fh-call-mainbtn')
 def clip(name):
    page.wait_for_function("""name=>document.querySelector('.fh-room-vid.is-on')?.src.endsWith('/pet-'+name+'.webm')""",arg=name,timeout=16000)
 def settled(name):
    clip(name)
    page.wait_for_function("""()=>{let vs=[...document.querySelectorAll('.fh-room-vid')]
      return vs.length===2 && vs.every(v=>+getComputedStyle(v).opacity===Number(v.classList.contains('is-on')))}""")
 settled('bust_idle_01')
 js("""()=>{
   window.cuts=[];window.bad=[];window.blends=0
   function sample(){
     const vs=[...document.querySelectorAll('.fh-room-vid')]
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
 settled('bust_idle_01')
 js("part(0);part(1)")
 clip('bust_speak_01')
 js("emit('action',{id:'wave'});emit('action',{id:'happy'})")
 shot('01-speaking')
 assert js("playback==='playing' && cuts.join()==='bust_idle_01,bust_speak_01'")
 settled('wave')
 assert js("playback==='ended' && order.join()==='0,1'")
 assert js("getComputedStyle(document.querySelector('.fh-room-vid.is-on')).transitionDuration==='0.4s'")
 page.wait_for_timeout(2600)
 shot('02-wave')
 clip('bust_idle_01')
 page.wait_for_timeout(420)
 js("part(0,2);audioEl.playbackRate=3;emit('action',{id:'happy'})")
 page.wait_for_function("playback==='playing'")
 clip('bust_speak_01')
 page.wait_for_function("playback==='ended'")
 settled('bust_idle_01')
 assert js("cuts.join()==='bust_idle_01,bust_speak_01,wave,bust_idle_01,bust_speak_01,bust_idle_01'"), js("cuts")
 page.screenshot(path=out/'03-idle.png')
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
 assert not errors
 browser.close()
 server.shutdown()
