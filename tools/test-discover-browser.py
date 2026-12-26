"""Build both clients first. Optional first argument is a screenshot directory."""
import hashlib
import http.server
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True


ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else None
if OUT:
    OUT.mkdir(parents=True,exist_ok=True)

class Static(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT/'demo'),**kwargs)

    def log_message(self,*args):
        pass


def verify(browser,url,plugin):
    page = browser.new_page(viewport={'width':1440,'height':980})
    page.set_default_timeout(5500)
    loc = page.locator
    errors,requests,leaks = [],[],[]
    page.on('pageerror',lambda e: errors.append(type(e).__name__))
    page.on('console',lambda m: leaks.append(True) if 'HIDDEN' in m.text or m.type=='error' else None)
    if plugin:
        html = (ROOT/'demo/index.html').read_text(encoding='utf8')
        page.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',
            body=html.replace('window.__FISHARIUM_DEMO__ = true','window.__FISHARIUM_DEMO__ = false')))
        page.route('**/client.js',lambda r:r.fulfill(path=ROOT/'client.js'))
    page.goto(url)
    def shot(name):
        if OUT and not plugin:
            page.screenshot(path=OUT/(name+'.png'))
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    def source(name):
        return ROOT/'fixtures'/(name+'.json')
    def load(name):
        with page.expect_file_chooser() as event:
            if page.locator('.access-other:not([open])').count(): page.locator('.access-other summary').click()
            loc('[data-open-json]').click()
        event.value.set_files(source(name))
    def digest():
        return hashlib.sha256(source('discover-reef').read_bytes()).digest()
    before = digest()
    loc('[data-open-json]').wait_for(state='attached')
    shot('01-open')
    storage = page.evaluate('JSON.stringify([localStorage,sessionStorage])')
    page.context.set_offline(True)
    page.on('request',lambda r: requests.append(r.method))
    load('discover-reef')
    loc('.fx-go').wait_for()
    content = loc('body').inner_text()
    assert '已屏蔽 2' in content and 'HIDDEN' not in loc('body').text_content()
    assert '这是一段' not in content and '外部鱼快照 · 只读' in content
    shot('02-preview')
    for width,height in [(390,844),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert loc('.fx-shell').evaluate('n=>n.scrollWidth<=n.clientWidth')
        shot('preview-'+str(width))
    page.set_viewport_size(dict(width=1440,height=980))
    loc('.fx-field label').filter(has_text='模式').click()
    loc('.fx-field label').filter(has_text='unit').first.click()
    loc('.fx-field label').filter(has_text='name').first.click()
    click('进入 Room →')
    assert '北湾' not in loc('body').inner_text() and '°C' not in loc('body').inner_text()
    click('调整字段')
    loc('.fx-field label').filter(has_text='unit').first.click()
    loc('.fx-field label').filter(has_text='name').first.click()
    click('进入 Room →')
    assert '静候' not in loc('body').inner_text()
    assert 'false' in content and '0.8' in content and '未给值' in content
    assert not loc('.bl-entry,.nb-room,.fh-dive-tools,.fh-connect-view,canvas,video').count()
    assert not any(t in loc('body').inner_text() for t in ('七系统','领养','脑镜','SEVEN-BUS'))
    shot('03-room')
    click('本机展开文本')
    assert '这是一段' in loc('body').inner_text()
    click('ABYSS')
    loc('.fx-track button').filter(has_text='东岸').click()
    assert '距离' in loc('.fx-focus').inner_text()
    shot('04-abyss')
    page.set_viewport_size({'width':375,'height':812})
    assert loc('.fx-shell').evaluate('n=>n.scrollWidth<=n.clientWidth')
    shot('05-narrow')
    page.set_viewport_size({'width':1440,'height':980})
    load('discover-swarm')
    loc('select[aria-label="跳至页"]').select_option('1')
    loc('h3 input').uncheck()
    assert loc('.fx-go').is_disabled()
    loc('h3 input').check()
    click('进入 Room →')
    assert loc('article').count()==48
    click('下一页')
    assert loc('article').count()==2 and '49' in loc('article').last.inner_text()
    shot('06-last')
    load('example.state.v2')
    click('进入 Room →')
    assert loc('article').count()==5
    shot('07-v2')
    for name in ['example.state.v1','example.state.v2.legacy15']:
        load(name)
        loc('[role=alert]').filter(has_text='经典适配器').wait_for()
    picker=loc('input[accept*="json"]')
    for data,expected in [(b'\xff','UTF-8'),(b'{HIDDEN','JSON'),(b'0'*2097153,'2 MiB')]:
        picker.set_input_files(dict(name='HIDDEN.json',mimeType='application/json',buffer=data))
        loc('[role=alert]').filter(has_text=expected).wait_for()
        assert 'HIDDEN' not in loc('body').text_content()
    shot('json-error')
    page.evaluate("""() => {
      const read = File.prototype.arrayBuffer
      File.prototype.arrayBuffer = async function(){
        if (this.name.includes('reef')) await new Promise(r=>setTimeout(r,500))
        return read.call(this)
      }
    }""")
    picker.set_input_files(source('discover-reef'))
    picker.set_input_files(source('discover-flat'))
    click('进入 Room →')
    page.wait_for_timeout(650)
    assert 'heat' in loc('body').inner_text() and '潮位' not in loc('body').inner_text()
    assert digest()==before and storage==page.evaluate('JSON.stringify([localStorage,sessionStorage])')
    assert not requests and not errors and not leaks, (requests,errors,leaks)
    print('PASS', 'plugin' if plugin else 'demo', 'offline, no requests, unchanged file/storage, no console leak, race, pagination, Room + ABYSS')
    page.context.close()


with http.server.ThreadingHTTPServer(('127.0.0.1',0),Static) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        chromium=p.chromium.launch()
        for plugin in (False,True):
            verify(chromium,'http://127.0.0.1:%d/'%server.server_port,plugin)
        chromium.close()
    server.shutdown()
