import express from "express";
import {
  registerUsuario,
  loginUsuario,
  listarUsuarios
} from "../controllers/usuarioController.js";

const router = express.Router();

router.post("/register", registerUsuario);
router.post("/login", loginUsuario);
router.get("/", listarUsuarios);

export default router;
