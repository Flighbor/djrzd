"""Gera a identidade visual DJ RESENDE / RZD.

Uso:  python build.py            (gera tudo)
      python build.py post story (gera só essas peças)
"""
import os, random, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(__file__).resolve().parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

PRETO, VOLT, OSSO, FUMACA, CINZA = "#0B0B0E", "#9B6BFF", "#F1F0EA", "#1C1C22", "#8B8B94"


# ---------- marca ----------

def rzd(fill, cls=""):
    """Monograma RZD. As 4 barras do Z são o 'degrau' (um equalizador)."""
    return f'''<svg class="{cls}" viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg"><g fill="{fill}">
<path d="M0 0H24V120H0Z"/>
<path fill-rule="evenodd" d="M0 0H64A36 36 0 0 1 64 72H0Z M24 24H64A12 12 0 0 1 64 48H24Z"/>
<path d="M40 72H66L100 120H74Z"/>
<g transform="translate(116 0)"><path d="M0 0H100V24H0Z"/><path d="M0 96H100V120H0Z"/>
<path d="M60 28H100V41H60Z"/><path d="M40 45H80V58H40Z"/><path d="M20 62H60V75H20Z"/><path d="M0 79H40V92H0Z"/></g>
<path fill-rule="evenodd" transform="translate(232 0)" d="M0 0H48A60 60 0 0 1 48 120H0Z M24 24H48A36 36 0 0 1 48 96H24Z"/>
</g></svg>'''


def degrau(fill, cls="", style=""):
    """As 4 barras soltas, para usar como elemento gráfico."""
    return f'''<svg class="{cls}" style="{style}" viewBox="0 0 100 64" xmlns="http://www.w3.org/2000/svg"><g fill="{fill}">
<path d="M60 0H100V13H60Z"/><path d="M40 17H80V30H40Z"/><path d="M20 34H60V47H20Z"/><path d="M0 51H40V64H0Z"/></g></svg>'''


def espectro(w, h, n, seed=7, cor=FUMACA, destaque=VOLT, chance=.12, gap=.35):
    """Barras de equalizador (aleatórias mas fixas pela seed)."""
    rnd = random.Random(seed)
    bw = w / n
    out = []
    for i in range(n):
        x = i / n
        env = 0.35 + 0.65 * (1 - abs(x - .45) * 1.4) ** 2
        bh = max(6, h * env * (0.35 + rnd.random() * 0.65))
        c = destaque if rnd.random() < chance else cor
        out.append(f'<rect x="{i*bw + bw*gap/2:.1f}" y="{h-bh:.1f}" width="{bw*(1-gap):.1f}" height="{bh:.1f}" fill="{c}"/>')
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg">{"".join(out)}</svg>'


GRAIN = ("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'>"
         "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/>"
         "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter>"
         "<rect width='100%' height='100%' filter='url(%23n)'/></svg>")

CSS = """
:root{--preto:#0B0B0E;--volt:#9B6BFF;--osso:#F1F0EA;--fumaca:#1C1C22;--cinza:#8B8B94;--linha:#2A2A31}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent;overflow:hidden}
body{font-family:Unbounded,sans-serif;color:var(--osso);-webkit-font-smoothing:antialiased}
.art{position:relative;width:100%;height:100%;overflow:hidden;background:var(--preto)}
.mono{font-family:'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.20;mix-blend-mode:overlay;background:url("GRAIN")}
.abs{position:absolute}
svg{display:block}
.dot{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--volt);box-shadow:0 0 .8em var(--volt);margin-right:.7em;vertical-align:.05em}
.fit{display:inline-block;white-space:nowrap}
.out{color:transparent;-webkit-text-stroke:3px var(--osso)}
.wm{font-weight:900;letter-spacing:-.015em;line-height:1;white-space:nowrap}
.wm .dj{font-weight:300;margin-right:.22em}
""".replace("GRAIN", GRAIN)

