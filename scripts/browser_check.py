from playwright.sync_api import sync_playwright
import sys
import csv
from decimal import Decimal

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/chromium")
    page = b.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "console",
        lambda m: print(m.text[:180]) if m.type in ["warning", "error"] else None,
    )
    page.goto("http://localhost:" + (sys.argv[1] if len(sys.argv) > 1 else "3000"))
    page.wait_for_selector(".stat")
    for w in [1440, 390, 1024, 768, 320]:
        page.set_viewport_size({"width": w, "height": 980})
        page.wait_for_timeout(450)
        assert page.evaluate("document.body.scrollWidth") == w
    page.set_viewport_size({"width": 1440, "height": 900})
    page.locator(".stat").nth(1).click()
    page.get_by_text("Orders trend").wait_for()
    page.get_by_label("Show table").click()
    assert page.locator(".plot tbody tr").count() == 30
    page.get_by_label("Date range").select_option("7")
    page.wait_for_function("document.querySelectorAll('.plot tbody tr').length===7")
    page.locator(".slice").first.click()
    page.wait_for_function("document.querySelectorAll('.slice').length===1")
    with page.expect_download() as dl:
        page.get_by_text("Export", exact=True).click()
    assert dl.value.suggested_filename.endswith(".csv")
    with dl.value.path().open(newline="") as file:
        rows = list(csv.DictReader(file))
    assert {row["Period"] for row in rows} == {"current", "previous"}
    assert len({row["Channel"] for row in rows}) == 1
    amount = sum(Decimal(row["Revenue (USD)"]) for row in rows if row["Period"] == "current")
    assert page.locator(".stat strong").first.inner_text() == f"${amount:,.0f}"
    page.locator("nav").get_by_text("Orders").click()
    page.get_by_label("Filter Orders").fill("XXXX")
    page.get_by_text("No matching records.").wait_for()
    page.keyboard.press("Control+k")
    page.get_by_label("Find a page").fill("prod")
    page.locator(".result").click()
    page.get_by_label("Filter Products").wait_for()
    page.set_viewport_size({"width": 390, "height": 844})
    page.get_by_label("Toggle navigation").click()
    page.locator("nav").get_by_text("Overview").click()
    page.wait_for_selector(".stat")
    assert not errors, errors
    print("Passed browser checks")
