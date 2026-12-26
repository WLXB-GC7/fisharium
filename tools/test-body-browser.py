"""Run after building the standalone client. Pass a directory to save captures."""
import http.server
import threading
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else None
if OUT:
    OUT.mkdir(parents=True, exist_ok=True)

class Static(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT/'demo'),**kwargs)
    def log_message(self,*args):
        pass

with http.server.ThreadingHTTPServer(('127.0.0.1',0),Static) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':930},reduced_motion='reduce')
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    loc=page.locator
    def shot(name):
        page.wait_for_timeout(350)
        if OUT:
            page.screenshot(path=OUT/(name+'.png'))
    def click(label):
        page.get_by_role('button',name=label,exact=True).click()
    page.goto('http://127.0.0.1:%s/'%server.server_port)
    loc('.nb-adopt').click()
    assert not loc('.ba-entry').is_visible()
    loc('.fh-dive-tools button').first.click()
    loc('.ba-entry').wait_for()
    shot('entry')
    loc('.ba-entry').click()
    loc('.ba-view canvas').wait_for()
    assert loc('.ba-labels [data-pin]').count()==0
    shot('front')
    print(loc('.ba-meta').inner_text(),errors,flush=True)
    assert loc('.ba-list button').count()==35
    assert loc('.ba-view canvas').evaluate("c=>c.getContext('webgl').getError()===0")
    loc('.ba-view canvas').evaluate('c=>window.atlasContext=c.getContext("webgl")')
    box=loc('.ba-view').bounding_box()
    page.mouse.move(box['x']+100,box['y']+100)
    page.mouse.down()
    page.mouse.move(box['x']+200,box['y']+100,steps=4)
    page.mouse.up()
    assert '074' in loc('.ba-meta').inner_text()
    click('背面')
    shot('back')
    click('向右转')
    assert '203' in loc('.ba-meta').inner_text()
    click('放大')
    assert not loc('.ba-labels [data-pin]').count()
    click('全身')
    click('正面')
    heart=(box['x']+box['width']/2,box['y']+box['height']*(.5+18/194))
    page.mouse.move(*heart)
    pin=loc('.ba-labels [data-pin]')
    assert pin.inner_text()=='心脏 · 循环'
    shot('heart-hover')
    page.mouse.click(*heart)
    assert pin.count()==0
    assert loc('.ba-info h2').inner_text()=='心脏'
    assert not loc('.ba-reading').count()
    shot('heart')
    page.keyboard.press('Escape')
    loc('[data-mesh=brain]').focus()
    page.keyboard.press('Enter')
    loc('.ba-reading').wait_for()
    shot('workspace')
    loc('[data-mesh=lungL]').click()
    assert not loc('.ba-reading').count()
    click('← 返回全身')
    loc('.ba-filters select').select_option('6')
    click('背面')
    shot('urinary')
    loc('.ba-filters input').focus()
    page.keyboard.press('End')
    assert loc('.ba-list button').count()==4
    click('全身')
    page.set_viewport_size({'width':390,'height':844})
    assert '非临床医学解剖' in loc('.ba-info').inner_text()
    shot('mobile')
    assert loc('.ba-list button').count()==35
    for node in loc('.ba-list button').all():
        node.focus()
        page.keyboard.press('Enter')
        page.get_by_role('heading', name=node.evaluate('n=>n.childNodes[1].textContent'), exact=True).wait_for(timeout=2000)
        page.keyboard.press('Escape')
        page.get_by_role('heading',name='28 类结构').wait_for()
    assert loc('.ba-pane').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.set_viewport_size({'width':1440,'height':930})
    loc('.ba-view canvas').evaluate("c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext()")
    page.get_by_text('二维降级',exact=False).first.wait_for()
    shot('fallback')
    page.mouse.move(*heart)
    assert pin.inner_text()=='心脏 · 循环'
    page.mouse.click(*heart)
    assert loc('.ba-info h2').inner_text()=='心脏'
    page.keyboard.press('Escape')
    click('脑镜 ↗')
    loc('.bl-scope').wait_for()
    page.keyboard.press('Escape')
    loc('.ba-entry').click()
    loc('.ba-view canvas').wait_for()
    loc('.ba-view canvas').evaluate('c=>window.atlasContext=c.getContext("webgl")')
    click('← ABYSS')
    assert page.evaluate('atlasContext.isContextLost()')
    page.keyboard.press('5')
    loc('[data-layer=S5]').wait_for()
    page.keyboard.press('Escape')
    page.evaluate("""() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function(type,...args) {
          return type==='webgl' ? null : get.call(this,type,...args)
        }
    }""")
    loc('.ba-entry').click()
    page.get_by_text('二维降级',exact=False).first.wait_for()
    loc('[data-mesh=lungR]').click()
    assert loc('.ba-info h2').inner_text()=='右肺'
    assert not errors,errors
    browser.close()
    server.shutdown()
    print('Body atlas browser checks passed')
