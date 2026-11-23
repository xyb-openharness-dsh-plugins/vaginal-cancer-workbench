#!/usr/bin/env python3
"""在装机产物上逐个点击小兰宝 VagiPal 全部一级导航与二级页签，验证 0 异常、0 4xx/5xx、0 垃圾值、390px 不横向溢出。"""
import argparse
import sys

from playwright.sync_api import sync_playwright

EMPTY_MARKS = ("本页签尚未实现", "尚未实现", "Not implemented")
GARBAGE_MARKS = ("undefined", "NaN", "[object Object]", "__VERSION_DISPLAY__", "__API_BASE__")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=5188)
    ap.add_argument("--width", type=int, default=1440)
    args = ap.parse_args()

    url = f"http://127.0.0.1:{args.port}/vaginal/"

    console_errors = []
    failed_requests = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": args.width, "height": 900})
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("requestfailed", lambda r: failed_requests.append(f"{r.method} {r.url}"))
        page.on(
            "response",
            lambda r: failed_requests.append(f"{r.status} {r.url}") if r.status >= 400 else None,
        )

        page.goto(url, wait_until="networkidle")
        page.wait_for_selector("#nav .nav-item", timeout=15000)

        bar = page.inner_text(".prototype-bar")
        print(f"顶栏状态：{bar}")
        assert "0.1.0" in bar, "开发/产物态顶栏必须完成版本占位注入"

        navs = page.eval_on_selector_all("#nav .nav-item", "els => els.map(e => e.dataset.go)")
        print(f"一级导航：{len(navs)} 个 → {navs}")
        assert len(navs) == 9, f"应有 9 个一级导航，实际 {len(navs)}"

        total_views = 0
        empty_tabs = []
        garbage_tabs = []
        for nav in navs:
            page.click(f'#nav .nav-item[data-go="{nav}"]')
            page.wait_for_timeout(120)
            tabs = page.eval_on_selector_all(".subnav .subtab", "els => els.map(e => e.dataset.go)")
            targets = tabs if tabs else [nav]
            for t in targets:
                if tabs:
                    page.click(f'.subnav .subtab[data-go="{t}"]')
                    page.wait_for_timeout(80)
                body = page.inner_text("#main")
                total_views += 1
                if any(m in body for m in EMPTY_MARKS) or len(body.strip()) < 30:
                    empty_tabs.append(f"{t}（{len(body.strip())} 字）")
                hits = [g for g in GARBAGE_MARKS if g in body]
                if hits:
                    garbage_tabs.append(f"{t} → {hits}")

        print(f"全部叶子视图遍历：{total_views} 个")
        assert total_views == 23, f"应遍历全部 23 个叶子视图，实际 {total_views}"

        page.set_viewport_size({"width": 390, "height": 844})
        page.click('#nav .nav-item[data-go="dash"]')
        page.wait_for_timeout(120)
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        print(f"390 宽横向溢出量：{overflow}px")
        browser.close()

    ok = (
        not console_errors
        and not page_errors
        and not failed_requests
        and not empty_tabs
        and not garbage_tabs
        and overflow <= 2
    )
    if not ok:
        print("FAIL:", {
            "console_errors": console_errors,
            "page_errors": page_errors,
            "failed_requests": failed_requests,
            "empty_tabs": empty_tabs,
            "garbage_tabs": garbage_tabs,
            "overflow": overflow,
        })
        sys.exit(1)
    print(f"PASS  产物全页签验收通过（9 主导航 / {total_views} 叶子视图 / 0 报错 / 0 失败请求 / 390px 溢出 {overflow}px）")


if __name__ == "__main__":
    main()
