"""Optional Chromium integration checks. Build both clients, then run with Python Playwright.
Pass a screenshot directory as the first argument to save the acceptance frames.
Append --brain for WebGL, fallback and adapters or --themes for the background suite.
"""
import http.server
import json
from pathlib import Path
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else None
if OUT:
    OUT.mkdir(parents=True, exist_ok=True)


class Static(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / 'demo'), **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def check(browser, url, plugin=False, denied=False, english=False):
    page = browser.new_page(viewport={'width': 1360, 'height': 800})
    page.set_default_timeout(9000)
    errors = []
    responses = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append(r.url[:120]))
    page.on('response', lambda r: responses.append((r.status, r.url[:120])))
    page.add_init_script("""
      window.backdropFrames = 0
      const draw = CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage = function(...args) {
        if (this.canvas.classList.contains('fh-room-bg') && args.length === 3) window.backdropFrames++
        return draw.apply(this, args)
      }
      window.drawn = new Set()
      const original = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function(text, ...args) {
        if (this.canvas.classList.contains('fh-pelagic')) drawn.add(text)
        return original.call(this, text, ...args)
      }
    """)
    if plugin:
        html = (ROOT / 'demo/index.html').read_text(encoding='utf8')
        page.route(url, lambda r: r.fulfill(content_type='text/html; charset=utf-8',
                   body=html.replace('window.__FISHARIUM_DEMO__ = true', 'window.__FISHARIUM_DEMO__ = false')))
        page.route('**/client.js', lambda r: r.fulfill(path=ROOT / 'client.js'))
        page.route('**/api/fisharium/media/*', lambda r: r.fulfill(
            path=ROOT / 'assets/media' / r.request.url.split('/')[-1]))
    if denied:
        page.set_viewport_size({'width': 320, 'height': 620})
        page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
    if english:
        page.add_init_script("Storage.prototype.setItem = () => {throw Error('quota')}")
    page.goto(url + ('?lang=en' if english else ''))

    def shot(name):
        if OUT:
            page.screenshot(path=OUT / ('newborn-' + name + '.png'))

    def burst(n, response):
        page.locator('.nb-tap').click(click_count=n, delay=45)
        page.wait_for_selector('[data-response="' + response + '"]')

    def dive(expected):
        page.evaluate('drawn.clear()')
        page.locator('.fh-dive-tools button').first.click()
        page.wait_for_selector('[data-layer="overview"]')
        page.wait_for_function('items => items.every(x => drawn.has(x))', arg=expected)
        print('Canvas:', page.evaluate('[...drawn].join(" | ")'))

    if plugin:
        page.wait_for_selector('.fh-connect-copy')
        if not denied:
            shot('connect')
            if page.locator('.access-other:not([open])').count(): page.locator('.access-other summary').click()
            page.locator('[data-connect-choice=have]').click()
            page.wait_for_selector('.fh-connect-method')
            shot('guide')
            page.locator('.fh-connect-method.on').focus()
            page.keyboard.press('ArrowRight')
            assert page.locator('.fh-connect-method').nth(1).get_attribute('aria-selected')=='true'
            page.locator('.fh-connect-restart').click()
        if page.locator('.access-other:not([open])').count(): page.locator('.access-other summary').click()
        page.locator('[data-connect-choice=legacy]').click()
    else:
        page.wait_for_selector('.nb-adopt')
        if not english:
            shot('adopt')
            assert not page.evaluate("localStorage.getItem('fisharium.newborn.v1')")
        page.locator('.nb-adopt').click()
    page.wait_for_selector('.nb-tap')
    if not plugin:
        page.context.set_offline(True)
        if not english:
            for width, height in [(1440, 900), (1920, 1032), (390, 844), (844,390)]:
                page.set_viewport_size(dict(width=width, height=height))
                page.wait_for_timeout(250)
                if width == 844:
                    dive_btn = page.locator('.fh-dive-tools button').first.bounding_box()
                    assert dive_btn['y']+dive_btn['height'] <= page.locator('.nb-main footer').bounding_box()['y']
                shot('start-' + str(width))
            page.set_viewport_size(dict(width=1440, height=900))
            page.wait_for_timeout(250)
            shot('start')
    assert not page.locator('.bp-board').count()
    assert page.locator('.nb-room canvas.life-bg').count() == 1
    assert page.locator('.nb-main header small').text_content() == '旧版规则鱼'
    assert page.locator('.bp-meter i[data-lit=true]').count() == 0
    assert page.locator('.nb-room canvas.life-bg').first.evaluate('(c) => c.width <= Math.ceil(c.clientWidth * 1.5)')
    page.keyboard.press('Space')
    assert page.locator('.bp-meter i[data-lit=true]').count() == 1
    page.keyboard.press('Enter')
    page.wait_for_selector('.nb-confirm')
    assert page.locator('.bp-meter i[data-lit=true]').count() == 2
    if not plugin and not english:
        shot('ask')
    page.keyboard.press('Tab')
    page.keyboard.press('Enter')
    page.wait_for_selector('[data-response=learned]')
    if not plugin and not english:
        page.wait_for_timeout(450)
        assert '#01' in page.locator('.bp-meter b').inner_text()
        shot('learned')
    burst(2, 'hit')
    page.wait_for_timeout(650)
    names = ['生命底盘', '预测与感知', '调制与情感', '注意与意识舞台', '记忆与自我', '动机·价值·行动', '社会与成长']
    metrics = ['精力  70', '安心  55', '记忆 #01  1', '熟悉度  1']
    if denied or english:
        assert ('This session only' if english else '仅本次有效') in page.locator('body').inner_text()
        shot('english' if english else 'volatile')
    elif plugin:
        page.reload()
        page.locator('[data-resume]').click()
        page.wait_for_selector('.nb-memory button')
        page.emulate_media(reduced_motion='reduce')
        dive(names + metrics + ['敲击  2', '靠近', '敲击 2  →  #01  →  靠近'])
        shot('main-abyss')
        page.keyboard.press('5')
        page.wait_for_selector('[data-layer="S5"]')
        page.keyboard.press('1')
        page.wait_for_selector('[data-layer="5.1"]')
        for _ in range(3):
            page.keyboard.press('Escape')
        page.locator('.nb-main footer button:last-of-type').click()
        page.wait_for_selector('.fh-connect-method')
        assert not page.evaluate("localStorage.getItem('fisharium.settings.v1')")
        fixture = json.loads((ROOT / 'fixtures/example.state.v2.json').read_text(encoding='utf8'))
        page.evaluate("""s => {
          window.reads = 0
          Fisharium.registerAdapter({id:'external.test', capability:s.schema,
            read: () => { window.reads++; return s }})
        }""", fixture)
        page.locator('.fh-connect-restart').click()
        if page.locator('.access-other:not([open])').count(): page.locator('.access-other summary').click()
        page.locator('[data-connect-choice=legacy]').click()
        page.locator('.nb-main header button:not(.nb-settings)').click()
        page.wait_for_selector('.fh-room-stage')
        assert page.evaluate('reads') >= 2
        page.wait_for_function("document.querySelector('.fh-room-vid.is-on').readyState >= 2")
        hud = page.locator('.fh-room-reference')
        bg = hud.locator('canvas.fh-room-bg')
        assert bg.get_attribute('aria-hidden') == 'true'
        assert bg.evaluate('(c) => c.width > 0 && c.width <= Math.ceil(c.clientWidth * 1.5)')
        assert not page.locator('.bp-board,.tw-switch,.tw-return').count()
        for part in ['top', 'left', 'right', 'bottomcanvas']:
            assert hud.locator('.fh-ref-' + part).is_visible()
        assert page.evaluate("document.querySelector('.fh-room-vid.is-on').paused")
        assert page.locator('.fh-ref-pause').is_disabled()
        page.wait_for_timeout(650)
        def still():
            frames = page.evaluate('backdropFrames')
            page.wait_for_timeout(220)
            assert frames > 0 and page.evaluate('backdropFrames') == frames

        still()
        shot('connected-reduced')
        page.emulate_media(reduced_motion='no-preference')
        page.wait_for_selector('.fh-ref-pause:enabled')
        if page.locator('.fh-ref-pause-glyph.is-play').count():
            page.locator('.fh-ref-pause').click()
        page.wait_for_function("!document.querySelector('.fh-room-vid.is-on').paused")
        for width, height in [(1440, 900), (1920, 1032), (390, 844)]:
            page.set_viewport_size(dict(width=width, height=height))
            page.wait_for_timeout(500)
            shot('connected-' + str(width))
        page.set_viewport_size(dict(width=1360, height=800))
        page.wait_for_selector('.fh-ref-left')
        page.wait_for_function('n => backdropFrames > n + 2', arg=page.evaluate('backdropFrames'))
        assert all(v in hud.inner_text() for v in ['3\u6761', '5\u4e2a', '72%'])
        page.locator('.fh-ref-calltoggle').click()
        page.wait_for_selector('.fh-room-calltray:not([hidden])')
        assert page.locator('.fh-dive-tools button').first.is_disabled()
        page.locator('.fh-ref-calltoggle').click()
        page.locator('.fh-dive-tools button').first.click()
        page.wait_for_selector('[data-layer="overview"]')
        still()
        page.keyboard.press('Escape')
        page.wait_for_selector('[data-layer="room"]', state='attached')
        page.set_viewport_size(dict(width=1360, height=800))
        page.locator('.fh-ref-pause').click()
        page.wait_for_function("document.querySelector('.fh-room-vid.is-on').paused")
        assert bg.is_visible()
        page.wait_for_timeout(150)
        still()
        page.evaluate("""localStorage.setItem('fh_default_mode','1')
                         localStorage.setItem('fisharium.adapter.v1','external.test')""")
        page.reload()
        page.locator('.fh-connect-open').click()
        if page.locator('.access-other:not([open])').count(): page.locator('.access-other summary').click()
        page.locator('[data-connect-choice=legacy]').click()
        page.reload()
        page.locator('[data-resume]').click()
        page.locator('.nb-main header button:not(.nb-settings)').click()
        assert page.evaluate("localStorage.getItem('fh_default_mode')") == '1'
        assert page.evaluate("localStorage.getItem('fisharium.adapter.v1')") == 'external.test'
    else:
        shot('hit')
        burst(3, 'miss')
        page.wait_for_timeout(650)
        shot('miss')
        dive(names + metrics + ['敲击  3', '空闲', '迟疑', '敲击 3  →  ×  →  迟疑'])
        shot('abyss')
        page.keyboard.press('Escape')
        page.locator('.nb-main header button:not(.nb-settings)').click()
        page.wait_for_selector('.fh-room-stage')
        page.wait_for_function("document.querySelector('.fh-room-vid').readyState >= 2")
        page.wait_for_timeout(1250)
        shot('sample')
        page.locator('.nb-sample button').click()
        page.context.set_offline(False)
        page.reload()
        page.locator('[data-resume]').click()
        page.emulate_media(reduced_motion='reduce')
        page.set_viewport_size({'width': 375, 'height': 740})
        burst(2, 'hit')
        assert not page.evaluate("document.querySelector('.nb-room').getAnimations({subtree:true}).length")
        shot('reduced')
        dive(names + ['敲击  2', '靠近', '熟悉度  2', '关注信号'])
        shot('narrow')
        page.locator('.nb-surface button').click()
        burst(2, 'echo')
        page.locator('.nb-memory button').click()
        page.wait_for_selector('[data-response=forgot]')
        assert page.locator('.bp-meter i[data-lit=true]').count() == 0
        page.reload()
        page.locator('[data-resume]').click()
        page.locator('.nb-socket').click(click_count=2, delay=45)
        page.wait_for_selector('[data-response=ask]')
        page.locator('.nb-confirm').click()
        page.wait_for_selector('[data-response=learned]')
        # Advance only the wall clock. Reload must replay the saved rhythm.
        page.add_init_script('''const realNow = Date.now
            Date.now = () => realNow() + Number(sessionStorage.elapsed || 0)''')
        page.evaluate('sessionStorage.elapsed = 16 * 3600000')
        page.emulate_media(reduced_motion='no-preference')
        page.reload()
        page.locator('[data-resume]').click()
        page.wait_for_selector('[data-response=sleep]')
        def stored():
            return page.evaluate("JSON.parse(localStorage.getItem('fisharium.newborn.v1')).state")
        assert stored()['rhythm']['asleep']
        assert page.locator('.nb-confirm,.bp-meter').count() == 0
        for width, height in [(390, 844), (1440, 900), (1920, 1032)]:
            page.set_viewport_size(dict(width=width, height=height))
            before = stored()
            page.locator('.nb-tap').dblclick(delay=45)
            page.wait_for_selector('.nb-water i')
            page.wait_for_timeout(360)
            shot('sleep-' + str(width))
            for key in ['energy', 'pending', 'lastTap', 'count', 'familiar', 'learned']:
                assert before[key] == stored()[key], key
        page.evaluate('sessionStorage.elapsed = 24 * 3600000')
        page.reload()
        page.locator('[data-resume]').click()
        page.wait_for_selector('[data-response=remember]')
        assert '#01' in page.locator('.nb-dialog h1').inner_text()
        shot('wake')
        burst(2, 'hit')
        assert stored()['familiar'] == 1 and stored()['energy'] == 75
        shot('wake-hit')
    assert not errors, errors
    assert responses and all(code == 200 and path.startswith(url) for code, path in responses), responses
    print('Passed', {'plugin': plugin, 'denied': denied, 'english': english}, len(responses), 'HTTP 200, no errors')
    page.context.close()


