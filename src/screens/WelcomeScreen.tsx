// WelcomeScreen.tsx
// First-time user welcome and tutorial screen

import React, { useState } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Heart, Calculator, TrendingUp, Sparkles, ArrowRight } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { RootStackScreenProps } from "@/navigation/types";

type Props = RootStackScreenProps<"WelcomeScreen">;

const WELCOME_COMPLETED_KEY = "@zakatify_welcome_completed";

const WelcomeScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = [
    {
      id: 0,
      title: "Welcome to Zakatify",
      subtitle: "Making Zakat Easy for All",
      description: "Your companion for managing Zakat and Sadaqah with ease and confidence",
      icon: Sparkles,
      gradient: ["#059669", "#047857"] as const,
      showLogo: true,
    },
    {
      id: 1,
      title: "Calculate Zakat",
      subtitle: "Know Your Obligation",
      description: "Smart calculator based on assets, nisab thresholds, and Islamic guidelines",
      icon: Calculator,
      gradient: ["#0EA5E9", "#0284C7"] as const,
      showLogo: false,
    },
    {
      id: 2,
      title: "Track Donations",
      subtitle: "See Your Impact",
      description: "Record and manage all your charitable giving in one beautiful place",
      icon: Heart,
      gradient: ["#F59E0B", "#D97706"] as const,
      showLogo: false,
    },
    {
      id: 3,
      title: "Set Goals",
      subtitle: "Stay on Track",
      description: "Set annual Zakat and monthly Sadaqah goals to fulfill your obligations",
      icon: TrendingUp,
      gradient: ["#8B5CF6", "#7C3AED"] as const,
      showLogo: false,
    },
  ];

  const currentSlide = slides[currentIndex];
  const isLastSlide = currentIndex === slides.length - 1;

  const handleNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (isLastSlide) {
      // Mark welcome as completed and navigate to login
      await AsyncStorage.setItem(WELCOME_COMPLETED_KEY, "true");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace("LoginModalScreen");
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleSkip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await AsyncStorage.setItem(WELCOME_COMPLETED_KEY, "true");
    navigation.replace("LoginModalScreen");
  };

  const Icon = currentSlide.icon;

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <View className="flex-1 justify-center items-center px-6">
        {/* Logo (only on first slide) */}
        {currentSlide.showLogo && (
          <Image
            source={require("../../assets/image-1761845915.png")}
            style={{ width: 120, height: 120, marginBottom: 24 }}
            resizeMode="contain"
          />
        )}

        {/* Main Content Card */}
        <LinearGradient
          colors={currentSlide.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 32,
            padding: 32,
            width: "100%",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.2,
            shadowRadius: 16,
            elevation: 8,
            marginBottom: 32,
          }}
        >
          {/* Icon */}
          <View className="items-center mb-6">
            <View className="bg-white/20 rounded-full p-6 mb-4">
              <Icon size={48} color="#fff" strokeWidth={2} />
            </View>
          </View>

          {/* Title */}
          <Text className="text-white text-3xl font-bold text-center mb-3">
            {currentSlide.title}
          </Text>

          {/* Subtitle */}
          <Text className="text-white/90 text-lg font-semibold text-center mb-4">
            {currentSlide.subtitle}
          </Text>

          {/* Description */}
          <View className="bg-white/20 rounded-2xl p-4 mb-6">
            <Text className="text-white text-center leading-6">
              {currentSlide.description}
            </Text>
          </View>

          {/* Progress Dots */}
          <View className="flex-row justify-center gap-2 mb-4">
            {slides.map((_, index) => (
              <View
                key={index}
                className="rounded-full"
                style={{
                  width: index === currentIndex ? 24 : 8,
                  height: 8,
                  backgroundColor: index === currentIndex ? "#fff" : "rgba(255, 255, 255, 0.4)",
                }}
              />
            ))}
          </View>
        </LinearGradient>

        {/* Navigation Buttons */}
        <View className="w-full gap-3" style={{ paddingBottom: insets.bottom + 20 }}>
          <Pressable
            onPress={handleNext}
            className="bg-emerald-600 py-4 rounded-2xl items-center justify-center flex-row"
            style={{
              shadowColor: "#059669",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text className="text-white font-bold text-base mr-2">
              {isLastSlide ? "Get Started" : "Next"}
            </Text>
            {isLastSlide ? (
              <Sparkles size={20} color="#fff" />
            ) : (
              <ArrowRight size={20} color="#fff" />
            )}
          </Pressable>

          {!isLastSlide && (
            <Pressable
              onPress={handleSkip}
              className="py-3 rounded-xl items-center active:opacity-70"
            >
              <Text className="text-stone-600 font-medium">Skip Tutorial</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
};

export default WelcomeScreen;

// Export helper function to check welcome status
export const checkWelcomeStatus = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(WELCOME_COMPLETED_KEY);
    return value === "true";
  } catch (error) {
    console.error("Error checking welcome status:", error);
    return false;
  }
};
