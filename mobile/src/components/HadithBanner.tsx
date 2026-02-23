// HadithBanner.tsx
// Rotating hadith banner for Dashboard

import React, { useState, useEffect } from "react";
import { View, Text, Animated, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BookOpen, Sparkles } from "lucide-react-native";

const { width } = Dimensions.get("window");

const HADITHS = [
  {
    text: "The believer's shade on the Day of Resurrection will be their charity.",
    source: "Tirmidhi",
  },
  {
    text: "Charity does not decrease wealth.",
    source: "Sahih Muslim",
  },
  {
    text: "Give charity without delay, for it stands in the way of calamity.",
    source: "Tirmidhi",
  },
  {
    text: "The upper hand is better than the lower hand. The upper hand is the one that gives, and the lower hand is the one that receives.",
    source: "Bukhari & Muslim",
  },
  {
    text: "When a person dies, their deeds come to an end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for them.",
    source: "Sahih Muslim",
  },
  {
    text: "Protect yourself from the Fire, even by giving half a date in charity.",
    source: "Bukhari & Muslim",
  },
];

export const HadithBanner: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Rotate hadith every 10 seconds with fade animation
    const interval = setInterval(() => {
      // Fade out
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // Change hadith
        setCurrentIndex((prev) => (prev + 1) % HADITHS.length);
        // Fade in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [fadeAnim]);

  const hadith = HADITHS[currentIndex];

  return (
    <View
      className="mx-4 mb-4"
      style={{
        shadowColor: "#059669",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <LinearGradient
        colors={["#ECFDF5", "#D1FAE5", "#A7F3D0"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 20,
          borderWidth: 1,
          borderColor: "rgba(5, 150, 105, 0.2)",
          minHeight: 120,
        }}
      >
        {/* Decorative corner sparkle */}
        <View className="absolute top-3 right-3 opacity-30">
          <Sparkles size={16} color="#059669" />
        </View>

        <Animated.View
          className="flex-row items-start"
          style={{ opacity: fadeAnim }}
        >
          {/* Icon Container */}
          <View
            className="bg-white rounded-2xl p-3 mr-4"
            style={{
              shadowColor: "#059669",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <BookOpen size={24} color="#059669" strokeWidth={2} />
          </View>

          {/* Hadith Content */}
          <View className="flex-1 pt-1">
            <Text className="text-emerald-900 text-base leading-6 mb-3 font-medium">
              &ldquo;{hadith.text}&rdquo;
            </Text>

            {/* Source Badge */}
            <View className="flex-row items-center">
              <View
                className="bg-emerald-600 rounded-full px-3 py-1"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 2,
                }}
              >
                <Text className="text-white text-xs font-bold">
                  — {hadith.source}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Progress Indicators */}
        <View className="flex-row justify-center mt-4 gap-1.5">
          {HADITHS.map((_, index) => (
            <View
              key={index}
              className={`h-1.5 rounded-full ${
                index === currentIndex ? "bg-emerald-600 w-6" : "bg-emerald-200 w-1.5"
              }`}
            />
          ))}
        </View>
      </LinearGradient>
    </View>
  );
};