def brain_check(browser, url):
    errors = []
    page = browser.new_page(viewport=dict(width=1440, height=900), has_touch=True)
    page.set_default_timeout(12000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: errors.append(r.url[:90]) if r.url.startswith('http') and not r.url.startswith(url) else None)
    loc, press = page.locator, page.keyboard.press

    def shot(name):
        page.mouse.move(2, 2)
        page.wait_for_timeout(700)
        if OUT:
            page.screenshot(path=OUT / ('brain-' + name + '.png'))

    def dive():
        loc('.fh-dive-tools button').first.click()
        page.wait_for_selector('[data-layer=overview]')
        page.wait_for_selector('.bl-entry')

    def opened():
        page.wait_for_selector('dialog.bl[open] .bl-scope[data-view]')
        assert loc('.bl-pin').count() == 7
        assert loc('.bl-pane').evaluate('e=>parseFloat(getComputedStyle(e).paddingLeft)>10')
        assert loc('.bl-scope canvas').evaluate("c=>c.getContext('webgl').getError()") == 0

    page.goto(url)
    loc('.nb-adopt').click()
    assert not loc('.bl-entry').is_visible()
    dive()
    shot('entry')
    press('Shift+Tab')
    assert loc('.bl-entry:focus').count()
    press('Enter')
    opened()
    assert '7 / 15' in loc('.bl-pane').inner_text()
    shot('1440')
    for width, height in [(1920,1032),(1180,740),(390,844),(1440,900)]:
        page.set_viewport_size(dict(width=width,height=height))
        if width != 1440:
            shot(str(width))
        assert loc('.bl-pane').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    scope = loc('.bl-scope')
    def view():
        return scope.get_attribute('data-view')
    def moved(old):
        page.wait_for_function("v=>document.querySelector('.bl-scope').dataset.view!==v", arg=old)
    initial = view()
    page.mouse.move(380,470)
    page.mouse.down()
    page.mouse.move(470,510,steps=6)
    page.mouse.up()
    moved(initial)
    page.mouse.wheel(0,-120)
    page.wait_for_function("()=>+document.querySelector('.bl-scope').dataset.view.split(',')[2]>1")
    press('0')
    page.wait_for_function("v=>document.querySelector('.bl-scope').dataset.view===v",arg=initial)
    touch = page.context.new_cdp_session(page)
    for kind, xs in [('touchStart',[350,540]),('touchMove',[330,600]),('touchEnd',[])]:
        touch.send('Input.dispatchTouchEvent', dict(type=kind,touchPoints=[dict(x=x,y=450,id=i) for i,x in enumerate(xs)]))
    moved(initial)
    assert float(view().split(',')[2]) > 1
    press('0')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_selector('.bl[data-quiet=true]')
    press('ArrowLeft')
    press('+')
    shot('mobius')
    press('0')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_selector('.bl[data-quiet=false]')
    loc('.bl-lock').click()
    loc('[data-pin=S5]').click()
    shot('S5')
    assert loc('.bl-pin').count() == 6
    loc('[data-pin="5.4"]').click()
    assert loc('.bl-organ').count() == 2 and not loc('.bl-value').count()
    shot('missing')
    loc('.bl-links button').first.click()
    assert loc('.bl-pane h2').inner_text().startswith('1.3')
    for _ in range(3):
        press('Escape')
    page.wait_for_selector('dialog.bl',state='detached')
    assert loc('[data-layer=overview]').count()
    press('Escape')
    loc('.nb-tap').click(click_count=2,delay=45)
    loc('.nb-confirm').click()
    dive()
    press('b')
    opened()
    loc('[data-change=memory_vault]').click()
    assert loc('.bl-value em').count()
    shot('memory')
    loc('.bl-scope canvas').evaluate("c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext()")
    page.wait_for_selector('dialog.bl',state='detached')
    assert 'WebGL' in loc('.bl-entry').inner_text()
    page.evaluate("""() => {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function(k,...args) {
          return k==='webgl' ? null : original.call(this,k,...args)
        }
    }""")
    loc('.bl-entry').click()
    page.wait_for_selector('dialog.bl',state='detached')
    shot('2D')
    press('5')
    page.wait_for_selector('[data-layer=S5]')
    press('1')
    page.wait_for_selector('[data-layer="5.1"]')
    page.context.close()

    for version in ['v1.2','v2.legacy15','v2']:
        page = browser.new_page(viewport=dict(width=1440,height=900),reduced_motion='reduce')
        page.set_default_timeout(10000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        html = (ROOT / 'demo/index.html').read_text(encoding='utf8')
        page.route(url, lambda r: r.fulfill(content_type='text/html; charset=utf-8',
                   body=html.replace('window.__FISHARIUM_DEMO__ = true', 'window.__FISHARIUM_DEMO__ = false')))
        page.route('**/client.js', lambda r: r.fulfill(path=ROOT / 'client.js'))
        page.route('**/api/fisharium/media/*', lambda r: r.fulfill(path=ROOT / 'assets/media' / r.request.url.split('/')[-1]))
        page.goto(url)
        page.wait_for_selector('.fh-connect-copy')
        fixture = json.loads((ROOT / ('fixtures/example.state.'+version+'.json')).read_text(encoding='utf8'))
        page.evaluate("""s => {
          window.snapshot = s
          Fisharium.registerAdapter({id:'lens.test',capability:s.schema,read:()=>s})
        }""",fixture)
        loc, press = page.locator, page.keyboard.press
        if version=='v2':
            loc('.fh-dive-tools button').first.click()
            page.wait_for_selector('.bl-groups[open] .dyn-grid')
            assert not loc('.bl-entry').count()
            assert loc('.dyn-group-tab').count()==len(fixture['anatomy']['groups'])
            shot('dynamic')
            press('Escape')
            page.wait_for_selector('[data-layer=room]',state='attached')
        else:
            dive()
            loc('.bl-entry').click()
            opened()
            assert loc('.bl[data-quiet=true]').count() and not loc('.bl-lock').count()
            shot(version)
            press('5')
            press('1')
            metrics = loc('[data-organ=memory_vault] .bl-value b').all_inner_texts()
            organs = fixture['organs'] if version=='v1.2' else fixture['anatomy']['parts']
            memory = next(o for o in organs if o['id']=='memory_vault')
            assert len(metrics)==len(memory['metrics'])
            for actual, raw in zip(metrics,memory['metrics']):
                assert actual.replace(' ','')==str(raw['value'])+raw.get('unit',''), actual
            shot(version+'-detail')
            loc('.bl-exit').click()
            press('Escape')
            page.set_viewport_size(dict(width=390,height=844))
            loc('.mob-divebtn').click()
            loc('.bl-entry').click()
            opened()
            shot(version+'-390')
        assert page.evaluate('snapshot') == fixture
        page.context.close()
    assert not errors, errors
    print('Brain lens Chromium navigation, gestures, lock, fallback, adapters and mobile passed')



def theme_check(browser, url):
    errors = []
    page = browser.new_page(viewport=dict(width=1440, height=900), reduced_motion='reduce')
    page.set_default_timeout(8000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda r: errors.append(r.url[:90]) if r.url.startswith('http') and not r.url.startswith(url) else None)
    page.add_init_script("""window.framesDrawn = 0
      const draw = CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage = function(...args) {
        if (this.canvas.matches('.life-bg') && args.length === 3) framesDrawn++
        return draw.apply(this, args)
      }""")
    html = (ROOT / 'demo/index.html').read_text(encoding='utf8')
    page.route(url, lambda r: r.fulfill(content_type='text/html; charset=utf-8',
               body=html.replace('window.__FISHARIUM_DEMO__ = true', 'window.__FISHARIUM_DEMO__ = false')))
    page.route('**/client.js', lambda r: r.fulfill(path=ROOT / 'client.js'))
    page.route('**/api/fisharium/media/*', lambda r: r.fulfill(path=ROOT / 'assets/media' / r.request.url.split('/')[-1]))
    loc = page.locator

    def shot(name):
        page.mouse.move(2, 2)
        page.wait_for_timeout(350)
        if OUT:
            page.screenshot(path=OUT / (name + '.png'))

    def choose(theme):
        assert loc('.life-preview').count() == 5
        loc('.life-options label:has([value=' + theme + '])').click()
        assert loc('input[value=' + theme + ']').is_checked()
        loc('.fh-settings .fh-pop-close').click()
        page.wait_for_selector('.life-bg[data-life=' + theme + ']')
        page.wait_for_function("id => JSON.parse(localStorage['fisharium.settings.v1']).lifeTheme === id", arg=theme)

    def still():
        page.wait_for_timeout(250)
        frames = page.evaluate('framesDrawn')
        page.wait_for_timeout(360)
        assert frames > 0 and frames == page.evaluate('framesDrawn')

    page.goto(url)
    loc('.fh-connect-copy').wait_for()
    fixture = json.loads((ROOT / 'fixtures/example.state.v1.2.json').read_text(encoding='utf8'))
    for saved, expected in [(None, 'mobius'), ({'veil': 35}, 'mobius'), ({'lifeTheme': 'orbit'}, 'orbit')]:
        if saved:
            page.evaluate("s=>localStorage['fisharium.settings.v1']=JSON.stringify(s)", saved)
            page.reload()
            loc('.fh-connect-copy').wait_for()
        page.evaluate("s=>Fisharium.registerAdapter({id:'themes.test',capability:s.schema,read:()=>s})", fixture)
        loc('.fh-room-stage .life-bg[data-life=' + expected + ']').wait_for()
    page.evaluate("localStorage['fisharium.settings.v1']=JSON.stringify({lifeTheme:'invalid',veil:35})")
    page.reload()
    loc('.fh-connect-copy').wait_for()
    page.evaluate("s=>Fisharium.registerAdapter({id:'themes.test',capability:s.schema,read:()=>s})", fixture)
    page.wait_for_selector('.fh-room-stage .life-bg[data-life=mobius]')
    page.wait_for_function("document.querySelector('.fh-room-vid.is-on')?.readyState >= 2")
    hud = loc('.fh-ref-top,.fh-ref-left,.fh-ref-right,.fh-ref-bottomcanvas,.fh-room-vid.is-on')
    bounds = lambda: hud.evaluate_all('els=>els.map(e=>e.getBoundingClientRect().toJSON())')
    original = bounds()
    assert len(original) >= 5
    themes = ['bio', 'orbit', 'soft', 'neon', 'mobius']
    for theme in themes:
        loc('.fh-topbtn[aria-haspopup=dialog]').last.click()
        if theme == 'bio':
            shot('settings')
        choose(theme)
        still()
        assert bounds() == original
        assert loc('.life-bg[data-phase]').count() == int(theme == 'mobius')
        shot('room-' + theme + '-1440')
    assert page.evaluate("JSON.parse(localStorage['fisharium.settings.v1']).veil") == 35
    def opaque_plate():
        # A shifted or partially transparent plate leaves trails after DPR changes.
        assert loc('.life-bg').evaluate('''c => [0,c.width-1].every(x =>
            [0,c.height-1].every(y => c.getContext('2d').getImageData(x,y,1,1).data[3] === 255))''')

    band = loc('.fh-room-stage .life-bg')
    assert band.get_attribute('data-phase') == 'assembled'
    page.emulate_media(reduced_motion='no-preference')
    loc('.fh-ref-pause:enabled').click()
    page.wait_for_function('n=>framesDrawn>n+2', arg=page.evaluate('framesDrawn'))
    # Observe actual animation frames including the last lock and wrap.
    for stage in ['split', 'vortex', 'return', 'lock', 'assembled', 'split']:
        page.wait_for_function("s=>document.querySelector('.life-bg')?.dataset.phase===s",
                               arg=stage, timeout=13000)
    loc('.fh-ref-pause').click()
    still()
    opaque_plate()
    page.emulate_media(reduced_motion='reduce')
    loc('.life-bg[data-phase=assembled]').wait_for()
    still()
    page.set_viewport_size(dict(width=1920, height=1032))
    shot('room-mobius-1920')
    page.evaluate("Object.defineProperty(window,'devicePixelRatio',{value:3,configurable:true})")
    page.set_viewport_size(dict(width=2560, height=1440))
    page.wait_for_function('''() => {
        const c = document.querySelector('.life-bg')
        return c.clientWidth === 2560 && c.width < c.clientWidth && c.width*c.height <= 3204000
    }''')
    opaque_plate()
    page.evaluate("delete window.devicePixelRatio")
    page.set_viewport_size(dict(width=390, height=844))
    loc('.mob-hero .life-bg[data-life=mobius]').wait_for()
    loc('.mob-callbtn').wait_for()
    assert not loc('.mob-rotate').count()
    shot('room-mobius-390')
    for width,height in [(844,390),(667,375)]:
        page.set_viewport_size(dict(width=width,height=height))
        loc('.fh-room-stage .life-bg').wait_for()
        assert not loc('.mob-root').count()
        page.wait_for_timeout(550)
        hud_box = loc('.fh-ref-canvas').bounding_box()
        assert abs(hud_box['width']/hud_box['height'] - 1080/563)<.01
        assert hud_box['height'] >= height*.8
        shot('landscape-'+str(width))
    page.set_viewport_size(dict(width=390,height=844))
    loc('.mob-callbtn').wait_for()
    assert not loc('.mob-rotate').count()
    box = loc('.mob-hero .life-bg').bounding_box()
    assert box['width'] == 390 and box['height'] == 844
    page.evaluate("Object.defineProperty(window,'devicePixelRatio',{value:3})")
    page.set_viewport_size(dict(width=400, height=844))
    page.wait_for_function('''() => {
        const c = document.querySelector('.mob-hero .life-bg')
        return c && c.width === Math.ceil(c.clientWidth * 1.5)
    }''')
    opaque_plate()
    page.set_viewport_size(dict(width=390, height=844))
    page.reload()
    loc('.fh-connect-copy').wait_for()
    loc('.access-other summary').click()
    loc('[data-connect-choice=legacy]').click()
    loc('.nb-room .life-bg[data-life=mobius]').wait_for()
    shot('newborn-mobius-390')
    loc('.nb-settings').click()
    shot('settings-390')
    choose('bio')
    page.reload()
    page.locator('[data-resume]').click()
    loc('.nb-room .life-bg[data-life=bio]').wait_for()
    page.set_viewport_size(dict(width=1440, height=900))
    for theme in themes:
        loc('.nb-settings').click()
        choose(theme)
        shot('newborn-' + theme + '-1440')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function('n=>framesDrawn>n+2', arg=page.evaluate('framesDrawn'))
    page.evaluate("""Object.defineProperty(document,'hidden',{value:true, configurable:true})
                     document.dispatchEvent(new Event('visibilitychange'))""")
    still()
    page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_function('n=>framesDrawn>n+2', arg=page.evaluate('framesDrawn'))
    page.add_init_script('const now = Date.now; Date.now = () => now() + 16*3600000')
    page.reload()
    page.locator('[data-resume]').click()
    loc('[data-response=sleep]').wait_for()
    still()
    shot('newborn-sleep-1440')
    assert not errors, errors
    page.context.close()
    print('Five themes, frozen HUD, persistence, mobile, motion and sleep passed')


if __name__ == '__main__':
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), Static) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        address = 'http://127.0.0.1:%d/' % server.server_port
        try:
            with sync_playwright() as playwright:
                chromium = playwright.chromium.launch(args=['--enable-unsafe-swiftshader'])
                if '--brain' in sys.argv or '--themes' in sys.argv:
                    suite = theme_check if '--themes' in sys.argv else brain_check
                    suite(chromium, address)
                    chromium.close()
                    sys.exit(0)
                check(chromium, address)
                check(chromium, address, plugin=True)
                check(chromium, address, plugin=True, denied=True)
                check(chromium, address, english=True)
                chromium.close()
        finally:
            server.shutdown()
