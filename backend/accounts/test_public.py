from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase

from services.models import Service
from .models import Company, User


def make_company(email, name, status, description=""):
    user = User.objects.create_user(
        email=email, password="Passw0rd!x", role=User.Role.PROFESSIONAL
    )
    return Company.objects.create(
        owner=user, company_name=name, sector="Santé", city="Sfax",
        description=description, status=status,
        verification_document=SimpleUploadedFile("d.pdf", b"x"),
    )


class PublicCompaniesTests(APITestCase):
    def setUp(self):
        self.ok = make_company("a@t.com", "Cabinet A", Company.Status.APPROVED, "Médecine générale")
        self.pending = make_company("b@t.com", "Cabinet B", Company.Status.PENDING)
        self.rejected = make_company("c@t.com", "Cabinet C", Company.Status.REJECTED)
        Service.objects.create(company=self.ok, name="Consultation", price="60", duration=30)
        Service.objects.create(company=self.ok, name="Archivé", price="10", duration=10, is_active=False)

    def test_list_only_approved_with_public_fields(self):
        r = self.client.get("/api/companies/public/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual([c["company_name"] for c in r.data], ["Cabinet A"])
        card = r.data[0]
        self.assertEqual(card["description"], "Médecine générale")
        self.assertEqual(card["services_count"], 1)
        self.assertNotIn("owner_email", card)
        self.assertNotIn("verification_document", card)

    def test_detail_returns_active_services_only(self):
        r = self.client.get(f"/api/companies/{self.ok.id}/public/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual([s["name"] for s in r.data["services"]], ["Consultation"])

    def test_detail_404_if_not_approved(self):
        for c in (self.pending, self.rejected):
            self.assertEqual(self.client.get(f"/api/companies/{c.id}/public/").status_code, 404)

    def test_company_appears_after_approval(self):
        self.pending.status = Company.Status.APPROVED
        self.pending.save()
        names = [c["company_name"] for c in self.client.get("/api/companies/public/").data]
        self.assertIn("Cabinet B", names)