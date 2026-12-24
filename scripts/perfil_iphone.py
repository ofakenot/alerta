"""Genera sos/rescate-paraguay.mobileconfig: agrega el ícono de la app a la pantalla de inicio del iPhone.

El perfil sólo contiene un "web clip". Los identificadores son fijos: si se instala de nuevo, reemplaza al anterior.
Uso: python3 scripts/perfil_iphone.py  (necesita Pillow)
"""
import io
import plistlib
from pathlib import Path

from PIL import Image

SOS = Path(__file__).resolve().parent.parent / 'sos'
URL = 'https://opro.ac/rescate/#ayuda'
TEXTO = ('Agrega el ícono de Rescate Paraguay a la pantalla de inicio. No cambia ningún ajuste del teléfono '
         'ni da acceso a tus datos. Podés borrarlo cuando quieras.')


def icono():
    salida = io.BytesIO()
    Image.open(SOS / 'icons/icon-512.png').convert('RGB').resize((180, 180), Image.LANCZOS).save(salida, 'PNG')
    return salida.getvalue()


perfil = {
    'PayloadType': 'Configuration',
    'PayloadVersion': 1,
    'PayloadIdentifier': 'ac.opro.rescate',
    'PayloadUUID': '6B0E3C52-7C1D-4E0A-9A54-2F6D1B7E9C01',
    'PayloadDisplayName': 'Rescate Paraguay',
    'PayloadOrganization': 'OPRO',
    'PayloadDescription': TEXTO,
    'PayloadRemovalDisallowed': False,
    'PayloadContent': [{
        'PayloadType': 'com.apple.webClip.managed',
        'PayloadVersion': 1,
        'PayloadIdentifier': 'ac.opro.rescate.icono',
        'PayloadUUID': '6B0E3C52-7C1D-4E0A-9A54-2F6D1B7E9C02',
        'PayloadDisplayName': 'Ícono de Rescate Paraguay',
        'Label': 'Rescate PY',
        'URL': URL,
        'Icon': icono(),
        'FullScreen': True,
        'IsRemovable': True,
        'Precomposed': True,
    }],
}

(SOS / 'rescate-paraguay.mobileconfig').write_bytes(plistlib.dumps(perfil))
