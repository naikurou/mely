# Génère les icônes de l'appli à partir de tools/icone.html.
# Utilise Microsoft Edge (sans fenêtre) pour la capture et Pillow pour redimensionner.
# Lancer depuis le dossier mely :  python tools/generer_icones.py
import pathlib, subprocess, tempfile
from PIL import Image

RACINE = pathlib.Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
modele = (RACINE / "tools" / "icone.html").as_uri()

def capture(url, sortie):
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--window-size=512,512", "--screenshot=" + str(sortie), url],
                   check=True, capture_output=True)
    return Image.open(sortie).convert("RGB").crop((0, 0, 512, 512))

with tempfile.TemporaryDirectory() as tmp:
    normal = capture(modele, pathlib.Path(tmp) / "n.png")
    masque = capture(modele + "?m=1", pathlib.Path(tmp) / "m.png")

icones = RACINE / "icons"
icones.mkdir(exist_ok=True)
normal.save(icones / "icon-512.png")
masque.save(icones / "icon-maskable-512.png")
for taille in (192, 180):
    normal.resize((taille, taille), Image.LANCZOS).save(icones / f"icon-{taille}.png")
print("Icônes générées dans", icones)