FIT_JS = """
document.fonts.ready.then(()=>{
  document.querySelectorAll('[data-fit]').forEach(el=>{
    const alvo=+el.dataset.fit; let fs=parseFloat(getComputedStyle(el).fontSize);
    for(let i=0;i<4;i++){const w=el.getBoundingClientRect().width; fs*=alvo/w; el.style.fontSize=fs+'px';}
  });
  document.body.dataset.ok=1;
});
"""


def page(w, h, body, extra_css=""):
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@300;400;500;600;800;900&family=JetBrains+Mono:wght@400;500;700;800&display=block" rel="stylesheet">
<style>{CSS} html,body{{width:{w}px;height:{h}px}} {extra_css}</style></head>
<body>{body}<script>{FIT_JS}</script></body></html>"""


# ---------- peças ----------

PECAS = {}


def peca(nome, arquivo, w, h, escala=1, transparente=False, aparar=False):
    def deco(fn):
        PECAS[nome] = dict(arquivo=arquivo, w=w, h=h, escala=escala, transp=transparente, aparar=aparar, fn=fn)
        return fn
    return deco


# --- logos (fundo transparente, aparados) ---

for cor_nome, cor in [("violeta", VOLT), ("branco", OSSO), ("preto", PRETO)]:
    def _mk(cor=cor):
        return page(1020, 360, f'<div style="padding:0">{rzd(cor)}</div>')
    peca(f"rzd-{cor_nome}", f"01-logos/rzd-{cor_nome}.png", 1020, 360, 2, True, True)(_mk)


def _wordmark(cor_dj, cor_nome):
    return page(1700, 300, f'''<div style="padding:40px"><div class="wm" style="font-size:150px;color:{cor_nome}">
<span class="dj" style="color:{cor_dj}">DJ</span>RESENDE</div></div>''')


for nome, (a, b) in {"branco": (OSSO, OSSO), "preto": (PRETO, PRETO), "cor": (VOLT, OSSO), "cor-claro": (PRETO, PRETO)}.items():
    if nome == "cor-claro":
        continue
    peca(f"wm-{nome}", f"01-logos/dj-resende-{nome}.png", 1700, 300, 2, True, True)(lambda a=a, b=b: _wordmark(a, b))


def _lockup(cor_logo, cor_txt):
    return page(1100, 640, f'''<div style="padding:60px 80px;display:flex;flex-direction:column;align-items:center;gap:46px">
<div style="width:940px">{rzd(cor_logo)}</div>
<div class="fit" data-fit="940" style="font-weight:500;font-size:60px;letter-spacing:.62em;margin-right:-.62em;color:{cor_txt}">DJ RESENDE</div></div>''')


for nome, (a, b) in {"branco": (OSSO, OSSO), "preto": (PRETO, PRETO), "cor": (VOLT, OSSO)}.items():
    peca(f"lockup-{nome}", f"01-logos/lockup-{nome}.png", 1100, 640, 2, True, True)(lambda a=a, b=b: _lockup(a, b))


# --- redes ---

@peca("perfil-vinil", "02-redes/perfil-vinil.png", 1080, 1080)
def _():
    sulcos = "".join(f'<circle cx="540" cy="540" r="{r}" fill="none" stroke="rgba(255,255,255,{.035 + (r % 5 == 0) * .03})" stroke-width="1"/>'
                     for r in range(214, 468, 3))
    return page(1080, 1080, f'''<div class="art" style="background:radial-gradient(circle at 50% 50%,#17171c,#060608 70%)">
<div class="abs" style="left:70px;top:70px;width:940px;height:940px;border-radius:50%;
 background:conic-gradient(from 20deg,transparent 0 8%,rgba(255,255,255,.07) 13%,transparent 19% 58%,rgba(255,255,255,.05) 63%,transparent 69%),#0d0d10;
 box-shadow:0 0 0 2px #1d1d23,0 30px 80px rgba(0,0,0,.7),0 0 120px rgba(155,107,255,.10)"></div>
<svg class="abs" style="left:0;top:0" width="1080" height="1080">{sulcos}
<defs><path id="arco" d="M540,540 m-168,0 a168,168 0 1,1 336,0 a168,168 0 1,1 -336,0"/></defs>
<circle cx="540" cy="540" r="200" fill="{VOLT}"/>
<text font-family="JetBrains Mono" font-weight="800" font-size="19" letter-spacing="6" fill="{PRETO}">
<textPath href="#arco" startOffset="0" textLength="1040" lengthAdjust="spacing">DJ RESENDE ● A.K.A. RZD ● DJ RESENDE ● A.K.A. RZD ●</textPath></text>
<circle cx="540" cy="540" r="140" fill="none" stroke="{PRETO}" stroke-width="1.5" opacity=".35"/>
</svg>
<div class="abs" style="left:432px;top:502px;width:216px">{rzd(PRETO)}</div>
<div class="grain"></div></div>''')


@peca("perfil-volt", "02-redes/perfil-violeta.png", 1080, 1080)
def _():
    return page(1080, 1080, f'''<div class="art" style="background:{VOLT}">
<div class="abs" style="left:220px;top:428px;width:640px">{rzd(PRETO)}</div>
<div class="abs mono" style="left:0;right:0;top:700px;text-align:center;font-weight:700;font-size:28px;letter-spacing:.5em;color:{PRETO}">DJ RESENDE</div>
<div class="grain" style="mix-blend-mode:multiply;opacity:.25"></div></div>''')


@peca("post", "02-redes/post-apresentacao.png", 1080, 1350)
def _():
    return page(1080, 1350, f'''<div class="art">
<div class="abs" style="left:-150px;top:120px;width:1380px;height:760px;background:radial-gradient(closest-side,rgba(155,107,255,.20),transparent)"></div>
<div class="abs mono" style="top:64px;left:72px;right:72px;display:flex;justify-content:space-between;font-size:22px;color:var(--cinza)">
 <span>RZD — 001</span><span style="color:var(--osso)"><i class="dot"></i>AGENDA ABERTA</span></div>
<div class="abs" style="left:72px;right:72px;top:122px;height:2px;background:var(--linha)"></div>
<div class="abs" style="left:72px;top:250px;width:936px;filter:drop-shadow(0 0 40px rgba(155,107,255,.35))">{rzd(VOLT)}</div>
<div class="abs" style="left:72px;top:690px;right:72px">
 <div style="font-weight:300;font-size:58px;line-height:1.1">Prazer,</div>
 <div class="wm fit" data-fit="936" style="font-size:100px;margin-top:14px"><span class="dj">DJ</span>RESENDE</div>
 <div class="mono" style="margin-top:34px;font-size:26px;color:var(--volt);font-weight:700">A.K.A. RZD</div>
</div>
<div class="abs" style="left:72px;right:72px;bottom:150px;display:flex;align-items:flex-end;justify-content:space-between">
 {degrau(VOLT, style="width:120px")}
 <div class="mono" style="text-align:right;font-size:24px;line-height:1.7;color:var(--cinza)">Sets · Eventos · Festas<br><span style="color:var(--osso)">Booking na DM ↗</span></div>
</div>
<div class="abs" style="left:72px;right:72px;bottom:110px;height:2px;background:var(--linha)"></div>
<div class="abs mono" style="left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;font-size:20px;color:#55555e">
 <span>DJ RESENDE</span><span>2026</span></div>
<div class="grain"></div></div>''')


@peca("story", "02-redes/story-hoje-tem-rzd.png", 1080, 1920)
def _():
    return page(1080, 1920, f'''<div class="art">
<div class="abs" style="left:0;bottom:0;opacity:.9;-webkit-mask-image:linear-gradient(to top,#000 20%,transparent 95%)">{espectro(1080, 620, 54, seed=3)}</div>
<div class="abs" style="left:-200px;top:180px;width:1100px;height:700px;background:radial-gradient(closest-side,rgba(155,107,255,.18),transparent)"></div>
<div class="abs" style="left:72px;right:72px;top:250px">
 <div class="mono" style="font-size:26px;color:var(--cinza)"><i class="dot"></i>Ao vivo · set completo</div>
 <div class="fit" data-fit="936" style="font-weight:900;font-size:250px;line-height:.95;color:var(--volt);margin-top:30px">HOJE</div>
 <div style="display:flex;align-items:center;gap:40px;margin-top:10px">
  <div style="font-weight:900;font-size:230px;line-height:.95">TEM</div>
  {degrau(OSSO, style="width:300px;opacity:.9")}
 </div>
 <div style="width:936px;margin-top:70px">{rzd(OSSO)}</div>
</div>
<div class="abs mono" style="left:72px;right:72px;top:1290px;border:2px solid var(--osso);background:rgba(11,11,14,.8);font-size:30px">
 <div style="display:flex;border-bottom:2px solid var(--osso)"><span style="width:240px;padding:26px 30px;border-right:2px solid var(--osso);color:var(--cinza)">Data</span><span style="padding:26px 30px;font-weight:700">Sáb · 14.11</span></div>
 <div style="display:flex;border-bottom:2px solid var(--osso)"><span style="width:240px;padding:26px 30px;border-right:2px solid var(--osso);color:var(--cinza)">Hora</span><span style="padding:26px 30px;font-weight:700">23h → até tarde</span></div>
 <div style="display:flex"><span style="width:240px;padding:26px 30px;border-right:2px solid var(--osso);color:var(--cinza)">Local</span><span style="padding:26px 30px;font-weight:700;color:var(--volt)">Nome do lugar</span></div>
</div>
<div class="grain"></div></div>''')


# --- eventos ---

@peca("flyer", "03-eventos/flyer-evento.png", 1080, 1350)
def _():
    sulcos = "".join(f'<circle cx="560" cy="560" r="{r}" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="1"/>' for r in range(190, 556, 4))
    return page(1080, 1350, f'''<div class="art">
<div class="abs" style="left:340px;top:-90px;width:1120px;height:1120px;border-radius:50%;
 background:conic-gradient(from 200deg,transparent 0 8%,rgba(255,255,255,.07) 13%,transparent 19% 58%,rgba(255,255,255,.05) 63%,transparent 69%),#0f0f13;box-shadow:0 0 140px rgba(155,107,255,.12)"></div>
<svg class="abs" style="left:340px;top:-90px" width="1120" height="1120">{sulcos}<circle cx="560" cy="560" r="180" fill="{VOLT}"/></svg>
<div class="abs" style="left:780px;top:428px;width:240px">{rzd(PRETO)}</div>
<div class="abs mono" style="left:72px;top:72px;font-size:24px;color:var(--cinza);line-height:1.7">RZD Sessions<br><span style="color:var(--osso)">Ep. 01</span></div>
<div class="abs" style="left:64px;top:250px;line-height:.86">
 <div style="font-weight:900;font-size:300px;color:var(--volt);letter-spacing:-.04em">14</div>
 <div style="font-weight:900;font-size:300px;letter-spacing:-.04em">.11</div>
 <div class="mono" style="font-size:32px;margin-top:40px;font-weight:700;padding-left:8px">Sábado · 23h</div>
</div>
<div class="abs" style="left:72px;right:72px;bottom:72px">
 <div class="mono" style="font-size:22px;color:var(--cinza)">Line-up</div>
 <div class="wm" style="font-size:96px;margin-top:18px"><span class="dj" style="color:var(--volt)">DJ</span>RESENDE</div>
 <div style="font-weight:300;font-size:44px;margin-top:12px;color:var(--cinza)">+ convidados</div>
 <div style="height:2px;background:var(--linha);margin:44px 0 32px"></div>
 <div style="display:flex;justify-content:space-between;align-items:center" class="mono">
  <span style="font-size:26px">Nome do lugar · Cidade</span>
  <span style="font-size:22px;font-weight:800;background:var(--volt);color:var(--preto);padding:14px 22px">Lista na bio</span>
 </div>
</div>
<div class="grain"></div></div>''')


# --- sets ---

@peca("capa-set", "04-sets/capa-set-vol01.png", 1500, 1500, 2)
def _():
    return page(1500, 1500, f'''<div class="art" style="background:{VOLT};color:{PRETO}">
<div class="abs mono" style="left:90px;right:90px;top:90px;display:flex;justify-content:space-between;font-size:30px;font-weight:700">
 <span>DJ Resende</span><span>Set ao vivo</span><span>2026</span></div>
<div class="abs" style="left:90px;right:90px;top:150px;height:3px;background:{PRETO}"></div>
<div class="abs" style="left:510px;top:240px;width:900px">{degrau(PRETO)}</div>
<div class="abs" style="left:90px;right:90px;bottom:90px">
 <div style="display:flex;align-items:flex-end;justify-content:space-between">
  <div style="width:520px">{rzd(PRETO)}</div>
  <div class="mono" style="font-size:30px;font-weight:800;text-align:right;line-height:1.5">Vol.<br><span style="font-family:Unbounded;font-size:150px;letter-spacing:-.04em;line-height:1">01</span></div>
 </div>
 <div class="fit" data-fit="1320" style="font-weight:900;font-size:200px;line-height:1;margin-top:40px;letter-spacing:-.02em">SESSIONS</div>
</div>
<div class="grain" style="mix-blend-mode:multiply;opacity:.3"></div></div>''')


@peca("banner", "04-sets/banner-soundcloud-youtube.png", 1240, 260, 2)
def _():
    return page(1240, 260, f'''<div class="art">
<div class="abs" style="right:0;bottom:0;opacity:.95;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 40%)">{espectro(760, 200, 70, seed=11)}</div>
<div class="abs" style="left:56px;top:0;bottom:0;display:flex;align-items:center;gap:34px">
 <div style="width:270px;filter:drop-shadow(0 0 20px rgba(155,107,255,.35))">{rzd(VOLT)}</div>
 <div style="width:2px;height:96px;background:var(--linha)"></div>
 <div><div class="wm" style="font-size:42px"><span class="dj">DJ</span>RESENDE</div>
 <div class="mono" style="font-size:13px;color:var(--cinza);margin-top:14px">Sets · Agenda · Booking na DM</div></div>
</div>
<div class="grain"></div></div>''')


# --- guia ---

@peca("guia", "guia-da-marca.png", 1920, 1240)
def _():
    chips = "".join(f'''<div style="flex:1;background:{c};border:2px solid #2a2a31;padding:22px;display:flex;flex-direction:column;justify-content:flex-end;color:{t}">
<div style="font-weight:800;font-size:22px">{n}</div><div class="mono" style="font-size:15px;margin-top:6px;opacity:.8">{c}</div></div>'''
                     for n, c, t in [("Preto Grave", PRETO, OSSO), ("Violeta", VOLT, PRETO), ("Osso", OSSO, PRETO), ("Fumaça", FUMACA, OSSO)])
    return page(1920, 1240, f'''<div class="art" style="padding:64px;display:grid;grid-template-columns:1.25fr 1fr 1fr;grid-template-rows:auto 1fr 1fr;gap:20px">
<div class="mono" style="grid-column:1/-1;display:flex;justify-content:space-between;font-size:20px;color:var(--cinza);padding-bottom:10px">
 <span style="color:var(--osso)">DJ Resende — Identidade visual</span><span>v1 · 10.2026</span></div>
<div style="background:#0f0f13;border:2px solid var(--linha);position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:30px">
 <div class="abs mono" style="left:24px;top:22px;font-size:15px;color:var(--cinza)">01 · Logo principal</div>
 <div style="width:560px;filter:drop-shadow(0 0 30px rgba(155,107,255,.3))">{rzd(VOLT)}</div>
 <div class="fit" data-fit="560" style="font-weight:500;font-size:30px;letter-spacing:.62em;margin-right:-.62em">DJ RESENDE</div>
</div>
<div style="background:{VOLT};position:relative;display:flex;align-items:center;justify-content:center">
 <div class="abs mono" style="left:24px;top:22px;font-size:15px;color:{PRETO}">02 · Monograma</div>
 <div style="width:380px">{rzd(PRETO)}</div>
</div>
<div style="background:{OSSO};position:relative;display:flex;align-items:center;justify-content:center;color:{PRETO}">
 <div class="abs mono" style="left:24px;top:22px;font-size:15px;color:#666">03 · Nome por extenso</div>
 <div class="wm" style="font-size:52px"><span class="dj">DJ</span>RESENDE</div>
</div>
<div style="border:2px solid var(--linha);padding:24px;display:flex;flex-direction:column;gap:18px">
 <div class="mono" style="font-size:15px;color:var(--cinza)">04 · Cores</div>
 <div style="flex:1;display:flex;gap:12px">{chips}</div>
</div>
<div style="border:2px solid var(--linha);padding:24px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="mono" style="font-size:15px;color:var(--cinza)">05 · Tipografia</div>
 <div><div style="font-weight:900;font-size:64px;line-height:1">Aa</div><div style="font-size:20px;margin-top:8px">Unbounded <span style="color:var(--cinza)">— títulos</span></div></div>
 <div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:40px">Aa 0123</div><div style="font-size:20px;margin-top:8px">JetBrains Mono <span style="color:var(--cinza)">— infos</span></div></div>
</div>
<div style="border:2px solid var(--linha);padding:24px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="mono" style="font-size:15px;color:var(--cinza)">06 · O degrau</div>
 {degrau(VOLT, style="width:200px")}
 <div style="font-size:19px;line-height:1.5;font-weight:300">As 4 barras do Z são um equalizador. Use soltas como divisor, padrão de fundo ou animação no ritmo.</div>
</div>
<div class="grain"></div></div>''', extra_css=".art{background:var(--preto)}")


# ---------- render ----------

COR = os.environ.get("COR", VOLT).upper()          # troca a cor principal: COR=#FF2D3D
SAIDA = Path(os.environ["SAIDA"]) if "SAIDA" in os.environ else ROOT


def tingir(html):
    if COR == VOLT:
        return html
    r, g, b = (int(COR[i:i + 2], 16) for i in (1, 3, 5))
    return html.replace(VOLT, COR).replace("155,107,255", f"{r},{g},{b}")


def render(nome, cfg):
    html = SRC / f"{nome}.html"
    html.write_text(tingir(cfg["fn"]()), encoding="utf-8")
    out = SAIDA / cfg["arquivo"]
    out.parent.mkdir(parents=True, exist_ok=True)
    args = [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            f"--window-size={cfg['w']},{cfg['h']}", f"--force-device-scale-factor={cfg['escala']}",
            "--virtual-time-budget=9000", f"--screenshot={out}"]
    if cfg["transp"]:
        args.append("--default-background-color=00000000")
    args.append(html.as_uri())
    subprocess.run(args, check=True, capture_output=True)
    if cfg["aparar"]:
        from PIL import Image
        im = Image.open(out)
        caixa = im.getbbox()
        if caixa:
            im = im.crop(caixa)
            pad = int(max(im.size) * .06)
            novo = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
            novo.paste(im, (pad, pad))
            novo.save(out)
    print("ok", cfg["arquivo"])


def svgs():
    d = ROOT / "01-logos" / "vetor"
    d.mkdir(parents=True, exist_ok=True)
    for n, c in [("violeta", VOLT), ("branco", OSSO), ("preto", PRETO)]:
        (d / f"rzd-{n}.svg").write_text(rzd(c).replace('class=""', 'width="1020" height="360"'), encoding="utf-8")
    (d / "degrau-violeta.svg").write_text(degrau(VOLT).replace('class="" style=""', 'width="500" height="320"'), encoding="utf-8")


if __name__ == "__main__":
    alvo = sys.argv[1:] or list(PECAS)
    svgs()
    for n in alvo:
        render(n, PECAS[n])
