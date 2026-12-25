"""Optional Chromium integration checks. Build both clients, then run with Python Playwright.
Pass a screenshot directory as the first argument to save the acceptance frames.
"""
import http.server
import json
from pathlib import Path
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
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
        page.wait_for_selector('[data-connect-choice=newborn]')
        if not denied:
            shot('connect')
            page.locator('[data-connect-choice=have]').click()
            page.wait_for_selector('.fh-connect-method')
            page.locator('.fh-connect-restart').click()
        page.locator('[data-connect-choice=newborn]').click()
    page.wait_for_selector('.nb-tap')
    if not plugin:
        page.context.set_offline(True)
        if not english:
            for width, height in [(1440, 900), (1920, 1032), (390, 844)]:
                page.set_viewport_size(dict(width=width, height=height))
                page.wait_for_timeout(250)
                shot('start-' + str(width))
            page.set_viewport_size(dict(width=1440, height=900))
            page.wait_for_timeout(250)
            shot('start')
    assert page.locator('.bp-board canvas').count() == 2
    assert page.locator('.bp-meter i[data-lit=true]').count() == 0
    assert page.locator('.bp-board canvas').first.evaluate('(c) => c.width <= Math.ceil(c.clientWidth * 1.5)')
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
        page.locator('[data-connect-choice=newborn]').click()
        page.locator('.nb-main header button').click()
        page.wait_for_selector('.fh-room-stage')
        assert page.evaluate('reads') >= 2
        page.wait_for_function("document.querySelector('.fh-room-vid.is-on').readyState >= 2")
        assert page.locator('.tw-readings strong').all_text_contents() == ['3条', '5个', '72%']
        assert not page.locator('.fh-room-bg').count()
        assert page.evaluate("document.querySelector('.fh-room-vid.is-on').paused")
        assert page.locator('.bp-meter i[data-lit=true]').count() == 7
        page.wait_for_timeout(650)
        shot('connected-reduced')
        page.emulate_media(reduced_motion='no-preference')
        if page.evaluate("document.querySelector('.fh-room-vid.is-on').paused"):
            page.locator('.tw-motion').click()
        page.wait_for_function("!document.querySelector('.fh-room-vid.is-on').paused")
        for width, height in [(1440, 900), (1920, 1032), (390, 844)]:
            page.set_viewport_size(dict(width=width, height=height))
            page.wait_for_timeout(300)
            shot('connected-' + str(width))
        assert page.locator('.bp-board').get_attribute('aria-hidden') == 'true'
        page.locator('.tw-menu summary').press('Enter')
        page.wait_for_selector('.tw-menu[open] .fh-connect-open')
        shot('menu')
        page.keyboard.press('Escape')
        page.locator('.fh-ref-calltoggle').click()
        page.wait_for_selector('.fh-room-calltray:not([hidden])')
        assert page.locator('.fh-dive-tools button').first.is_disabled()
        page.locator('.fh-ref-calltoggle').click()
        page.locator('.fh-dive-tools button').first.click()
        page.wait_for_selector('[data-layer="overview"]')
        page.keyboard.press('Escape')
        page.wait_for_selector('[data-layer="room"]', state='attached')
        page.set_viewport_size(dict(width=1360, height=800))
        page.locator('.tw-motion').click()
        page.wait_for_function("document.querySelector('.fh-room-vid.is-on').paused")
        page.locator('.tw-menu summary').click()
        page.locator('.tw-switch').click()
        page.wait_for_selector('.fh-room-bg')
        page.locator('.tw-switch').click()
        page.wait_for_selector('.tw-room')
        page.evaluate("""localStorage.setItem('fh_default_mode','1')
                         localStorage.setItem('fisharium.adapter.v1','external.test')""")
        page.reload()
        page.locator('.fh-connect-open').click()
        page.locator('[data-connect-choice=newborn]').click()
        page.reload()
        page.locator('.nb-main header button').click()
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
        page.locator('.nb-main header button').click()
        page.wait_for_selector('.fh-room-stage')
        page.wait_for_function("document.querySelector('.fh-room-vid').readyState >= 2")
        page.wait_for_timeout(1250)
        shot('sample')
        page.locator('.nb-sample button').click()
        page.context.set_offline(False)
        page.reload()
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
        page.locator('.nb-socket').click(click_count=2, delay=45)
        page.wait_for_selector('[data-response=ask]')
    assert not errors, errors
    assert responses and all(code == 200 and path.startswith(url) for code, path in responses), responses
    print('Passed', {'plugin': plugin, 'denied': denied, 'english': english}, len(responses), 'HTTP 200, no errors')
    page.context.close()


if __name__ == '__main__':
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), Static) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        address = 'http://127.0.0.1:%d/' % server.server_port
        try:
            with sync_playwright() as playwright:
                chromium = playwright.chromium.launch()
                check(chromium, address)
                check(chromium, address, plugin=True)
                check(chromium, address, plugin=True, denied=True)
                check(chromium, address, english=True)
                chromium.close()
        finally:
            server.shutdown()
