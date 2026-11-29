
import { Request, Response } from "express";
import mongoose from "mongoose";

import AIConversation from "../models/AIConversation.js";
import AIMessage from "../models/AIMessage.js";
import { generateAIReply } from "../services/aiService.js";

export const getMyAIConversations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const conversations = await AIConversation.find({
      user: req.userId,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    console.error("Get AI conversations error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load AI conversations.",
    });
  }
};

export const createAIConversation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const conversation = await AIConversation.create({
      user: req.userId,
      title: "New AI Chat",
    });

    res.status(201).json({
      success: true,
      message: "AI conversation created.",
      conversation,
    });
  } catch (error) {
    console.error("Create AI conversation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create AI conversation.",
    });
  }
};

export const getAIConversationMessages = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
      return;
    }

    const conversation = await AIConversation.findOne({
      _id: conversationId,
      user: req.userId,
    });

    if (!conversation) {
      res.status(404).json({
        success: false,
        message: "AI conversation not found.",
      });
      return;
    }

    const messages = await AIMessage.find({
      conversation: conversation._id,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      conversation,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get AI messages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load AI messages.",
    });
  }
};

export const sendAIMessage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(conversationId)) {
      res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
      return;
    }

    if (typeof content !== "string" || !content.trim()) {
      res.status(400).json({
        success: false,
        message: "Message cannot be empty.",
      });
      return;
    }

    const userContent = content.trim();

    if (userContent.length > 4000) {
      res.status(400).json({
        success: false,
        message: "Message cannot exceed 4000 characters.",
      });
      return;
    }

    const conversation = await AIConversation.findOne({
      _id: conversationId,
      user: req.userId,
    });

    if (!conversation) {
      res.status(404).json({
        success: false,
        message: "AI conversation not found.",
      });
      return;
    }

    const previousMessages = await AIMessage.find({
      conversation: conversation._id,
    })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    previousMessages.reverse();

    const history = previousMessages.map((message) => ({
      role: message.role,
      content: message.content.slice(0, 4000),
    })) as Array<{
      role: "user" | "assistant";
      content: string;
    }>;

    const aiReply = await generateAIReply([
      ...history,
      {
        role: "user",
        content: userContent,
      },
    ]);

    const [userMessage, assistantMessage] =
      await AIMessage.create([
        {
          conversation: conversation._id,
          role: "user",
          content: userContent,
        },
        {
          conversation: conversation._id,
          role: "assistant",
          content: aiReply.text,
          modelName: aiReply.model,
        },
      ]);

    if (conversation.title === "New AI Chat") {
      conversation.title =
        userContent.length > 72
          ? `${userContent.slice(0, 69)}...`
          : userContent;
    }

    conversation.lastMessage = aiReply.text.slice(0, 500);
    conversation.lastMessageAt = new Date();

    await conversation.save();

    res.status(200).json({
      success: true,
      userMessage,
      assistantMessage,
      conversation,
    });
  } catch (error) {
    console.error("Send AI message error:", error);

    res.status(502).json({
      success: false,
      message:
        "The AI assistant could not respond. Please try again.",
    });
  }
};
