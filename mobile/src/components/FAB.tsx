// FAB.tsx
// Floating Action Button with speed dial menu

import React, { useState } from "react";
import { View, Pressable, Text, Animated, StyleSheet } from "react-native";
import { Plus, Heart, Calculator, MessageCircle } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import type { RootStackScreenProps } from "@/navigation/types";

interface FABProps {
  onAddDonation?: () => void;
  onCalculateZakat?: () => void;
  onAskAssistant?: () => void;
  onCloseAssistant?: () => void;
  assistantOpen?: boolean;
}

export const FAB: React.FC<FABProps> = ({ onAddDonation, onCalculateZakat, onAskAssistant, onCloseAssistant, assistantOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigation = useNavigation<RootStackScreenProps<"Tabs">["navigation"]>();
  const [rotation] = useState(new Animated.Value(0));
  const [scale] = useState(new Animated.Value(0));

  // Auto-close menu when assistant opens
  React.useEffect(() => {
    if (assistantOpen && isOpen) {
      setIsOpen(false);
      Animated.parallel([
        Animated.spring(rotation, {
          toValue: 0,
          useNativeDriver: true,
          friction: 5,
        }),
        Animated.spring(scale, {
          toValue: 0,
          useNativeDriver: true,
          friction: 7,
        }),
      ]).start();
    }
  }, [assistantOpen, isOpen, rotation, scale]);

  // Ensure rotation is always 0 when assistant is open or menu is closed
  React.useEffect(() => {
    if (!assistantOpen && !isOpen) {
      // Both closed - ensure icon is at 0 (showing +)
      Animated.spring(rotation, {
        toValue: 0,
        useNativeDriver: true,
        friction: 5,
      }).start();
    }
  }, [assistantOpen, isOpen, rotation]);

  const toggleMenu = () => {
    // If assistant is open, close it instead of opening menu
    if (assistantOpen) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (onCloseAssistant) {
        onCloseAssistant();
      }
      return;
    }

    const toValue = isOpen ? 0 : 1;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    Animated.parallel([
      Animated.spring(rotation, {
        toValue,
        useNativeDriver: true,
        friction: 5,
      }),
      Animated.spring(scale, {
        toValue,
        useNativeDriver: true,
        friction: 7,
      }),
    ]).start();

    setIsOpen(!isOpen);
  };

  const handleAddDonation = () => {
    toggleMenu();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      if (onAddDonation) {
        onAddDonation();
      } else {
        navigation.navigate("AddDonationModalScreen");
      }
    }, 100);
  };

  const handleCalculateZakat = () => {
    toggleMenu();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      if (onCalculateZakat) {
        onCalculateZakat();
      } else {
        // @ts-ignore - navigation type issue
        navigation.navigate("ZakatTab");
      }
    }, 100);
  };

  const handleAskAssistant = () => {
    toggleMenu();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      if (onAskAssistant) {
        onAskAssistant();
      }
    }, 100);
  };

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  return (
    <View style={styles.container}>
      {/* Speed Dial Actions */}
      {isOpen && (
        <View style={styles.actionsContainer}>
          {/* Ask Assistant */}
          {onAskAssistant && (
            <Animated.View
              style={[
                styles.actionWrapper,
                {
                  transform: [{ scale }],
                  opacity: scale,
                },
              ]}
            >
              <View style={styles.actionRow}>
                <View style={styles.labelContainer}>
                  <Text style={styles.labelText}>Ask Assistant</Text>
                </View>
                <Pressable
                  onPress={handleAskAssistant}
                  style={[styles.actionButton, { backgroundColor: "#8B5CF6" }]}
                  className="active:opacity-80"
                >
                  <MessageCircle size={24} color="#fff" />
                </Pressable>
              </View>
            </Animated.View>
          )}

          {/* Calculate Zakat */}
          <Animated.View
            style={[
              styles.actionWrapper,
              {
                transform: [{ scale }],
                opacity: scale,
              },
            ]}
          >
            <View style={styles.actionRow}>
              <View style={styles.labelContainer}>
                <Text style={styles.labelText}>Calculate Zakat</Text>
              </View>
              <Pressable
                onPress={handleCalculateZakat}
                style={[styles.actionButton, { backgroundColor: "#0EA5E9" }]}
                className="active:opacity-80"
              >
                <Calculator size={24} color="#fff" />
              </Pressable>
            </View>
          </Animated.View>

          {/* Add Donation */}
          <Animated.View
            style={[
              styles.actionWrapper,
              {
                transform: [{ scale }],
                opacity: scale,
              },
            ]}
          >
            <View style={styles.actionRow}>
              <View style={styles.labelContainer}>
                <Text style={styles.labelText}>Add Donation</Text>
              </View>
              <Pressable
                onPress={handleAddDonation}
                style={[styles.actionButton, { backgroundColor: "#F59E0B" }]}
                className="active:opacity-80"
              >
                <Heart size={24} color="#fff" />
              </Pressable>
            </View>
          </Animated.View>
        </View>
      )}

      {/* Main FAB Button */}
      <Pressable
        onPress={toggleMenu}
        style={styles.mainButton}
        className="active:opacity-90"
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Plus size={28} color="#fff" strokeWidth={2.5} />
        </Animated.View>
      </Pressable>

      {/* Overlay */}
      {isOpen && (
        <Pressable
          onPress={toggleMenu}
          style={StyleSheet.absoluteFill}
          className="bg-black/20"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 90,
    right: 20,
    zIndex: 1000,
  },
  mainButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  actionsContainer: {
    position: "absolute",
    bottom: 70,
    right: 0,
    alignItems: "flex-end",
    gap: 12,
  },
  actionWrapper: {
    marginBottom: 4,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  labelContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
