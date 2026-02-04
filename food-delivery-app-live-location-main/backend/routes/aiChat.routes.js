import express from "express";
import { getAiDeliveryResponse, getAiGreeting } from "../controllers/aiChat.controllers.js";

const aiChatRouter = express.Router();

// AI Chat routes
aiChatRouter.post('/delivery-response', getAiDeliveryResponse);
aiChatRouter.get('/greeting', getAiGreeting);

export default aiChatRouter;