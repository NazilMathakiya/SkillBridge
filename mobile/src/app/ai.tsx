
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

import SkillBridgeNav from "../components/SkillBridgeNav";
import { API_BASE_URL } from "../lib/api";

const COLORS = {
  navy: "#172B4D",
  navyLight: "#243B5E",
  background: "#F7F8F5",
  white: "#FFFFFF",
  sage: "#789783",
  sageDark: "#486552",
  sageLight: "#E9F0EA",
  text: "#1E293B",
  muted: "#596575",
  border: "#DCE3DD",
  danger: "#B42318",
};

const TOKEN_KEY = "skillbridge_token";

type AIConversation = {
  _id: string;
  title: string;
  lastMessage: string;
  lastMessageAt?: string;
  updatedAt?: string;
};

type AIMessage = {
  _id: string;
  conversation: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  modelName?: string;
};

type ConversationsResponse = {
  success: boolean;
  count: number;
  conversations: AIConversation[];
};

type CreateConversationResponse = {
  success: boolean;
  conversation: AIConversation;
};

type MessagesResponse = {
  success: boolean;
  conversation: AIConversation;
  count: number;
  messages: AIMessage[];
};

type SendMessageResponse = {
  success: boolean;
  userMessage: AIMessage;
  assistantMessage: AIMessage;
  conversation: AIConversation;
};

async function aiRequest<T>(
  path: string,
  token: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/ai${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ?? "Unable to complete the AI request.",
    );
  }

  return data as T;
}

