import express from "express";
import { saveMessage, getMessages, getAiSuggestions } from "../controllers/chat.controllers.js";

const router = express.Router();

router.post("/save", saveMessage);
router.post("/messages", getMessages);
router.post("/ai-suggestions", getAiSuggestions);

export default router;
