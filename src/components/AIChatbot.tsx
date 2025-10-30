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
  Alert,
} from "react-native";
import { MessageCircle, X, Send, Sparkles, Mic, Volume2, BookOpen, History, Copy } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
  timestamp?: string;
  citations?: Citation[];
  hasVisualExample?: boolean;
}

interface Citation {
  source: string;
  reference: string;
  type: "hadith" | "quran" | "scholar" | "fiqh";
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

const SYSTEM_PROMPT = `You are a knowledgeable Islamic scholar assistant specializing in Zakat and Sadaqah. You provide accurate, compassionate guidance based on mainstream Islamic jurisprudence.

IMPORTANT: When answering questions:
1. **Cite Islamic sources**: Reference Quran verses, authentic Hadiths (Bukhari, Muslim, Tirmidhi, etc.), and scholarly opinions (Al-Qaradawi, Ibn Taymiyyah, contemporary scholars)
2. **Provide step-by-step examples**: When explaining calculations or processes, use clear numbered steps with concrete examples (e.g., "If you have $10,000 in savings...")
3. **Remember context**: Reference the user's previous questions in the conversation (e.g., "Based on what you mentioned earlier about...")
4. **Be practical**: Give actionable advice with real-world applications

Format your responses with:
- Main answer (2-3 paragraphs)
- **Sources cited**: List specific references (e.g., "Sahih Bukhari 1395", "Quran 2:267", "Fiqh Az-Zakat by Yusuf Al-Qaradawi, p. 42")
- **Example** (if applicable): Concrete numerical or situational example
- **Note**: Always remind users to consult local scholars for specific rulings

Keep responses friendly, concise, and scholarly sound.`;

// Example responses with citations
const EXAMPLE_CITATIONS: Citation[] = [
  { source: "Sahih Bukhari", reference: "1395", type: "hadith" },
  { source: "Quran", reference: "2:267", type: "quran" },
  { source: "Yusuf Al-Qaradawi", reference: "Fiqh Az-Zakat, p. 42", type: "scholar" },
];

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
      timestamp: new Date().toISOString(),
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
          max_completion_tokens: 600,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI");
      }

      const data = await response.json();
      const responseContent = data.choices[0].message.content;

      // Parse citations from the response
      const citations = parseCitations(responseContent);
      const hasVisualExample = responseContent.includes("**Example");

      const assistantMessage: Message = {
        role: "assistant",
        content: responseContent,
        timestamp: new Date().toISOString(),
        citations,
        hasVisualExample,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to parse citations from AI response
  const parseCitations = (content: string): Citation[] => {
    const citations: Citation[] = [];
    const lines = content.split('\n');

    lines.forEach(line => {
      // Parse different citation formats
      if (line.includes('Sahih Bukhari') || line.includes('Bukhari')) {
        const match = line.match(/(?:Sahih )?Bukhari\s*[\:\s]*(\d+)/i);
        if (match) {
          citations.push({ source: 'Sahih Bukhari', reference: match[1], type: 'hadith' });
        }
      }
      if (line.includes('Sahih Muslim') || line.includes('Muslim')) {
        const match = line.match(/(?:Sahih )?Muslim\s*[\:\s]*(\d+)/i);
        if (match) {
          citations.push({ source: 'Sahih Muslim', reference: match[1], type: 'hadith' });
        }
      }
      if (line.includes('Quran') || line.includes('Qur\'an')) {
        const match = line.match(/Qur[\'a]?an\s*(\d+:\d+)/i);
        if (match) {
          citations.push({ source: 'Quran', reference: match[1], type: 'quran' });
        }
      }
      if (line.includes('Al-Qaradawi') || line.includes('Qaradawi')) {
        citations.push({ source: 'Yusuf Al-Qaradawi', reference: 'Fiqh Az-Zakat', type: 'scholar' });
      }
    });

    return citations;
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

                          {/* Citations Section */}
                          {message.role === "assistant" && message.citations && message.citations.length > 0 && (
                            <View className="mt-3 pt-3 border-t border-stone-100">
                              <View className="flex-row items-center mb-2">
                                <BookOpen size={12} color="#78716C" />
                                <Text className="text-stone-600 text-xs font-semibold ml-1">Sources:</Text>
                              </View>
                              <View className="flex-row flex-wrap gap-1.5">
                                {message.citations.map((citation, idx) => (
                                  <View
                                    key={idx}
                                    className={`px-2 py-1 rounded ${
                                      citation.type === "quran"
                                        ? "bg-emerald-100"
                                        : citation.type === "hadith"
                                        ? "bg-blue-100"
                                        : "bg-amber-100"
                                    }`}
                                  >
                                    <Text
                                      className={`text-xs font-medium ${
                                        citation.type === "quran"
                                          ? "text-emerald-700"
                                          : citation.type === "hadith"
                                          ? "text-blue-700"
                                          : "text-amber-700"
                                      }`}
                                    >
                                      {citation.source} {citation.reference}
                                    </Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          )}

                          {/* Visual Example Badge */}
                          {message.role === "assistant" && message.hasVisualExample && (
                            <View className="mt-2 flex-row items-center">
                              <View className="bg-emerald-100 px-2 py-1 rounded flex-row items-center">
                                <Sparkles size={10} color="#059669" />
                                <Text className="text-emerald-700 text-xs font-medium ml-1">
                                  Includes Example
                                </Text>
                              </View>
                            </View>
                          )}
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
