import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
host = subprocess.Popen(["node", "tools/test-live.mjs", "--browser"], cwd=root,
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
try:
    origin = host.stdout.readline().strip()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 820})
        page.set_default_timeout(7000)
        errors, ops = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: ops.append(r.post_data_json["op"]) if r.method == "POST" else None)
        page.goto(origin)
        loc = page.locator
        loc("[data-connect-choice=newborn]").click()
        expect(loc(".fh-live")).to_contain_text("等待连接模型")
        loc("[data-live=create]").click()
        expect(loc("[data-field=registry]")).to_have_text("34/34")
        expect(loc("[data-field=ticks]")).not_to_have_text("1")
        loc("[data-live=feed]").click()
        send = loc("[data-live=say]")
        def say():
            page.get_by_placeholder("对它说句话").fill("你好")
            send.click()
        say()
        expect(loc("[data-field=tokens_heard]")).to_have_text("2")
        assert not page.get_by_text("外部模型表达 ·", exact=True).count()
        page.get_by_placeholder("Base URL").fill("https://example.invalid/v1")
        page.get_by_placeholder("模型名称").fill("stub")
        pwd = loc("input[type=password]")
        pwd.fill("mock-only-browser")
        loc("[data-live=configure]").click()
        expect(pwd).to_have_count(0)
        say()
        expect(loc(".fh-live")).to_contain_text("外部模型表达 · 小鱼挥鳍")
        expect(loc("[data-field=tokens_heard]")).to_have_text("4")
        assert "mock-only-browser" not in page.evaluate("JSON.stringify([localStorage,sessionStorage])")
        page.set_viewport_size({"width":390,"height":844})
        assert loc(".fh-live").evaluate("e => e.scrollWidth <= e.clientWidth")
        def reject_disconnect(route):
            if route.request.post_data_json["op"] == "disconnect":
                route.fulfill(status=409, json={"error": "BUSY"})
            else:
                route.continue_()
        endpoint = "**/api/fisharium/v1/newborn"
        page.route(endpoint, reject_disconnect)
        loc("[data-live=disconnect]").click()
        expect(loc(".fh-live")).to_contain_text("未确认清除 Key")
        expect(pwd).to_have_count(0)
        page.unroute(endpoint, reject_disconnect)
        say()
        expect(send).to_be_disabled()
        loc("[data-live=disconnect]").click()
        expect(pwd).to_have_value("")
        expect(loc(".fh-live")).to_contain_text("已停止等待模型回复")
        expect(loc("[data-field=tokens_heard]")).to_have_text("6")
        expect(page.get_by_text("外部模型表达 ·", exact=True)).to_have_count(1)
        say()
        expect(loc("[data-field=tokens_heard]")).to_have_text("8")
        page.get_by_text("结束会话并清除 Key").click()
        expect(loc("[data-connect-choice=newborn]")).to_be_visible()
        assert ops.count("configure") == 1 and "shutdown" in ops and not errors
        browser.close()
        print("Live browser passed with real IPC and mock HTTPS")
finally:
    host.communicate("stop", timeout=8)
    assert host.returncode == 0
