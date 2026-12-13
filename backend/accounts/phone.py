import re

# Numéro tunisien local : 8 chiffres, premier chiffre 2, 3, 4, 5, 7 ou 9
_LOCAL_RE = re.compile(r"^[2-579]\d{7}$")

PHONE_ERROR = (
    "Numéro de téléphone invalide. Exemple : 20 123 456 "
    "ou +216 20 123 456."
)


def normalize_tn_phone(value):
    raw = re.sub(r"[\s.\-()]", "", str(value or ""))

    if raw.startswith("+216"):
        raw = raw[4:]
    elif raw.startswith("00216"):
        raw = raw[5:]
    elif raw.startswith("216") and len(raw) == 11:
        raw = raw[3:]

    if not _LOCAL_RE.match(raw):
        raise ValueError(PHONE_ERROR)

    return f"+216{raw}"