import { Router } from "express";
import { dodjeliBadgeUseru, obrisiUserBadge, getUserBadges, getAllBadges } from "../controllers/badgeController";

const router = Router();

// POST /api/userbadges/assign - Dodijeli badge korisniku (zahtijeva admin)
router.post("/assign", dodjeliBadgeUseru);

// DELETE /api/userbadges/:id - Obriši badge od korisnika (zahtijeva admin)
router.delete("/:id", obrisiUserBadge);

// GET /api/userbadges/user/:userId - Dohvati sve badge-e korisnika
router.get("/user/:userId", getUserBadges);

// GET /api/userbadges - Dohvati sve dostupne badge-e
router.get("/", getAllBadges);

export default router;

