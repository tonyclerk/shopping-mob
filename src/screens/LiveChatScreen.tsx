import { useNavigation } from "@react-navigation/native";
import React, { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  isUser: boolean;
  message: string;
  time: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getCurrentTime = (): string => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${ampm}`;
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: "1",
    isUser: false,
    message: "Hello! Welcome to LuxeWear Support. How can I assist you today?",
    time: "10:00 AM",
  },
  {
    id: "2",
    isUser: true,
    message: "hello",
    time: "06:38 PM",
  },
  {
    id: "3",
    isUser: false,
    message: "Thank you for your message. An agent will be with you shortly.",
    time: "06:38 PM",
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function LiveChatScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (inputText.trim().length === 0) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      isUser: true,
      message: inputText.trim(),
      time: getCurrentTime(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setInputText("");
    // Scroll to bottom after send
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#121212" : "#F8FAFC" },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#121212" : "#F8FAFC"}
      />

      {/* ── Header ── */}
      <View style={[styles.header, { padding: sw(16) }]}>
        {/* Back button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backButton,
            {
              width: sw(35.98),
              height: sw(35.98),
              borderRadius: sw(35.98) / 2,
              backgroundColor: isDark ? "#2A2A2A" : "transparent",
            },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            style={{ fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" }}
          >
            ←
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        {/* Title + online status */}
        <View>
          <Text
            style={[
              styles.headerTitle,
              { fontSize: sw(20), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            Live Support
          </Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.onlineDot,
                {
                  width: sw(7.99),
                  height: sw(7.99),
                  borderRadius: sw(7.99) / 2,
                },
              ]}
            />
            <View style={{ width: sw(8) }} />
            <Text style={[styles.statusText, { fontSize: sw(12) }]}>
              Agent Online
            </Text>
          </View>
        </View>
      </View>

      {/* ── Chat container ── */}
      <KeyboardAvoidingView
        style={{ flex: 1, marginHorizontal: sw(16) }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <View
          style={[
            styles.chatContainer,
            {
              borderRadius: sw(16),
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
              marginBottom: sw(16),
              ...(isDark
                ? {}
                : {
                    shadowColor: "#000",
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 2,
                  }),
            },
          ]}
        >
          {/* Messages list */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: sw(17.09) }}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              /* ── "Today" date badge ── */
              <View style={styles.dateBadgeWrapper}>
                <View
                  style={[
                    styles.dateBadge,
                    {
                      paddingHorizontal: sw(12),
                      paddingVertical: sh(4),
                      borderRadius: 1000,
                      backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dateBadgeText,
                      {
                        fontSize: sw(12),
                        color: isDark ? "#D1D5DB" : "#99A1AF",
                      },
                    ]}
                  >
                    Today
                  </Text>
                </View>
                <View style={{ height: sh(16) }} />
              </View>
            }
            renderItem={({ item: msg }) => (
              <MessageBubble msg={msg} sw={sw} sh={sh} isDark={isDark} />
            )}
          />

          {/* ── Input area ── */}
          <View
            style={[
              styles.inputArea,
              {
                padding: sw(17.09),
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderTopColor: isDark ? "#404040" : "#F3F4F6",
              },
            ]}
          >
            {/* Attachment button */}
            <TouchableOpacity
              style={[
                styles.attachButton,
                {
                  width: sw(35.98),
                  height: sw(35.98),
                  borderRadius: sw(8),
                },
              ]}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  fontSize: sw(18),
                  color: isDark ? "#D1D5DB" : "#99A1AF",
                }}
              >
                📎
              </Text>
            </TouchableOpacity>

            <View style={{ width: sw(7.99) }} />

            {/* Text input */}
            <View
              style={[
                styles.inputBox,
                {
                  height: sh(35.98),
                  paddingHorizontal: sw(12),
                  borderRadius: sw(8),
                  backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                  ...(isDark
                    ? {}
                    : {
                        shadowColor: "#000",
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        shadowOffset: { width: 0, height: 1 },
                        elevation: 1,
                      }),
                },
              ]}
            >
              <TextInput
                style={[
                  styles.textInput,
                  {
                    fontSize: sw(16),
                    color: isDark ? "#FFFFFF" : "#111827",
                  },
                ]}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Type a message..."
                placeholderTextColor={isDark ? "#6A7282" : "#717182"}
                onSubmitEditing={handleSend}
                returnKeyType="send"
                blurOnSubmit={false}
              />
            </View>

            <View style={{ width: sw(7.99) }} />

            {/* Send button */}
            <TouchableOpacity
              onPress={handleSend}
              style={[
                styles.sendButton,
                {
                  width: sw(39.99),
                  height: sw(39.99),
                  borderRadius: sw(39.99) / 2,
                  opacity: inputText.trim().length === 0 ? 0.5 : 1,
                },
              ]}
              activeOpacity={0.8}
              disabled={inputText.trim().length === 0}
            >
              <Text style={{ fontSize: sw(15), color: "#FFFFFF" }}>➤</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── MessageBubble ────────────────────────────────────────────────────────────

interface MessageBubbleProps {
  msg: Message;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function MessageBubble({ msg, sw, sh, isDark }: MessageBubbleProps) {
  const { isUser, message, time } = msg;

  return (
    <View
      style={[
        styles.messageRow,
        {
          justifyContent: isUser ? "flex-end" : "flex-start",
          marginBottom: sh(16),
        },
      ]}
    >
      {/* Agent avatar (left side only) */}
      {!isUser && (
        <>
          <View
            style={[
              styles.avatar,
              {
                width: sw(31.99),
                height: sw(31.99),
                borderRadius: sw(31.99) / 2,
                backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                borderColor: isDark ? "#404040" : "#F3F4F6",
              },
            ]}
          >
            <Text
              style={{
                fontSize: sw(14),
                color: isDark ? "#D1D5DB" : "#99A1AF",
              }}
            >
              👤
            </Text>
          </View>
          <View style={{ width: sw(12) }} />
        </>
      )}

      {/* Bubble */}
      <View
        style={[
          styles.bubble,
          {
            padding: sw(13.09),
            backgroundColor: isUser
              ? isDark
                ? "#FFFFFF"
                : "#111827"
              : isDark
                ? "#2A2A2A"
                : "#FFFFFF",
            borderTopLeftRadius: isUser ? sw(16) : 0,
            borderTopRightRadius: sw(16),
            borderBottomLeftRadius: sw(16),
            borderBottomRightRadius: sw(16),
            borderWidth: isUser ? 0 : 1.1,
            borderColor: isDark ? "#404040" : "#F3F4F6",
            ...(isDark
              ? {}
              : {
                  shadowColor: "#000",
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                  shadowOffset: { width: 0, height: 1 },
                  elevation: 1,
                }),
          },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            {
              fontSize: sw(14),
              color: isUser
                ? isDark
                  ? "#111827"
                  : "#FFFFFF"
                : isDark
                  ? "#FFFFFF"
                  : "#1E2939",
            },
          ]}
        >
          {message}
        </Text>

        <View style={{ height: sh(3.99) }} />

        <Text
          style={[
            styles.timeText,
            {
              fontSize: sw(10),
              color: isUser
                ? isDark
                  ? "#6A7282"
                  : "rgba(255,255,255,0.7)"
                : isDark
                  ? "#D1D5DB"
                  : "#99A1AF",
            },
          ]}
        >
          {time}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 28,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  onlineDot: {
    backgroundColor: "#00C950",
  },
  statusText: {
    fontFamily: "Inter",
    fontWeight: "400",
    color: "#00A63E",
    lineHeight: 16,
  },
  // Chat container
  chatContainer: {
    flex: 1,
    borderWidth: 1.1,
    overflow: "hidden",
  },
  // Date badge
  dateBadgeWrapper: {
    alignItems: "center",
  },
  dateBadge: {},
  dateBadgeText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
  },
  // Message row
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatar: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "75%",
    alignItems: "flex-end",
  },
  messageText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
    alignSelf: "flex-start",
  },
  timeText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 15,
    alignSelf: "flex-end",
  },
  // Input area
  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1.1,
  },
  attachButton: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  inputBox: {
    flex: 1,
    justifyContent: "center",
    overflow: "hidden",
  },
  textInput: {
    fontFamily: "Inter",
    fontWeight: "400",
    padding: 0,
  },
  sendButton: {
    backgroundColor: "rgba(212,175,55,0.5)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
