"""Builds the Obito site pages (home, work, packages, cv, about, contact, 404)
and refreshes the header and footer on the older detail pages (community, engine, guard, data).
Run: py website/_build/build.py   (Jekyll skips folders that start with "_", so this is never served.)
The contact address is read from start.js, so it lives in one place.

Rule (GotMotion, 7 Dec 2026, after studying thegreatola.com): the home page is a front door only:
photo, name, one line, Work with me, moving proof, and doors to Work, Packages, CV, About, Contact.
Every inner page stays short: pictures, screenshots and motion explain; text only where they can't.
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://www.obitodontmiss.com/"
EMAIL = re.search(r'var EMAIL = "([^"]+)"', (ROOT / "start.js").read_text(encoding="utf-8")).group(1)
CV_PDF = "https://drive.google.com/file/d/1oCUyu1GkoWwNqqH4_JQkOYa33pHKjpPn/view"
PORTFOLIO_PDF = "https://drive.google.com/file/d/1D9tKqW_MYync5WpGFlgu2_bwcb4kbUMA/view"


def pic(p, name, alt, w, h, cls="", lazy=True):
    load = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    c = f' class="{cls}"' if cls else ""
    return (f'<picture><source type="image/webp" srcset="{p}img/{name}.webp">'
            f'<img src="{p}img/{name}.jpg" alt="{alt}" width="{w}" height="{h}"{c}{load}></picture>')


def head(p, title, desc, path):
    return f"""<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@ObitoDontMiss">
<meta name="theme-color" content="#F6F4EF">
<link rel="icon" type="image/png" href="{p}img/favicon.png"><link rel="apple-touch-icon" href="{p}img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{p}style.css"><link rel="stylesheet" href="{p}site.css">
<script defer src="https://cdn.vercel-insights.com/v1/script.js"></script>
</head><body>
"""


def header(p, cur=None):
    tabs = [("work/", "Work"), ("packages/", "Packages"), ("cv/", "CV"), ("about/", "About")]
    links = "".join(f'<a href="{p}{h}"' + (' aria-current="page"' if cur == t else "") + f">{t}</a>" for h, t in tabs)
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="top-in">
  <a class="logo" href="{p or './'}"><img src="{p}img/leslie-400.webp" alt="" width="34" height="34">Obito</a>
  <nav class="menu" aria-label="Main">{links}</nav>
  <span class="hclock" data-clock aria-hidden="true">Lagos</span>
  <a class="btn-p" href="{p}contact/">Work with me <span class="arr" aria-hidden="true"></span></a>
</div></header>
"""


def footer(p):
    return f"""<footer class="ft"><div class="in">
  <span>&copy; <span data-year>2026</span> Leslie Odiaka (Obito). I'll never ask for a seed phrase, a private key or a wallet connection.</span>
  <nav aria-label="Elsewhere"><a href="mailto:{EMAIL}">Email</a><a href="https://x.com/ObitoDontMiss" rel="noopener" target="_blank">X</a><a href="https://t.me/ObitoDontMiss" rel="noopener" target="_blank">Telegram</a><a href="https://www.linkedin.com/in/leslie-odiaka/" rel="noopener" target="_blank">LinkedIn</a></nav>
</div></footer>
<script src="{p}site.js" defer></script>
"""


def end(p, line="Let's build yours.", primary=("contact/", "Work with me"), secondary=("packages/", "Get a package")):
    return f"""<section class="end"><h2 class="h2 rv">{line}</h2>
<div class="acts rv"><a class="btn-p" href="{p}{primary[0]}">{primary[1]} <span class="arr" aria-hidden="true"></span></a><a class="btn-s" href="{p}{secondary[0]}">{secondary[1]}</a></div></section>
"""


def chips(name, legend, opts):
    items = "".join(f'<label><input type="radio" name="{name}" value="{o}"><span>{o}</span></label>' for o in opts)
    return f'<fieldset><legend>{legend}</legend><div class="chips">{items}</div></fieldset>'


