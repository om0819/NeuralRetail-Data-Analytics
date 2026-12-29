"""Run against the local isolated Phase 1 fixture with email auto-confirm enabled."""

import secrets
import os
from playwright.sync_api import sync_playwright, expect

assert os.environ.get("SUPABASE_AUTH_URL") == "http://127.0.0.1:55442"
url = "http://127.0.0.1:3000"
email = secrets.token_hex(10) + "@example.com"
password = secrets.token_hex(16)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(viewport={"width": 1360, "height": 860})
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url + "/dashboard")
    expect(page).to_have_url(url + "/login")

    def press(label):
        page.get_by_role("button", name=label, exact=True).click()

    def link(label):
        page.get_by_role("link", name=label, exact=True).click()

    def fill(name, value):
        page.locator(f'[name="{name}"]:visible').first.fill(value)

    def heading(value):
        expect(
            page.get_by_role("heading", name=value, exact=True).first
        ).to_be_visible()

    def capture(name):
        if os.environ.get("CAPTURE"):
            page.screenshot(path=f"/workspace/NeuralRetail-{name}.png", full_page=True)

    heading("Sign in")
    capture("Login")
    link("Create account")
    heading("Create account")
    fill("email", email)
    fill("password", password)
    fill("name", "Asha Patel")
    press("Create account")
    heading("Set up a workspace")
    cookies = {c["name"]: c for c in page.context.cookies()}
    assert all(cookies[c]["httpOnly"] for c in ("nr_access", "nr_refresh"))
    page.context.clear_cookies(name="nr_access")
    page.reload()
    heading("Set up a workspace")
    assert any(c["name"] == "nr_access" for c in page.context.cookies())
    for company in ("Northstar", "Lumen Foods"):
        fill("name", company)
        fill("description", "Monthly operations and planning")
        press("Create workspace")
        heading(company)
        if company == "Northstar":
            link("New workspace")
        if company == "Northstar":
            heading("Set up a workspace")
    link("Northstar")
    heading("Northstar")
    page.reload()
    heading("Northstar")
    capture("Workspace")
    link("Settings")
    heading("Workspace settings")
    fill("name", "Northstar Studio")
    press("Save changes")
    expect(page.get_by_role("status")).to_have_text("Changes saved.")
    link("Members")
    heading("Members")
    link("Profile")
    heading("Your profile")
    fill("name", "Asha P.")
    press("Save profile")
    expect(page.get_by_role("status")).to_have_text("Changes saved.")
    page.set_viewport_size({"width": 390, "height": 860})
    link("Northstar Studio")
    heading("Northstar Studio")
    assert page.evaluate("document.body.scrollWidth") <= 390
    capture("Workspace-mobile")
    press("Sign out")
    heading("Sign in")
    page.goto(url + "/dashboard")
    heading("Sign in")
    fill("email", email)
    fill("password", password)
    press("Sign in")
    heading("Northstar Studio")
    link("Settings")
    heading("Workspace settings")
    page.get_by_text("Delete workspace", exact=True).click()
    fill("confirm", "Northstar Studio")
    press("Request deletion")
    heading("Lumen Foods")
    assert page.goto(url + "/sample").status == 404
    assert not errors, errors
    print(
        "Registration, refresh, workspace switching, profile, mobile, logout, sign-in and deletion passed"
    )
