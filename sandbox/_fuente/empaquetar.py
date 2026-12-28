# Crea ../../Uvula_montaje_para_compartir.zip con la version actual de montaje.html
import zipfile
from pathlib import Path
S = Path(__file__).resolve().parent.parent; F = S / '_fuente' / 'compartir'; Z = S.parent / 'Uvula_montaje_para_compartir.zip'; B = 'Uvula_montaje/'
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(F.iterdir()):
        i = zipfile.ZipInfo(B + f.name, (2026, 12, 28, 12, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.create_system = 3; i.external_attr = (0o100755 if f.suffix == '.command' else 0o100644) << 16; z.writestr(i, f.read_bytes())
    for r in ('montaje.html', 'servidor.py', 'lib/aframe.min.js', 'media/publico.glb', 'media/maqueta_4_1024x576.mp4'):
        z.write(S / r, B + 'sitio/' + r, zipfile.ZIP_STORED if r.endswith('.mp4') else zipfile.ZIP_DEFLATED)
print(Z, round(Z.stat().st_size / 1e6, 1), 'MB')