def brief(p):
    return f"""<form class="brief" novalidate>
  {chips("need", "What you need", ["Community Growth", "Content Engine", "DontMiss Guard", "AMA recaps", "A free check"])}
  {chips("budget", "Budget", ["Under USD 1.5K", "USD 1.5K to 3K", "USD 3K+", "Not sure yet"])}
  {chips("when", "Timeline", ["This month", "Next 1 to 3 months", "Just exploring"])}
  <div class="duo"><div class="f"><label for="b-name">Your name</label><input type="text" id="b-name" name="name" autocomplete="name"></div>
  <div class="f"><label for="b-proj">Project and X handle</label><input type="text" id="b-proj" name="proj" placeholder="Harbor, @harbor_fi"></div></div>
  <div class="f" style="margin-bottom:6px"><label for="b-note">Anything else? <span style="font-weight:400;color:var(--mu)">(optional)</span></label>
  <textarea id="b-note" name="note" placeholder="e.g. token launch in February"></textarea></div>
  <button class="btn-p" type="submit">Send my brief <span class="arr" aria-hidden="true"></span></button>
  <p class="err" role="alert"></p>
  <div class="ok" aria-live="polite"><b>Your email app should be open with the brief filled in.</b> Nothing opened? Email <a href="mailto:{EMAIL}">{EMAIL}</a>; your brief is copied, ready to paste.</div>
  <p class="alts">Or DM <a href="https://x.com/ObitoDontMiss" target="_blank" rel="noopener">@ObitoDontMiss on X</a> or <a href="https://t.me/ObitoDontMiss" target="_blank" rel="noopener">Telegram</a>.</p>
</form>"""


STRIP = [
    ("space-sunpump", "SunPump X Space flyer, 1 January 2026, with Obito among the speakers", 900, 506),
    ("tg-blend-contest", "Blend Protocol Telegram: thread contest reminder", 900, 1011),
    ("space-tilted-ama", "Tilted Community AMA flyer: Can Web3 Fix Gaming?", 900, 506),
    ("recap-still", "Quote clip still from a sample recap of Pocket Dragons AMA 12, recap by Obito", 900, 1125),
    ("space-working-web3", "What Is Actually Working in Web3, an X Space hosted by Runesoul", 900, 900),
    ("tg-runesoul-help", "Runesoul Telegram: helping a new member get started", 900, 1251),
    ("space-digitalk", "DigiFinex DigiTalk EP47 flyer with Obito, Community Manager at Runesoul ARPG", 900, 900),
    ("handbook-cover", "Cover of Community Growth Strategy, Leslie Odiaka's 389-page handbook", 800, 1131),
    ("space-tilted-march", "Tilted Community AMA flyer, March", 900, 506),
    ("tg-blend-discussion", "Blend Protocol Telegram: a member discussion about cross-chain Bitcoin", 900, 640),
    ("space-taunt", "tauntAI Twitter Space flyer with @ObitoDontMiss as a panel speaker", 900, 505),
    ("space-tilted-april", "Tilted Community AMA flyer, April: Who owns the data?", 900, 506),
    ("tilted-catto", "Tilted partnership announcement", 900, 506),
]


def strip(p):
    figs = "".join(f"<figure>{pic(p, n, a, w, h)}</figure>" for n, a, w, h in STRIP)
    dup = "".join(f'<figure aria-hidden="true">{pic(p, n, "", w, h)}</figure>' for n, a, w, h in STRIP)
    return f'<section aria-label="Moments from the work" class="strip"><div class="track">{figs}{dup}</div></section>\n'


ICON = {
    "work": '<path d="M4 8h16v11H4zM9 8V5h6v3"/>',
    "pack": '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    "cv": '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
    "about": '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    "contact": '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
}


def icon(k):
    return f'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg>'


