"""Shared page template for the unified Hatha Yoga site.

render_page(title, content_html, site, active, root) -> full HTML document
using the shell classes defined in assets/site.css.

All content pages live at depth 2 (e.g. hyp/team/index.html), so `root`
defaults to "../../". Nav hrefs are built relative to `root` so the site
works both when served from / and from a project subpath.
"""

# label -> slug path relative to site root (no leading slash)
NAVS = {
    "hyp": [
        ("Home",          "hyp/"),
        ("Team",          "hyp/team/"),
        ("Publications",  "hyp/publications/"),
        ("Gallery",       "hyp/gallery/"),
        ("Films",         "hyp/films/"),
        ("Events",        "hyp/events/"),
        ("Resources",     "hyp/resources/"),
        ("Libraries",     "hyp/libraries/"),
        ("Blog",          "hyp/blog/"),
    ],
    "hp": [
        ("Home",            "hp/"),
        ("Team",            "hp/team/"),
        ("Events",          "hp/events/"),
        ("Digital Edition", "hp/reader/"),
        ("Printed Edition", "hp/printed-edition/"),
        ("Traces",          "hp/traces/"),
    ],
}

TITLES = {"hyp": "The Haṭha Yoga Project", "hp": "Haṭhapradīpikā Online"}

FOOTERS = {
    "hyp": ('<span>The Haṭha Yoga Project · SOAS University of London</span>'
            '<span><a href="{root}hp/">Haṭhapradīpikā Online →</a></span>'),
    "hp":  ('<span>Haṭhapradīpikā Online · a critical edition &amp; translation</span>'
            '<span><a href="{root}hyp/">The Haṭha Yoga Project →</a> · '
            '<a href="{root}hp/imprint/">Imprint</a> · '
            '<a href="{root}hp/privacy-policy-2/">Privacy</a></span>'),
}


def _nav(site, active, root):
    out = []
    for label, slug in NAVS[site]:
        cur = ' aria-current="page"' if slug == active else ''
        out.append(f'<a href="{root}{slug}"{cur}>{label}</a>')
    return "\n      ".join(out)


MAP_ASSETS = (
    '<link rel="stylesheet" href="{root}assets/vendor/leaflet.css">\n'
    '<link rel="stylesheet" href="{root}assets/vendor/MarkerCluster.css">\n'
    '<script defer src="{root}assets/vendor/leaflet.js"></script>\n'
    '<script defer src="{root}assets/vendor/leaflet.markercluster.js"></script>\n'
    '<script defer src="{root}assets/map.js"></script>\n')


def render_page(title, content_html, site, active="", root="../../"):
    site_title = TITLES[site]
    nav = _nav(site, active, root)
    footer = FOOTERS[site].format(root=root)
    # Leaflet only ships on the page that actually has a map
    mapassets = MAP_ASSETS.format(root=root) if 'id="fieldmap"' in content_html else ""
    # substitute content placeholders per page depth
    content_html = (content_html
                    .replace("{{IMG}}", f"{root}{site}/assets/img")
                    .replace("{{ROOT}}", root))
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} — {site_title}</title>
<link rel="icon" type="image/svg+xml" href="{root}favicon.svg">
<link rel="stylesheet" href="{root}assets/site.css">
<link rel="stylesheet" href="{root}assets/{site}.css">
<script defer src="{root}assets/lightbox.js"></script>
<script defer src="{root}assets/films.js"></script>
<script defer src="{root}assets/tabs.js"></script>
{mapassets}</head>
<body class="site-{site}">
<header class="site-header">
  <div class="site-topbar"><div class="site-topbar-inner">
    <a class="site-over" href="{root}">Light on Haṭha Yoga</a>
  </div></div>
  <div class="site-header-inner">
    <a class="site-title" href="{root}{site}/">{site_title}</a>
    <nav class="site-nav">
      {nav}
    </nav>
  </div>
</header>

<main class="site-main narrow">
{content_html}
</main>

<footer class="site-footer"><div class="site-footer-inner">
  {footer}
</div></footer>
</body>
</html>
"""
