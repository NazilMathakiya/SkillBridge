import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";

import SkillBridgeNav from "../components/SkillBridgeNav";
import {
  apiRequest,
  ChatItem,
  ChatsResponse,
  ChatParticipant,
} from "@/lib/api";

const COLORS = {
  background: "#F7F8F5",
  white: "#FFFFFF",
  navy: "#172B4D",
  navyLight: "#243B5E",
  sage: "#56745F",
  sageLight: "#E9F0EA",
  text: "#263447",
  muted: "#5F6B78",
  border: "#E1E7E1",
};

const getId = (value?: ChatParticipant | string) => {
  if (!value) return "";
  return typeof value === "string" ? value : value._id;
};

const getName = (value?: ChatParticipant | string) => {
  if (!value) return "SkillBridge user";
  return typeof value === "string" ? "SkillBridge user" : value.name;
};

export default function ChatsScreen() {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadChats = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const token = await SecureStore.getItemAsync("skillbridge_token");

      if (!token) {
        router.replace("/" as any);
        return;
      }

      const [chatResponse, profileResponse] = await Promise.all([
        apiRequest<ChatsResponse>("/chats", { token }),
        apiRequest<{ user: { _id: string } }>("/profile/me", { token }),
      ]);

      setChats(chatResponse.chats ?? []);
      setCurrentUserId(profileResponse.user._id);
    } catch (error) {
      Alert.alert(
        "Could not load chats",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [loadChats]),
  );

  const openChat = (chat: ChatItem) => {
    router.push({
      pathname: "/chat/[chatId]",
      params: { chatId: chat._id },
    } as any);
  };

  const getOtherParticipant = (chat: ChatItem) => {
    const exchange = chat.exchangeRequest;

    if (typeof exchange === "string") {
      return "SkillBridge user";
    }

    const senderId = getId(exchange.sender);
    const other =
      senderId === currentUserId
        ? exchange.receiver
        : exchange.sender;

    return getName(other);
  };

  const getExchangeDetails = (chat: ChatItem) => {
    const exchange = chat.exchangeRequest;

    if (typeof exchange === "string") {
      return "Accepted skill exchange";
    }

    return `${exchange.offeredSkill} ↔ ${exchange.wantedSkill}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR CONNECTIONS</Text>
        <View style={styles.titleRow}>
          <View style={styles.headingCopy}>
            <Text style={styles.title}>Chats</Text>
            <Text style={styles.subtitle}>
              Message your accepted exchange partners.
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>{chats.length}</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.sage} />
          <Text style={styles.loadingText}>Loading your chats...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadChats(true)}
              tintColor={COLORS.sage}
            />
          }
        >
          {chats.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Text style={styles.emptyIcon}>↔</Text>
              </View>
              <Text style={styles.emptyTitle}>No chats yet</Text>
              <Text style={styles.emptyText}>
                Once an exchange request is accepted, your conversation with
                that person will appear here.
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.exploreButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/explore" as any)}
              >
                <Text style={styles.exploreButtonText}>Explore skills</Text>
                <Text style={styles.exploreButtonArrow}>→</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.chatList}>
              {chats.map((chat) => {
                const participantName = getOtherParticipant(chat);

                return (
                  <Pressable
                    key={chat._id}
                    style={({ pressed }) => [
                      styles.chatCard,
                      pressed && styles.pressedCard,
                    ]}
                    onPress={() => openChat(chat)}
                    accessibilityRole="button"
                    accessibilityLabel={`Open chat with ${participantName}`}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {participantName.charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.chatInfo}>
                      <Text style={styles.personName} numberOfLines={1}>
                        {participantName}
                      </Text>

                      <Text style={styles.exchangeText} numberOfLines={1}>
                        {getExchangeDetails(chat)}
                      </Text>

                      <Text style={styles.lastMessage} numberOfLines={2}>
                        {chat.lastMessage || "Start your conversation"}
                      </Text>
                    </View>

                    <View style={styles.arrowWrap}>
                      <Text style={styles.arrow}>›</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      <SkillBridgeNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 15,
  },
  eyebrow: {
    color: COLORS.sage,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  headingCopy: {
    flex: 1,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: COLORS.navy,
  },
  subtitle: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.muted,
  },
  countBadge: {
    minWidth: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  countText: {
    color: COLORS.sage,
    fontSize: 15,
    fontWeight: "800",
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 28,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.muted,
    fontSize: 13,
  },
  chatList: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 26,
    alignItems: "center",
    marginTop: 10,
  },
  emptyIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyIcon: {
    color: COLORS.sage,
    fontSize: 30,
    fontWeight: "700",
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.navy,
  },
  emptyText: {
    marginTop: 9,
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  exploreButton: {
    marginTop: 20,
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 13,
    backgroundColor: COLORS.navy,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  exploreButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  exploreButtonArrow: {
    color: COLORS.white,
    fontSize: 19,
    marginTop: -2,
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 112,
  },
  pressedCard: {
    opacity: 0.82,
    transform: [{ scale: 0.995 }],
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.sageLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.sage,
    fontSize: 21,
    fontWeight: "800",
  },
  chatInfo: {
    flex: 1,
    minWidth: 0,
    marginLeft: 14,
  },
  personName: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.navy,
  },
  exchangeText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
    color: COLORS.sage,
  },
  lastMessage: {
    marginTop: 5,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
  },
  arrowWrap: {
    width: 28,
    alignItems: "flex-end",
    justifyContent: "center",
    marginLeft: 6,
  },
  arrow: {
    fontSize: 29,
    lineHeight: 32,
    color: "#7C8794",
  },
  pressed: {
    opacity: 0.78,
  },
});
