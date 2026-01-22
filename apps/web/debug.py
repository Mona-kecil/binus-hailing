from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    
    # Capture console messages
    console_messages = []
    page.on("console", lambda msg: console_messages.append(f"{msg.type}: {msg.text}"))
    
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    
    # Take screenshot
    page.screenshot(path='/tmp/binus-hailing-debug.png', full_page=True)
    
    # Get all stylesheets
    stylesheets = page.evaluate("""() => {
        const sheets = [];
        for (const sheet of document.styleSheets) {
            try {
                sheets.push({
                    href: sheet.href,
                    rules: sheet.cssRules ? sheet.cssRules.length : 'N/A',
                    disabled: sheet.disabled
                });
            } catch (e) {
                sheets.push({href: sheet.href, error: e.message});
            }
        }
        return sheets;
    }""")
    
    # Check for CSS loading issues
    print("=== STYLESHEETS ===")
    for sheet in stylesheets:
        print(sheet)
    
    print("\n=== CONSOLE MESSAGES ===")
    for msg in console_messages:
        print(msg)
    
    # Check computed styles on body
    body_bg = page.evaluate("() => getComputedStyle(document.body).backgroundColor")
    print(f"\n=== BODY BACKGROUND ===\n{body_bg}")
    
    # Check if Tailwind classes are being applied
    test_element = page.evaluate("""() => {
        const el = document.querySelector('section');
        if (!el) return 'No section found';
        return {
            classes: el.className,
            computedBg: getComputedStyle(el).backgroundColor,
            computedBorder: getComputedStyle(el).border
        };
    }""")
    print(f"\n=== SECTION ELEMENT ===\n{test_element}")
    
    browser.close()
    print("\nScreenshot saved to /tmp/binus-hailing-debug.png")
