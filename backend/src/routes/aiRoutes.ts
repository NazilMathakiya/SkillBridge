
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getMyAIConversations,
  createAIConversation,
  getAIConversationMessages,
  sendAIMessage,
} from "../controllers/aiController.js";

const router = Router();

// All AI routes require authentication.
router.use(authMiddleware);

// Get all conversations belonging to the logged-in user.
router.get("/", getMyAIConversations);

// Create a new AI conversation.
router.post("/", createAIConversation);

// Get messages from a conversation.
router.get("/:conversationId/messages", getAIConversationMessages);

// Send a message and receive an AI response.
router.post("/:conversationId/messages", sendAIMessage);

export default router;
