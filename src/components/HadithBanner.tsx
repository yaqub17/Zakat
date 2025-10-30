// HadithBanner.tsx
// Rotating hadith banner for Dashboard

import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BookOpen } from "lucide-react-native";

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

  useEffect(() => {
    // Rotate hadith every 10 seconds
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HADITHS.length);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const hadith = HADITHS[currentIndex];

  return (
    <LinearGradient
      colors={["#F0FDF4", "#DCFCE7"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="mx-6 mb-4 rounded-2xl p-4 border border-emerald-100"
    >
      <View className="flex-row items-start">
        <View className="bg-emerald-100 p-2 rounded-lg mr-3">
          <BookOpen size={20} color="#059669" />
        </View>
        <View className="flex-1">
          <Text className="text-emerald-900 text-sm leading-5 mb-2 font-medium">
            &ldquo;{hadith.text}&rdquo;
          </Text>
          <Text className="text-emerald-600 text-xs font-semibold">— {hadith.source}</Text>
        </View>
      </View>
    </LinearGradient>
  );
};