def doors(p):
    items = [
        ("work/", "work", "See my work", pic(p, "space-tilted-ama", "", 900, 506)),
        ("packages/", "pack", "Get a package", ""),
        ("cv/", "cv", "Check my CV", pic(p, "space-digitalk", "", 900, 900)),
        ("about/", "about", "About me", pic(p, "leslie-400", "", 400, 400)),
        ("contact/", "contact", "Contact me", ""),
    ]
    out = []
    for i, (h, k, label, img) in enumerate(items):
        cls = "door" + (" has-img" if img else " plain") + (" hot" if k == "contact" else "")
        bg = f'<span class="bg">{img}</span>' if img else ""
        out.append(f'<a class="{cls} rv" style="--d:{i * 0.06:.2f}s" href="{p}{h}">{bg}<span class="ic">{icon(k)}</span><span class="lb">{label}</span><span class="ar" aria-hidden="true">&rarr;</span></a>')
    return '<nav class="doors" aria-label="Where to next">' + "".join(out) + "</nav>"


TESTI = [
    ("dm-cory-raise", 900, 250, "Because you've been doing awesome.", "Cory", "CEO, Runesoul ARPG", "C",
     "Telegram message from Cory, CEO of Runesoul: upping your salary, to round it out and because you've been doing awesome. The amount is blurred."),
    ("dm-cory-spaces", 900, 675, "Your points all sound spot on.", "Cory", "CEO, Runesoul ARPG", "C",
     "Telegram messages from Cory, CEO of Runesoul, thanking Obito for covering his X Space: looks like you had a good crowd too."),
    ("dm-troy", 900, 633, "Good work!", "Troy Yan", "Blend Protocol", "T",
     "Telegram chat: Obito sends Troy Yan the Blend team's first meeting summary; Troy replies well received, good work."),
]


def testimonials(p):
    out = []
    for i, (img, w, h, q, who, role, ini, alt) in enumerate(TESTI):
        out.append(f'<figure class="tm rv" style="--d:{i * 0.08:.2f}s"><div class="shot">{pic(p, img, alt, w, h)}</div>'
                   f'<blockquote>&ldquo;{q}&rdquo;</blockquote><figcaption><span class="av" aria-hidden="true">{ini}</span><span><b>{who}</b>{role}</span></figcaption></figure>')
    return '<div class="tms">' + "".join(out) + "</div>"


LOG = """<div class="log rv" data-log>
<div class="log-h" aria-hidden="true"><i></i><i></i><i></i><b>room.log</b></div>
<ol>
<li><span><span class="k">spaces</span> <span class="v">83</span> <span class="d">in about three months</span></span></li>
<li><span><span class="k">largest_room</span> <span class="v">36.3K</span> <span class="d">listeners</span></span></li>
<li><span><span class="k">runesoul</span> <span class="v">200+</span> <span class="d">members, from near-silent</span></span></li>
<li><span><span class="k">recap</span> <span class="v">within the hour</span></span></li>
</ol></div>"""

GUARD_MOCK = """<div class="mock" aria-hidden="true">
<div class="b warn"><span class="n">"Support Team"</span>DM me to fix your claim</div>
<div class="b me"><span class="n">DontMiss Guard</span>Not the team. Admins never DM first.</div>
<div class="b"><span class="n">02:14</span>Owner alerted</div></div>"""


def home():
    p = ""
    return (head(p, "Leslie Odiaka (Obito) · Web3 community growth",
                 "I help Web3 teams build communities that stay. 83 Web3 X Spaces in about three months. Taking new projects.", "")
            + header(p) + f"""<main id="main" class="home">
<section class="hero2">
  <div>
    <span class="pill"><span class="dot" aria-hidden="true"></span>Taking new projects</span>
    <h1 class="name"><span>Leslie</span><span>Odiaka</span></h1>
    <p class="one">I help Web3 teams build communities that stay.</p>
    <div class="acts"><a class="btn-p" href="contact/">Work with me <span class="arr" aria-hidden="true"></span></a><a class="btn-s" href="work/">See my work</a></div>
  </div>
  <figure class="photo">{pic(p, "leslie-800", "Leslie Odiaka, known as Obito, smiling, giving a thumbs up", 800, 800, lazy=False)}<figcaption>@ObitoDontMiss</figcaption></figure>
</section>
{strip(p)}
<section class="sec doors-sec"><div class="in">{doors(p)}</div></section>
</main>
""" + footer(p) + "</body></html>\n")


