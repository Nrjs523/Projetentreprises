
import secrets
from django.core.mail import send_mail
from django.conf import settings

from .redis_client import redis_client


OTP_EXPIRY = 300
MAX_ATTEMPTS = 5
RESEND_WAIT = 60
VERIFIED_EXPIRY = 600


def _keys(email, purpose):
    email = email.strip().lower()

    prefix = f"rendezvous:{purpose}:{email}"

    return {
        "otp": f"{prefix}:otp",
        "attempts": f"{prefix}:attempts",
        "resend": f"{prefix}:resend",
        "verified": f"{prefix}:verified",
    }


def send_email_otp(email, purpose):
    if purpose not in ("register", "login"):
        return False, "Type de vérification invalide."

    keys = _keys(email, purpose)

    if redis_client.exists(keys["resend"]):
        return False, "Veuillez attendre avant de demander un nouveau code."

    otp = f"{secrets.randbelow(1000000):06d}"

    send_mail(
        subject="Code de vérification - RendezVousPro",
        message=(
            f"Bonjour,\n\n"
            f"Votre code de vérification est : {otp}\n\n"
            f"Ce code expire dans 5 minutes.\n"
            f"Ne le partagez avec personne."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )

    redis_client.set(keys["otp"], otp, ex=OTP_EXPIRY)
    redis_client.delete(keys["attempts"], keys["verified"])
    redis_client.set(keys["resend"], "1", ex=RESEND_WAIT)

    return True, "Code envoyé avec succès."


def verify_email_otp(email, submitted_otp, purpose):
    if purpose not in ("register", "login"):
        return False, "Type de vérification invalide."

    keys = _keys(email, purpose)

    saved_otp = redis_client.get(keys["otp"])

    if saved_otp is None:
        return False, "Code expiré ou inexistant."

    attempts = int(redis_client.get(keys["attempts"]) or 0)

    if attempts >= MAX_ATTEMPTS:
        redis_client.delete(keys["otp"], keys["attempts"])
        return False, "Nombre maximum de tentatives atteint."

    submitted_otp = str(submitted_otp).strip()

    if not secrets.compare_digest(saved_otp, submitted_otp):
        attempts = redis_client.incr(keys["attempts"])

        if attempts == 1:
            redis_client.expire(keys["attempts"], OTP_EXPIRY)

        if attempts >= MAX_ATTEMPTS:
            redis_client.delete(keys["otp"], keys["attempts"])
            return False, "Nombre maximum de tentatives atteint."

        remaining = MAX_ATTEMPTS - attempts
        return False, f"Code incorrect. Tentatives restantes : {remaining}."

    redis_client.delete(keys["otp"], keys["attempts"])
    redis_client.set(keys["verified"], "1", ex=VERIFIED_EXPIRY)

    return True, "Email vérifié avec succès."


def consume_verified_email(email, purpose):
    if purpose not in ("register", "login"):
        return False

    keys = _keys(email, purpose)

    # Lire et supprimer le marqueur en une seule opération Redis
    return redis_client.getdel(keys["verified"]) == "1"
