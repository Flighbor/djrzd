"""Gera post, perfil e capa em várias cores e monta uma folha comparando."""
import os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SRC = Path(__file__).resolve().parent
BASE = SRC.parent / "_cores"
CORES = [("Volt (atual)", "#D4FF3A"), ("Vermelho", "#FF2D3D"), ("Laranja", "#FF6A1A"),
         ("Rosa", "#FF3DA8"), ("Violeta", "#9B6BFF"), ("Ciano", "#2EE6FF")]
PECAS = ["perfil-vinil", "post", "capa-set"]

if "--so-folha" not in sys.argv:
    for nome, cor in CORES:
        env = dict(os.environ, COR=cor, SAIDA=str(BASE / nome))
        subprocess.run([sys.executable, str(SRC / "build.py"), *PECAS], env=env, check=True)

# folha: uma linha por cor, 3 peças com a mesma altura
H = 520
GAP, M, ROTULO = 24, 48, 300
linhas = []
for nome, cor in CORES:
    d = BASE / nome
    ims = [Image.open(d / p).convert("RGB") for p in
           ["02-redes/perfil-vinil.png", "02-redes/post-apresentacao.png", "04-sets/capa-set-vol01.png"]]
    ims = [im.resize((round(im.width * H / im.height), H), Image.LANCZOS) for im in ims]
    linhas.append((nome, cor, ims))

W = M * 2 + ROTULO + sum(im.width for im in linhas[0][2]) + GAP * 2
folha = Image.new("RGB", (W, M * 2 + len(linhas) * H + (len(linhas) - 1) * GAP), "#0B0B0E")
dr = ImageDraw.Draw(folha)
try:
    f1 = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 46)
    f2 = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 30)
except OSError:
    f1 = f2 = ImageFont.load_default()
y = M
for i, (nome, cor, ims) in enumerate(linhas):
    dr.rectangle([M, y + 40, M + 70, y + 110], fill=cor)
    dr.text((M, y + 140), f"{i + 1}. {nome}", font=f1, fill="#F1F0EA")
    dr.text((M, y + 205), cor, font=f2, fill="#8B8B94")
    x = M + ROTULO
    for im in ims:
        folha.paste(im, (x, y))
        x += im.width + GAP
    y += H + GAP
saida = SRC.parent / "opcoes-de-cor.png"
folha.save(saida, optimize=True)
print("ok", saida, folha.size)