def fig(p, n, a, w, h, cls="", cap=""):
    c = f"<figcaption>{cap}</figcaption>" if cap else ""
    return f'<figure class="{cls}">{pic(p, n, a, w, h, "crop" if "crop" in cls else "")}{c}</figure>'


def work():
    p = "../"
    def case(id_, when, title, line, res, gal):
        r = "".join(f"<li>{x}</li>" for x in res)
        return (f'<article class="case" id="{id_}"><div class="rv"><span class="when">{when}</span><h2>{title}</h2><p>{line}</p><ul class="res">{r}</ul></div>'
                f'<div class="gal rv">{gal}</div></article>')
    cases = [
        case("runesoul", "Community Manager · Feb 2025 to Mar 2026", "Runesoul ARPG",
             "A near-silent Telegram grown to 200+ members, with AMAs alongside the CEO and Spaces hosted on the official account.",
             ["200+ members", "13 months", "Reports every two weeks"],
             fig(p, "runesoul-banner", "Runesoul ARPG: Discover the Uncharted", 349, 349) + fig(p, "tg-runesoul-help", "Runesoul Telegram: Obito helps a new member get started and offers the FAQ guide he wrote; member names blurred", 900, 1251, "crop") + fig(p, "space-working-web3", "What Is Actually Working in Web3, an X Space hosted by Runesoul with AI Layer, Gear Runner and Nebulai", 900, 900, "wide")),
        case("spaces", "Speaker and host · Oct 2025 to Jan 2026", "83 Web3 X Spaces",
             "In about three months, nine of them as host, next to founders and senior operators.",
             ["83 Spaces", "9 hosted", "Largest room 36.3K"],
             fig(p, "space-sunpump", "SunPump X Space flyer: Is the bull market obsolete?, 1 January 2026", 900, 506, "wide") + fig(p, "space-digitalk", "DigiFinex DigiTalk EP47 flyer with Obito, Community Manager at Runesoul ARPG", 900, 900) + fig(p, "space-taunt", "tauntAI Twitter Space flyer with @ObitoDontMiss among the panel speakers", 900, 505)),
        case("tilted", "Marketing Manager and Business Developer · Feb to Apr 2026", "Tilted",
             "About 20 X Spaces, Discord community calls and partnership outreach.",
             ["About 20 Spaces", "726 on one AMA"],
             fig(p, "space-tilted-ama", "Tilted Community AMA flyer: Can Web3 Fix Gaming?, 24 March", 900, 506, "wide") + fig(p, "space-tilted-march", "Tilted Community AMA flyer, 10 March: GameFi after incentives", 900, 506) + fig(p, "space-tilted-april", "Tilted Community AMA flyer, 3 April: Who owns the data?", 900, 506)),
        case("blend", "Community Manager · Sep to Dec 2024", "Blend Protocol",
             "A near-inactive Telegram to about 50 members before launch: a thread contest, ambassadors, education sessions, four Spaces.",
             ["About 50 before launch", "4 Spaces co-hosted"],
             fig(p, "tg-blend-contest", "Blend Telegram: the thread contest reminder Obito pinned", 900, 1011, "crop") + fig(p, "tg-blend-discussion", "Blend Telegram: a member discussion about cross-chain Bitcoin; member name blurred", 900, 640)),
        case("recaps", "Recap kit", "AMA recaps",
             "Your AMA as a recap, a five-post thread and a quote clip, usually within the hour. Every quote checked against the recording.",
             ["Within the hour", "30+ sample recaps"],
             '<figure class="wide"><video class="clip" data-auto muted loop playsinline preload="none" poster="../img/recap-still.jpg" width="1080" height="1350" aria-label="Quote clip: Sam Withers, founder of Pocket Dragons, on AMA 12. Recap by Obito."><source src="../img/recap-clip.mp4" type="video/mp4"></video><figcaption>A sample from Pocket Dragons&rsquo; public AMA #12. Not a client.</figcaption></figure>'),
        case("guard", "Demo", "DontMiss Guard",
             "Catches fake admins and scam links in the hours your team is asleep, and answers only with facts you approved.",
             ["Shadow week first", "Free Telegram check"],
             f'<figure class="wide">{GUARD_MOCK}<figcaption>An example, not a client&rsquo;s group.</figcaption></figure>'),
    ]
    return (head(p, "Work · Leslie Odiaka (Obito)", "Runesoul, 83 Web3 X Spaces, Tilted, Blend Protocol, AMA recaps and DontMiss Guard, with screenshots.", "work/")
            + header(p, "Work") + f'<main id="main"><div class="ph ph-split"><div><h1>Work</h1><p class="lead">The rooms I&rsquo;ve run, and what changed.</p></div>{LOG}</div>'
            + '<div class="sec" style="padding-top:12px"><div class="in">' + "".join(cases) + '</div></div>'
            + '<section class="sec" style="padding-top:0"><div class="in"><h2 class="h2 rv">In their words</h2>' + testimonials(p) + '</div></section>'
            + end(p) + "</main>" + footer(p) + "</body></html>\n")


