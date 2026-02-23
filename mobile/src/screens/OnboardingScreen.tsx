// OnboardingScreen.tsx
// User onboarding flow with 3 steps

import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Modal, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Target, Wallet, TrendingUp, ArrowRight, Check } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { RootStackScreenProps } from "@/navigation/types";
import { AssetForm } from "@/components/AssetForm";
import { GoalForm } from "@/components/GoalForm";

type Props = RootStackScreenProps<"OnboardingScreen">;

const ONBOARDING_KEY = "@zakatify_onboarding_completed";

const OnboardingScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);

  const steps = [
    {
      id: 0,
      title: "Set Your Zakat Goal",
      subtitle: "Track your annual Zakat obligation",
      icon: Target,
      color: "#059669",
      gradient: ["#059669", "#047857"] as const,
      description:
        "Set an annual Zakat goal to stay on track with your obligatory giving. This helps you plan and track your charitable giving throughout the year.",
      action: "Set Goal",
      skip: false,
    },
    {
      id: 1,
      title: "Add Your First Asset",
      subtitle: "Start calculating your Zakat",
      icon: Wallet,
      color: "#0EA5E9",
      gradient: ["#0EA5E9", "#0284C7"] as const,
      description:
        "Add your zakatable assets like cash, gold, or investments. Don't worry—you can add more assets later!",
      action: "Add Asset",
      skip: true,
    },
    {
      id: 2,
      title: "See Your Progress",
      subtitle: "Track your charitable giving journey",
      icon: TrendingUp,
      color: "#F59E0B",
      gradient: ["#F59E0B", "#D97706"] as const,
      description:
        "You're all set! View your dashboard to see your impact, track donations, and calculate Zakat anytime.",
      action: "Get Started",
      skip: false,
    },
  ];

  const currentStepData = steps[currentStep];

  const handleNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (currentStep === 0) {
      // Show goal form
      setShowGoalForm(true);
    } else if (currentStep === 1) {
      // Show asset form
      setShowAssetForm(true);
    } else {
      // Complete onboarding
      await completeOnboarding();
    }
  };

  const handleSkip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      await completeOnboarding();
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace("Tabs");
    } catch (error) {
      console.error("Error saving onboarding status:", error);
      navigation.replace("Tabs");
    }
  };

  const handleFormSuccess = () => {
    // Move to next step after successful form submission
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const Icon = currentStepData.icon;

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* Header with Logo */}
        <View className="px-6 pt-4 pb-3 items-center">
          <Image
            source={require("../../assets/image-1761845915.png")}
            style={{ width: 80, height: 80, marginBottom: 12 }}
            resizeMode="contain"
          />
          <Text className="text-2xl font-bold text-emerald-800 mb-1">Welcome to Zakatify!</Text>
          <Text className="text-stone-600 text-sm">Let&apos;s get you started in 3 simple steps</Text>
        </View>

        {/* Progress Indicators */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center gap-2">
            {steps.map((step, index) => (
              <View
                key={step.id}
                className="flex-1 h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: index <= currentStep ? currentStepData.color : "#E7E5E4" }}
              />
            ))}
          </View>
          <Text className="text-stone-500 text-xs mt-2 font-medium">
            Step {currentStep + 1} of {steps.length}
          </Text>
        </View>

        {/* Step Content */}
        <View className="px-5 mb-6">
          <LinearGradient
            colors={currentStepData.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 24,
              padding: 24,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            <View className="items-center mb-5">
              <View className="bg-white/20 rounded-full p-5 mb-4">
                <Icon size={40} color="#fff" strokeWidth={2} />
              </View>
              <Text className="text-white text-xl font-bold text-center mb-1.5">
                {currentStepData.title}
              </Text>
              <Text className="text-white/80 text-sm text-center">{currentStepData.subtitle}</Text>
            </View>

            <View className="bg-white/20 rounded-2xl p-5 mb-5">
              <Text className="text-white text-center leading-6 text-sm">{currentStepData.description}</Text>
            </View>

            <View className="gap-3">
              <Pressable
                onPress={handleNext}
                className="bg-white py-3.5 rounded-2xl flex-row items-center justify-center active:opacity-80"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Text
                  className="font-bold text-base mr-2"
                  style={{ color: currentStepData.color }}
                >
                  {currentStepData.action}
                </Text>
                {currentStep === steps.length - 1 ? (
                  <Check size={20} color={currentStepData.color} />
                ) : (
                  <ArrowRight size={20} color={currentStepData.color} />
                )}
              </Pressable>

              {currentStepData.skip && (
                <Pressable
                  onPress={handleSkip}
                  className="py-3 rounded-xl items-center active:opacity-70"
                >
                  <Text className="text-white/80 font-medium text-sm">Skip for now</Text>
                </Pressable>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Feature Preview */}
        <View className="px-6 mb-4">
          <Text className="text-stone-800 font-bold text-base mb-3">What you can do with Zakatify:</Text>

          <View className="gap-3">
            <View className="bg-white rounded-xl p-3.5 border border-stone-200 flex-row items-center">
              <View className="bg-emerald-100 rounded-xl p-2.5 mr-3">
                <Target size={20} color="#059669" />
              </View>
              <View className="flex-1">
                <Text className="text-stone-800 font-semibold text-sm">Calculate Zakat</Text>
                <Text className="text-stone-500 text-xs">Based on nisab thresholds</Text>
              </View>
            </View>

            <View className="bg-white rounded-xl p-3.5 border border-stone-200 flex-row items-center">
              <View className="bg-amber-100 rounded-xl p-2.5 mr-3">
                <TrendingUp size={20} color="#F59E0B" />
              </View>
              <View className="flex-1">
                <Text className="text-stone-800 font-semibold text-sm">Track Donations</Text>
                <Text className="text-stone-500 text-xs">Zakat and Sadaqah history</Text>
              </View>
            </View>

            <View className="bg-white rounded-xl p-3.5 border border-stone-200 flex-row items-center">
              <View className="bg-blue-100 rounded-xl p-2.5 mr-3">
                <Wallet size={20} color="#0EA5E9" />
              </View>
              <View className="flex-1">
                <Text className="text-stone-800 font-semibold text-sm">Manage Assets</Text>
                <Text className="text-stone-500 text-xs">Cash, gold, investments & more</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Asset Form Modal */}
      <Modal
        visible={showAssetForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <AssetForm
          onClose={() => setShowAssetForm(false)}
          onSuccess={() => {
            setShowAssetForm(false);
            handleFormSuccess();
          }}
        />
      </Modal>

      {/* Goal Form Modal */}
      <Modal
        visible={showGoalForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <GoalForm
          onClose={() => setShowGoalForm(false)}
          onSuccess={() => {
            setShowGoalForm(false);
            handleFormSuccess();
          }}
          prefillType="zakat"
        />
      </Modal>
    </View>
  );
};

export default OnboardingScreen;

// Export helper function to check onboarding status
export const checkOnboardingStatus = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === "true";
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return false;
  }
};
