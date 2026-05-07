from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()

    # Navigate to dashboard
    page.goto('http://localhost:5555')
    page.wait_for_load_state('networkidle')
    time.sleep(1)  # Wait for JS to poll API and update

    # Take screenshot
    page.screenshot(path='/tmp/vibe-dashboard.png', full_page=True)
    print("✓ Screenshot saved to /tmp/vibe-dashboard.png")

    # Verify content
    content = page.content()

    checks = [
        ('Local System Analytics' in content, 'Title present'),
        ('CPU Usage' in content, 'CPU card present'),
        ('Memory Usage' in content, 'Memory card present'),
        ('app.js' in content, 'JavaScript loaded'),
        (page.locator('text=CPU Usage').is_visible(), 'CPU card visible'),
        (page.locator('text=Memory Usage').is_visible(), 'Memory card visible'),
    ]

    for check, desc in checks:
        status = "✓" if check else "✗"
        print(f"{status} {desc}")

    # Check console for errors
    console_logs = []
    page.on('console', lambda msg: console_logs.append(f"[{msg.type}] {msg.text}"))

    # Make a few requests to see polling in action
    page.wait_for_timeout(3000)

    # Check if any errors occurred
    errors = [log for log in console_logs if 'error' in log.lower()]
    if errors:
        print(f"\n⚠ Console errors: {errors}")
    else:
        print("\n✓ No console errors")

    browser.close()
    print("\n✓ Dashboard verification complete!")