def packages():
    p = "../"
    def card(id_, name, line, items, detail, check, img, main=False, check_to="contact/?need=A%20free%20check"):
        li = "".join(f"<li>{x}</li>" for x in items)
        q = name.replace(" ", "%20")
        return (f'<article class="pk3{" main" if main else ""} rv" id="{id_}"><div class="pk3-im">{img}</div><div class="pk3-tx"><h2>{name}</h2><p>{line}</p><ul>{li}</ul>'
                f'<div class="pk3-go"><a class="btn-p" href="{p}contact/?need={q}">Start <span class="arr" aria-hidden="true"></span></a>'
                f'<a class="btn-s" href="{p}{check_to}">{check}</a></div>'
                f'<a class="more" href="{p}{detail}">Full breakdown &rarr;</a></div></article>')
    body = (card("community", "Community Growth", "A Telegram and Discord people come back to.",
                 ["A diagnosis first", "A weekly live moment, hosted", "A report every two weeks"], "community/", "Free community check",
                 pic(p, "tg-runesoul-help", "", 900, 1251, "top", lazy=False), True)
            + card("engine", "Content Engine", "Your X and LinkedIn, done for you.",
                   ["Written in your voice", "Every fact checked", "You approve every post"], "engine/", "Two weeks free",
                   pic(p, "space-sunpump", "", 900, 506, lazy=False), check_to="engine/#plans")
            + card("guard", "DontMiss Guard", "Scam cover for the hours your team sleeps.",
                   ["Catches fake admins and links", "Answers only with approved facts", "A free week first"], "guard/", "Free Telegram check",
                   GUARD_MOCK))
    steps = """<ol class="flow rv"><li><b>Brief</b>a minute</li><li><b>Call</b>20 minutes</li><li><b>Scope</b>three options, priced</li><li><b>Start</b>invoice in USDC or USDT</li></ol>"""
    return (head(p, "Packages · Leslie Odiaka (Obito)", "Community Growth, the Content Engine and DontMiss Guard, each with a free first step.", "packages/")
            + header(p, "Packages") + '<main id="main"><div class="ph"><h1>Packages</h1><p class="lead">Three ways in. Each starts free.</p></div>'
            + f'<div class="sec" style="padding-top:20px"><div class="in"><div class="pk3s">{body}</div>'
            + f'<p class="aside rv">Only need your AMAs recapped? <a href="{p}contact/?need=AMA%20recaps">Start with recaps</a></p>'
            + f'<h2 class="h2 rv" style="margin-top:56px">How we start</h2>{steps}</div></div>'
            + end(p, "Not sure which one fits?", ("contact/", "Ask me"), ("work/", "See my work")) + "</main>" + footer(p) + "</body></html>\n")


