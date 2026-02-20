import express from "express";
import {
  registerUsuario,
  loginUsuario,
  listarUsuarios,
  listarUsuariosOnline
} from "../controllers/usuarioController.js";

const router = express.Router();

router.post("/register", registerUsuario);
router.post("/login", loginUsuario);
router.get("/", listarUsuarios);
router.get("/usuarios-online", listarUsuariosOnline);


export default router;