export default function AIScreen() {
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<AIConversation | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState("");
  const messagesScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadConversations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await aiRequest<ConversationsResponse>(
        "",
        token,
      );

      setConversations(response.conversations ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load AI conversations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load the user's saved AI conversations on screen mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadConversations();
  }, [loadConversations]);

  async function startNewConversation() {
    setError("");

    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await aiRequest<CreateConversationResponse>(
        "",
        token,
        "POST",
      );

      setConversations((current) => [
        response.conversation,
        ...current,
      ]);

      setActiveConversation(response.conversation);
      setMessages([]);
      setInput("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create a new AI chat.",
      );
    }
  }

  async function openConversation(conversation: AIConversation) {
    setActiveConversation(conversation);
    setMessages([]);
    setLoadingMessages(true);
    setError("");

    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await aiRequest<MessagesResponse>(
        `/${conversation._id}/messages`,
        token,
      );

      setMessages(response.messages ?? []);
      setActiveConversation(response.conversation);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load this conversation.",
      );
    } finally {
      setLoadingMessages(false);
    }
  }

  async function handleSend() {
    const content = input.trim();

    if (!content || !activeConversation || sending) {
      return;
    }

    setInput("");
    setSending(true);
    setError("");

    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await aiRequest<SendMessageResponse>(
        `/${activeConversation._id}/messages`,
        token,
        "POST",
        { content },
      );

      setMessages((current) => [
        ...current,
        response.userMessage,
        response.assistantMessage,
      ]);

      setActiveConversation(response.conversation);

      setConversations((current) =>
        current.map((conversation) =>
          conversation._id === response.conversation._id
            ? response.conversation
            : conversation,
        ).sort((a, b) =>
          new Date(b.lastMessageAt ?? b.updatedAt ?? 0).getTime() -
          new Date(a.lastMessageAt ?? a.updatedAt ?? 0).getTime(),
        ),
      );
    } catch (err) {
      setInput(content);
      setError(
        err instanceof Error
          ? err.message
          : "AI could not respond. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  function formatDate(value?: string) {
    if (!value) {
      return "";
    }

    return new Date(value).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
    });
  }

  function renderConversationList() {
    return (
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandMark}>
            <Text style={styles.brandLetters}>SB</Text>
          </View>

          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>YOUR LEARNING COMPANION</Text>
            <Text style={styles.pageTitle}>AI Assistant</Text>
          </View>
        </View>

        <Text style={styles.pageSubtitle}>
          Ask questions, explore ideas, learn new skills and solve problems.
        </Text>

        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Text style={styles.heroIconText}>✦</Text>
          </View>

          <Text style={styles.heroTitle}>
            What would you like to learn today?
          </Text>

          <Text style={styles.heroSubtitle}>
            Your personal AI companion is ready to help you think,
            learn and build.
          </Text>

          <Pressable
            onPress={startNewConversation}
            style={({ pressed }) => [
              styles.newChatButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.newChatButtonText}>
              +  Start a new conversation
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={loadConversations}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.historyHeader}>
          <View>
            <Text style={styles.historyTitle}>Your conversations</Text>
            <Text style={styles.historySubtitle}>
              Continue where you left off
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {conversations.length}
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={COLORS.sage} />
            <Text style={styles.mutedText}>
              Loading your conversations...
            </Text>
          </View>
        ) : conversations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>✦</Text>
            <Text style={styles.emptyTitle}>
              No conversations yet
            </Text>
            <Text style={styles.emptyText}>
              Start your first AI conversation and your chat history
              will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.conversationList}>
            {conversations.map((conversation) => (
              <Pressable
                key={conversation._id}
                onPress={() => openConversation(conversation)}
                style={({ pressed }) => [
                  styles.conversationCard,
                  pressed && styles.buttonPressed,
                ]}
              >
                <View style={styles.conversationIcon}>
                  <Text style={styles.conversationIconText}>✦</Text>
                </View>

                <View style={styles.conversationDetails}>
                  <Text
                    style={styles.conversationTitle}
                    numberOfLines={1}
                  >
                    {conversation.title}
                  </Text>

                  <Text
                    style={styles.conversationPreview}
                    numberOfLines={2}
                  >
                    {conversation.lastMessage || "Start chatting..."}
                  </Text>
                </View>

                <Text style={styles.conversationDate}>
                  {formatDate(
                    conversation.lastMessageAt ??
                      conversation.updatedAt,
                  )}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.localNotice}>
          <Text style={styles.localNoticeTitle}>
            Local AI · Qwen 3.5 4B
          </Text>
          <Text style={styles.localNoticeText}>
            AI runs on your connected PC. Keep Ollama and the
            SkillBridge backend running while using this assistant.
          </Text>
        </View>
      </ScrollView>
    );
  }

  function renderChat() {
    return (
      <KeyboardAvoidingView
        style={styles.chatScreen}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <View style={styles.chatHeader}>
          <Pressable
            onPress={() => {
              setActiveConversation(null);
              setMessages([]);
              setError("");
              void loadConversations();
            }}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.chatHeaderIcon}>
            <Text style={styles.chatHeaderIconText}>✦</Text>
          </View>

          <View style={styles.chatHeaderDetails}>
            <Text style={styles.chatTitle} numberOfLines={1}>
              {activeConversation?.title ?? "AI Assistant"}
            </Text>
            <Text style={styles.chatSubtitle}>
              SkillBridge AI · Qwen 3.5
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.inlineError}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <ScrollView
          ref={messagesScrollRef}
          style={styles.messagesScroll}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            messagesScrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          {loadingMessages ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color={COLORS.sage} />
              <Text style={styles.mutedText}>Loading messages...</Text>
            </View>
          ) : messages.length === 0 ? (
            <View style={styles.welcomeMessage}>
              <View style={styles.welcomeIcon}>
                <Text style={styles.welcomeIconText}>✦</Text>
              </View>
              <Text style={styles.welcomeTitle}>
                Hello! I&apos;m SkillBridge AI.
              </Text>
              <Text style={styles.welcomeText}>
                Ask me about programming, studies, career guidance,
                or anything you want to understand.
              </Text>
            </View>
          ) : (
            messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <View
                  key={message._id}
                  style={[
                    styles.messageRow,
                    isUser && styles.userMessageRow,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isUser
                        ? styles.userBubble
                        : styles.assistantBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        isUser
                          ? styles.userMessageText
                          : styles.assistantMessageText,
                      ]}
                    >
                      {message.content}
                    </Text>

                    <Text
                      style={[
                        styles.messageTime,
                        isUser && styles.userMessageTime,
                      ]}
                    >
                      {formatDate(message.createdAt)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}

          {sending ? (
            <View style={styles.typingRow}>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={COLORS.sage} />
                <Text style={styles.typingText}>
                  SkillBridge AI is thinking...
                </Text>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            style={styles.composerInput}
            value={input}
            onChangeText={setInput}
            placeholder="Ask SkillBridge AI..."
            placeholderTextColor={COLORS.muted}
            multiline
            blurOnSubmit={false}
            maxLength={4000}
            editable={!sending}
          />

          <Pressable
            onPress={handleSend}
            disabled={!input.trim() || sending}
            style={[
              styles.sendButton,
              (!input.trim() || sending) && styles.sendButtonDisabled,
            ]}
          >
            <Text style={styles.sendButtonText}>↑</Text>
          </Pressable>
        </View>

        <Text style={styles.disclaimer}>
          AI can make mistakes. Verify important information.
        </Text>
      </KeyboardAvoidingView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      {activeConversation
        ? renderChat()
        : renderConversationList()}

      {!activeConversation && <SkillBridgeNav />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 26,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  brandMark: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  brandLetters: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    color: COLORS.sageDark,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginBottom: 3,
  },
  pageTitle: {
    color: COLORS.navy,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  pageSubtitle: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 16,
    marginBottom: 22,
  },
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 24,
    padding: 22,
    marginBottom: 28,
  },
  heroIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.navyLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroIconText: {
    color: "#C1D8C7",
    fontSize: 25,
    fontWeight: "800",
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "900",
    lineHeight: 31,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    color: "#E3EAF1",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },
  newChatButton: {
    minHeight: 54,
    backgroundColor: COLORS.sage,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 19,
  },
  newChatButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  historyTitle: {
    color: COLORS.navy,
    fontSize: 19,
    fontWeight: "900",
  },
  historySubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
  },
  countBadge: {
    minWidth: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  countText: {
    color: COLORS.sageDark,
    fontSize: 12,
    fontWeight: "900",
  },
  conversationList: {
    gap: 10,
  },
  conversationCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  conversationIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
  },
  conversationIconText: {
    color: COLORS.sage,
    fontSize: 21,
  },
  conversationDetails: {
    flex: 1,
  },
  conversationTitle: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: "800",
  },
  conversationPreview: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  conversationDate: {
    color: COLORS.sageDark,
    fontSize: 11,
    alignSelf: "flex-start",
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    alignItems: "center",
    padding: 25,
  },
  emptyIcon: {
    fontSize: 30,
    color: COLORS.sage,
    marginBottom: 10,
  },
  emptyTitle: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: "800",
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 7,
  },
  loadingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 22,
    alignItems: "center",
    gap: 10,
  },
  mutedText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  localNotice: {
    backgroundColor: COLORS.sageLight,
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
  },
  localNoticeTitle: {
    color: COLORS.sageDark,
    fontSize: 14,
    fontWeight: "900",
  },
  localNoticeText: {
    color: COLORS.navy,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
  },
  errorBox: {
    backgroundColor: "#FCEDEC",
    borderRadius: 12,
    padding: 13,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  retryText: {
    color: COLORS.navy,
    fontWeight: "800",
    fontSize: 12,
    marginTop: 8,
  },
  buttonPressed: {
    opacity: 0.75,
  },

  // Chat screen
  chatScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backText: {
    color: COLORS.navy,
    fontSize: 28,
    lineHeight: 30,
    marginTop: -3,
  },
  chatHeaderIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  chatHeaderIconText: {
    color: "#C1D8C7",
    fontSize: 21,
  },
  chatHeaderDetails: {
    flex: 1,
  },
  chatTitle: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: "900",
  },
  chatSubtitle: {
    color: COLORS.sageDark,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 3,
  },
  inlineError: {
    backgroundColor: "#FCEDEC",
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    flexGrow: 1,
    paddingTop: 16,
    paddingBottom: 18,
    gap: 13,
  },
  welcomeMessage: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 23,
    marginTop: 25,
  },
  welcomeIcon: {
    width: 51,
    height: 51,
    borderRadius: 17,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  welcomeIconText: {
    color: COLORS.sage,
    fontSize: 27,
  },
  welcomeTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: "900",
    textAlign: "center",
  },
  welcomeText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 8,
  },
  messageRow: {
    alignItems: "flex-start",
  },
  userMessageRow: {
    alignItems: "flex-end",
  },
  messageBubble: {
    maxWidth: "88%",
    borderRadius: 17,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  assistantBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: COLORS.navy,
    borderTopRightRadius: 5,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  assistantMessageText: {
    color: COLORS.text,
  },
  userMessageText: {
    color: COLORS.white,
  },
  messageTime: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
    textAlign: "right",
  },
  userMessageTime: {
    color: "#CCD6E2",
  },
  typingRow: {
    alignItems: "flex-start",
  },
  typingBubble: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 12,
  },
  typingText: {
    color: COLORS.text,
    fontSize: 13,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 9,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 9,
    marginTop: 8,
  },
  composerInput: {
    flex: 1,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: 9,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: "center",
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendButtonText: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
    marginTop: -3,
  },
  disclaimer: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    paddingVertical: 7,
  },
});