def cv():
    p = "../"
    roles = [
        ("Nov 2026 to now", "Community Growth Strategist", "Independent"),
        ("Mar 2026 to now", "Host", "The Becoming Podcast"),
        ("Feb to Apr 2026", "Marketing Manager and Business Developer", "Tilted"),
        ("Oct 2025 to Jan 2026", "Speaker and host", "83 Web3 X Spaces"),
        ("Feb 2025 to Mar 2026", "Community Manager", "Runesoul ARPG"),
        ("Sep to Dec 2024", "Community Manager", "Blend Protocol"),
        ("Early 2024", "Community Moderator", "Where it started"),
    ]
    tl = "".join(f'<li class="rv"><span class="when">{w}</span><h3>{t}</h3><p>{o}</p></li>' for w, t, o in roles)
    return (head(p, "CV · Leslie Odiaka (Obito)", "Leslie Odiaka's CV and portfolio: community manager and growth strategist for Web3 teams since 2024.", "cv/")
            + header(p, "CV") + '<main id="main"><div class="ph"><h1>CV</h1><p class="lead">Web3 community since 2024. Remote, Lagos time.</p>'
            + f'<div class="acts" style="margin-top:22px"><a class="btn-p" href="{CV_PDF}" target="_blank" rel="noopener">Download CV <span class="arr" aria-hidden="true"></span></a><a class="btn-s" href="{PORTFOLIO_PDF}" target="_blank" rel="noopener">Portfolio (PDF)</a></div></div>'
            + f'<div class="sec" style="padding-top:36px"><div class="in cvgrid"><ol class="tline">{tl}</ol>'
            + f'<aside class="cvside rv"><a class="pf" href="{PORTFOLIO_PDF}" target="_blank" rel="noopener">{pic(p, "space-working-web3", "", 900, 900)}<span>Portfolio <span aria-hidden="true">&#8599;</span></span></a>'
            + '<p class="small">Computer Engineering, Federal University Oye-Ekiti.</p>'
            + f'<p class="small">Also: hourly <a href="{p}data/">AI data work</a>.</p></aside></div></div>'
            + end(p) + "</main>" + footer(p) + "</body></html>\n")


def about():
    p = "../"
    return (head(p, "About · Leslie Odiaka (Obito)", "Leslie Odiaka, known online as Obito: Web3 community manager since 2024, now a community growth strategist.", "about/")
            + header(p, "About") + f"""<main id="main"><div class="ph"><h1>About</h1></div>
<section class="sec" style="padding-top:24px"><div class="in rec" style="align-items:start">
  <figure class="photo" style="max-width:460px">{pic(p, "leslie-800", "Leslie Odiaka, smiling, giving a thumbs up", 800, 800)}</figure>
  <div class="rv">
    <p class="lead" style="color:var(--ink);font-weight:700;font-size:clamp(22px,2.4vw,28px);letter-spacing:-.02em">Hi, I'm Leslie. Online, I'm Obito.</p>
    <p class="lead">I started in Web3 in early 2024 as a moderator and was running a community by September. That seat taught me what makes people stay, and what a team loses when they leave.</p>
    <p class="lead">I don't write code. I learn a product well enough to make it make sense to the people it's for.</p>
    <ul class="ways"><li>Your facts, never invented ones</li><li>Nothing goes out without your OK</li><li>Measured on who stays</li><li>A few clients at a time</li></ul>
    <figure class="book">{pic(p, "handbook-cover", "Cover of Community Growth Strategy, a 389-page textbook and field workbook by Leslie Odiaka", 800, 1131)}<figcaption><b>Community Growth Strategy</b>My 389-page handbook, and the method behind every package.</figcaption></figure>
  </div>
</div></section>
""" + end(p) + "</main>" + footer(p) + "</body></html>\n")


