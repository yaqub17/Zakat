import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { MessageCircle, X, Send, Sparkles } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

const PRESET_QUESTIONS = [
  {
    id: 1,
    question: "What is Zakat and who must pay it?",
    emoji: "🤲",
  },
  {
    id: 2,
    question: "How do I calculate the Nisab threshold?",
    emoji: "📊",
  },
  {
    id: 3,
    question: "What assets are subject to Zakat?",
    emoji: "💰",
  },
  {
    id: 4,
    question: "What's the difference between Zakat and Sadaqah?",
    emoji: "❓",
  },
  {
    id: 5,
    question: "When is Zakat due each year?",
    emoji: "📅",
  },
  {
    id: 6,
    question: "Can I deduct debts from my Zakat calculation?",
    emoji: "💳",
  },
  {
    id: 7,
    question: "What is Zakat al-Fitr?",
    emoji: "🌙",
  },
  {
    id: 8,
    question: "Who are the eligible recipients of Zakat?",
    emoji: "🤝",
  },
  {
    id: 9,
    question: "Do I pay Zakat on gold jewelry I wear?",
    emoji: "💍",
  },
  {
    id: 10,
    question: "How much Sadaqah should I give monthly?",
    emoji: "🎁",
  },
];

const SYSTEM_PROMPT = `You are a knowledgeable Islamic scholar assistant specializing in Zakat and Sadaqah. You provide accurate, compassionate guidance based on mainstream Islamic jurisprudence. Keep responses concise (2-3 paragraphs), friendly, and practical. Always remind users to consult local scholars for specific rulings.`;

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isOpen) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: text.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [...messages, userMessage],
          max_completion_tokens: 500,
          temperature: 1,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI");
      }

      const data = await response.json();
      const assistantMessage: Message = {
        role: "assistant",
        content: data.choices[0].message.content,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setIsOpen(!isOpen);
  };

  const displayMessages = messages.filter((m) => m.role !== "system");
  const showPresets = displayMessages.length === 0;

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <View
          className="absolute right-6 w-[340px] rounded-3xl overflow-hidden"
          style={{
            bottom: 110,
            height: 500,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.25,
            shadowRadius: 20,
            elevation: 15,
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
          >
            {/* Header */}
            <LinearGradient
              colors={["#059669", "#047857"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 8 }}>
                <Sparkles size={20} color="#fff" />
                <View style={{ marginLeft: 12, flex: 1, justifyContent: "center" }}>
                  <Text
                    style={{
                      color: "#ffffff",
                      fontWeight: "700",
                      fontSize: 16,
                    }}
                    numberOfLines={1}
                  >
                    Zakat Assistant
                  </Text>
                  <Text
                    style={{
                      color: "#A7F3D0",
                      fontSize: 12,
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    Ask me anything
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={handleToggle}
                style={{ padding: 6 }}
                android_ripple={{ color: "rgba(255,255,255,0.2)" }}
              >
                <X size={20} color="#fff" />
              </Pressable>
            </LinearGradient>

            {/* Messages Area */}
            <View className="flex-1 bg-stone-50">
              <ScrollView
                ref={scrollViewRef}
                className="flex-1 px-4 py-4"
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
              >
                {showPresets ? (
                  <View>
                    <Text className="text-stone-600 text-center mb-4 text-sm">
                      👋 Welcome! Choose a question to get started:
                    </Text>
                    {PRESET_QUESTIONS.map((preset) => (
                      <Pressable
                        key={preset.id}
                        onPress={() => handlePresetQuestion(preset.question)}
                        className="bg-white border border-stone-200 rounded-2xl p-4 mb-2 active:bg-stone-100"
                      >
                        <View className="flex-row items-center">
                          <Text className="text-2xl mr-3">{preset.emoji}</Text>
                          <Text className="flex-1 text-stone-800 font-medium">
                            {preset.question}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <View>
                    {displayMessages.map((message, index) => (
                      <View
                        key={index}
                        className={`mb-3 ${message.role === "user" ? "items-end" : "items-start"}`}
                      >
                        <View
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            message.role === "user"
                              ? "bg-emerald-600"
                              : "bg-white border border-stone-200"
                          }`}
                        >
                          <Text
                            className={`${
                              message.role === "user" ? "text-white" : "text-stone-800"
                            } leading-5`}
                          >
                            {message.content}
                          </Text>
                        </View>
                      </View>
                    ))}
                    {isLoading && (
                      <View className="items-start mb-3">
                        <View className="bg-white border border-stone-200 rounded-2xl px-4 py-3">
                          <ActivityIndicator size="small" color="#059669" />
                        </View>
                      </View>
                    )}
                  </View>
                )}
              </ScrollView>
            </View>

            {/* Input Area */}
            <View className="bg-white border-t border-stone-200 px-4 py-3">
              <View className="flex-row items-center bg-stone-100 rounded-2xl px-4 py-3">
                <TextInput
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Ask a question..."
                  placeholderTextColor="#A8A29E"
                  className="flex-1 text-stone-800 text-base"
                  style={{ paddingVertical: 0 }}
                  cursorColor="#059669"
                  multiline
                  maxLength={500}
                  onSubmitEditing={() => handleSendMessage(inputText)}
                  editable={!isLoading}
                />
                <Pressable
                  onPress={() => handleSendMessage(inputText)}
                  disabled={!inputText.trim() || isLoading}
                  className={`ml-2 p-2.5 rounded-xl ${
                    inputText.trim() && !isLoading ? "bg-emerald-600" : "bg-stone-300"
                  }`}
                >
                  <Send size={20} color="#fff" />
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* Floating Button */}
      <Animated.View
        style={{
          position: "absolute",
          bottom: 100,
          right: 24,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <Pressable
          onPress={handleToggle}
          className="active:opacity-90"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <LinearGradient
            colors={["#059669", "#047857"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isOpen ? (
              <X size={28} color="#fff" strokeWidth={2.5} />
            ) : (
              <MessageCircle size={28} color="#fff" strokeWidth={2.5} />
            )}
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </>
  );
};
