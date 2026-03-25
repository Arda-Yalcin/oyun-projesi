import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({ message: "Şimdilik profil sistemi localStorage tarafında çalışıyor." });
});

export default router;