def contact():
    p = "../"
    return (head(p, "Contact · Leslie Odiaka (Obito)", "Tell me what you need, your budget and timeline. I reply within 24 hours.", "contact/")
            + header(p) + f"""<main id="main"><section class="sec" style="padding-top:clamp(28px,5vw,64px)"><div class="in cta-card">
  <div>
    <div class="me">{pic(p, "leslie-400", "", 400, 400)}<span><b>Leslie Odiaka</b><span class="pill" style="margin-top:6px"><span class="dot" aria-hidden="true"></span>Taking new projects</span></span></div>
    <h1 class="h2" style="font-size:clamp(34px,4.6vw,56px)">Work with me</h1>
    <p class="lead">A minute of answers. I reply within 24 hours.</p>
    <ol class="flow flow-v"><li><b>Brief</b>you're here</li><li><b>Call</b>20 minutes</li><li><b>Scope</b>three options, priced</li><li><b>Start</b>half upfront, against an invoice</li></ol>
  </div>
  {brief(p)}
</div></section>
</main>""" + footer(p) + "</body></html>\n")


def notfound():
    p = "/"
    h = head(p, "Page not found · Leslie Odiaka (Obito)", "This page moved. Start from the home page.", "404.html")
    h = h.replace('<meta name="theme-color"', '<meta name="robots" content="noindex"><meta name="theme-color"')
    return (h + header(p) + f'<main id="main"><div class="ph"><h1>That page isn&rsquo;t here.</h1></div><section class="sec" style="padding-top:12px"><div class="in">{doors(p)}</div></section>'
            + "</main>" + footer(p) + "</body></html>\n")



def write(rel, html):
    f = ROOT / rel
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(html, encoding="utf-8", newline="\n")


def refresh_old(rel, cur):
    f = ROOT / rel
    s = f.read_text(encoding="utf-8")
    p = "../"
    s = re.sub(r'<a class="skip".*?</header>\n(<main id="main">\n)?', "", s, flags=re.S)
    s = re.sub(r'<nav class="nav".*?</nav>\n?', "", s, count=1, flags=re.S)
    s = re.sub(r'(</main>\n)?<section class="end".*?</section>\n', "", s, flags=re.S)
    s = re.sub(r'<footer.*?</footer>\n?(<script src="\.\./site\.js" defer></script>\n)?', "", s, count=1, flags=re.S)
    s = s.replace("<body>\n", "<body>\n" + header(p, cur) + '<main id="main">\n', 1)
    tail = "</main>\n" + end(p).replace('<section class="end">', '<section class="end" style="border-top:1px solid var(--ln)">') + footer(p)
    s = re.sub(r'(<script src="\.\./start\.js"></script>)', lambda m: tail + m.group(1), s, count=1)
    if "site.css" not in s:
        s = s.replace('<link rel="stylesheet" href="../style.css">', '<link rel="stylesheet" href="../style.css"><link rel="stylesheet" href="../site.css">')
    s = re.sub(r'<meta name="theme-color"[^>]*>(<meta name="theme-color"[^>]*>)?', '<meta name="theme-color" content="#F6F4EF">', s)
    s = re.sub(r'<link rel="icon"[^>]*>', '<link rel="icon" type="image/png" href="../img/favicon.png">', s)
    s = s.replace("Sora:wght@400;600;700&", "Sora:wght@400;600;700;800&")
    if "vercel-insights" not in s:
        s = s.replace("</head>", '<script defer src="https://cdn.vercel-insights.com/v1/script.js"></script>\n</head>')
    f.write_text(s, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    write("index.html", home())
    write("work/index.html", work())
    write("packages/index.html", packages())
    write("cv/index.html", cv())
    write("about/index.html", about())
    write("contact/index.html", contact())
    write("404.html", notfound())
    for rel, cur in [("community/index.html", "Packages"), ("engine/index.html", "Packages"), ("guard/index.html", "Packages"), ("data/index.html", "CV")]:
        refresh_old(rel, cur)
    urls = ["", "work/", "packages/", "community/", "engine/", "guard/", "guard/how-it-works/", "cv/", "about/", "contact/"]
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + "".join(f"  <url><loc>{SITE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n")
    print("built")
