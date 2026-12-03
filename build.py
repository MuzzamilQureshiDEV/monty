"""Assemble the 3 static pages from src/ + shared partials.

Usage:  python build.py
Edits go in src/*.html (page bodies) or the PARTIALS below; the root *.html files are generated.
Placeholders: {{head|Title|Description}}  {{header|home}}  {{footer}}  {{arrow}}  {{i:name}}
"""
from pathlib import Path
import re

ROOT = Path(__file__).parent
SRC = ROOT / "src"

ICONS = {
    "arrow": '<path d="M5 12h14M12 5l7 7-7 7"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "layout": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    "mobile": '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    "pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    "image": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    "server": '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "tag": '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
    "play": '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    "pause": '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
    "left": '<path d="m15 18-6-6 6-6"/>',
    "right": '<path d="m9 18 6-6-6-6"/>',
    "x": '<path d="M18 6 6 18M6 6l12 12"/>',
    "move": '<path d="m18 8 4 4-4 4M6 8l-4 4 4 4M2 12h20"/>',
    "star": '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    "alert": '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    "chat": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "zap": '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "external": '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    "copy": '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
}

SPRITE = (
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">'
    + "".join(
        f'<symbol id="i-{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
        f'stroke-linecap="round" stroke-linejoin="round">{v}</symbol>'
        for k, v in ICONS.items()
    )
    + "</svg>"
)


def icon(name, size=20):
    return f'<svg width="{size}" height="{size}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


ARROW = f'<span class="arrow">{icon("arrow", 18)}{icon("arrow", 18)}</span>'

HEAD = """<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0E0E10">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="img/work2.jpg">
<link rel="icon" href="img/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/styles.css">
</head>"""

NAV = [("home", "index.html", "Home"), ("portfolio", "portfolio.html", "Portfolio"),
       ("services", "index.html#services", "Services"), ("packages", "index.html#packages", "Packages")]


def cur(key, page):
    return ' aria-current="page"' if key == page else ""


def header(page):
    links = "".join(
        f'<a href="{href}"{cur(key, page)}>{label}</a>' for key, href, label in NAV
    )
    mm_links = "".join(
        f'<li><a class="mm-link" href="{href}"{cur(key, page)}>'
        f'<small>0{i + 1}</small>{label}</a></li>'
        for i, (key, href, label) in enumerate(NAV + [("request", "request.html", "Request a site")])
    )
    cta = "" if page == "request" else f"""
<div class="mobile-cta" aria-label="Quick actions">
  <a class="btn btn--primary" href="request.html">Request a website {ARROW}</a>
  <a class="btn call-btn" href="tel:07484886782" aria-label="Call Monty on 07484 886782">{icon("phone")}</a>
</div>"""
    return f"""<a class="skip-link" href="#main">Skip to content</a>
{SPRITE}
<header class="site-header">
  <div class="container nav">
    <a class="brand" href="index.html" aria-label="Monty Web Designs, home">
      <img src="img/logo.jpg" alt="" width="40" height="40">
      <span class="brand-word">Monty<span>WebDesigns</span></span>
    </a>
    <nav class="nav-links" aria-label="Main">{links}</nav>
    <a class="btn btn--primary btn--sm btn--magnetic nav-cta" href="request.html">Request a website {ARROW}</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
      <span class="bars"><span></span><span></span></span>
    </button>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
  <nav aria-label="Mobile"><ul>{mm_links}</ul></nav>
  <div class="mm-foot">
    <a class="btn btn--primary btn--block" href="request.html">Request a website {ARROW}</a>
    <a href="mailto:montywebdesigns@outlook.com">montywebdesigns@outlook.com</a>
    <a href="tel:07484886782">07484 886782</a>
  </div>
</div>{cta}"""


FOOTER = f"""<footer class="site-footer grain">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="img/logo.jpg" alt="MontyWebDesigns. Modern websites. Local service." width="72" height="72" loading="lazy">
        <p>Modern websites. Local service. Clear, fast websites for UK businesses, built in Birmingham.</p>
        <div class="socials">
          <a href="https://wa.me/447484886782" aria-label="Message Monty on WhatsApp" rel="noopener" target="_blank">{icon("chat")}</a>
          <a href="mailto:montywebdesigns@outlook.com" aria-label="Email Monty">{icon("mail")}</a>
          <a href="tel:07484886782" aria-label="Call Monty">{icon("phone")}</a>
        </div>
      </div>
      <div>
        <h4>Pages</h4>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="portfolio.html">Portfolio</a></li>
          <li><a href="index.html#services">Services</a></li>
          <li><a href="index.html#packages">Packages</a></li>
          <li><a href="request.html">Request a website</a></li>
        </ul>
      </div>
      <div>
        <h4>Let's talk about your website</h4>
        <ul class="footer-links">
          <li><a href="mailto:montywebdesigns@outlook.com">{icon("mail", 18)} montywebdesigns@outlook.com</a></li>
          <li><a href="tel:07484886782">{icon("phone", 18)} 07484 886782</a></li>
          <li><a href="request.html">{icon("pin", 18)} Birmingham, UK</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-giant" aria-hidden="true">Monty.</div>
    <div class="footer-bottom">
      <span>&copy; 2026 Monty Web Designs &middot; Birmingham</span>
      <span>Websites that bring local customers through the door.</span>
    </div>
  </div>
</footer>"""


def render(text):
    text = re.sub(r"\{\{head\|([^|]*)\|([^}]*)\}\}", lambda m: HEAD.format(title=m[1], desc=m[2]), text)
    text = re.sub(r"\{\{header\|(\w+)\}\}", lambda m: header(m[1]), text)
    text = text.replace("{{footer}}", FOOTER).replace("{{arrow}}", ARROW)
    text = re.sub(r"\{\{i:(\w+)(?::(\d+))?\}\}", lambda m: icon(m[1], int(m[2] or 20)), text)
    left = re.findall(r"\{\{[^}]*\}\}", text)
    if left:
        raise SystemExit(f"Unresolved placeholders: {left}")
    return text


if __name__ == "__main__":
    for page in sorted(SRC.glob("*.html")):
        out = ROOT / page.name
        out.write_text(render(page.read_text(encoding="utf-8")), encoding="utf-8")
        print("built", out.name)
