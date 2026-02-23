// GoalForm.tsx
// Form component for creating/editing giving goals

import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { X } from "lucide-react-native";
import { format, addMonths, addYears } from "date-fns";

import { api } from "@/lib/api";
import type { CreateGoalRequest, CreateGoalResponse } from "@/shared/contracts";

interface GoalFormProps {
  onClose: () => void;
  onSuccess?: () => void;
  prefillAmount?: number;
  prefillType?: "zakat" | "sadaqah";
  lockType?: boolean; // When true, hides type selector and locks to prefillType
  customTypeLabel?: string; // Custom label for the goal type (e.g., "Donation Goal")
}

const GOAL_TYPES = [
  { value: "zakat", label: "Zakat" },
  { value: "sadaqah", label: "Sadaqah" },
] as const;

const PERIODS = [
  { value: "annual", label: "Annual", months: 12 },
  { value: "monthly", label: "Monthly", months: 1 },
  { value: "one_time", label: "One-Time", months: 0 },
] as const;

export const GoalForm: React.FC<GoalFormProps> = ({
  onClose,
  onSuccess,
  prefillAmount,
  prefillType = "zakat",
  lockType = false,
  customTypeLabel,
}) => {
  const [type, setType] = useState<"zakat" | "sadaqah">(prefillType);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("annual");
  const [name, setName] = useState("");
  const [targetAmt, setTargetAmt] = useState(prefillAmount ? prefillAmount.toString() : "");

  const queryClient = useQueryClient();

  const createGoal = useMutation({
    mutationFn: (data: CreateGoalRequest) => api.post<CreateGoalResponse>("/api/goals", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess?.();
      onClose();
    },
    onError: (error: Error) => {
      Alert.alert("Error", error.message || "Failed to create goal");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter a name for your goal");
      return;
    }

    if (!targetAmt || parseFloat(targetAmt) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a target amount greater than 0");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const startDate = new Date();
    let endDate: Date;

    const selectedPeriod = PERIODS.find((p) => p.value === period);
    if (selectedPeriod?.months) {
      if (selectedPeriod.value === "annual") {
        endDate = addYears(startDate, 1);
      } else {
        endDate = addMonths(startDate, selectedPeriod.months);
      }
    } else {
      // One-time goal - default to 30 days
      endDate = addMonths(startDate, 1);
    }

    createGoal.mutate({
      name: name.trim(),
      type,
      period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      targetAmt: parseFloat(targetAmt),
      currency: "USD",
    });
  };

  return (
    <View className="flex-1 bg-stone-50">
      <View className="bg-white border-b border-stone-200 px-4 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-xl font-bold text-stone-800">Create Goal</Text>
          <Pressable onPress={onClose} className="p-2 active:opacity-50">
            <X size={24} color="#57534E" />
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4 space-y-4">
          {/* Goal Type - Only show if not locked */}
          {!lockType ? (
            <View>
              <Text className="text-sm font-semibold text-stone-700 mb-2">Goal Type *</Text>
              <View className="flex-row gap-3">
                {GOAL_TYPES.map((goalType) => (
                  <Pressable
                    key={goalType.value}
                    onPress={() => setType(goalType.value)}
                    className={`flex-1 px-4 py-3 rounded-lg border ${
                      type === goalType.value
                        ? "bg-emerald-50 border-emerald-600"
                        : "bg-white border-stone-300"
                    }`}
                  >
                    <Text
                      className={`text-center text-sm font-semibold ${
                        type === goalType.value ? "text-emerald-700" : "text-stone-600"
                      }`}
                    >
                      {goalType.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View>
              <Text className="text-sm font-semibold text-stone-700 mb-2">Goal Type</Text>
              <View className="bg-emerald-50 border border-emerald-600 rounded-lg px-4 py-3">
                <Text className="text-emerald-700 text-sm font-semibold text-center">
                  {customTypeLabel || "Donation Goal"}
                </Text>
              </View>
            </View>
          )}

          {/* Period */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Period *</Text>
            <View className="flex-row gap-3">
              {PERIODS.map((periodOption) => (
                <Pressable
                  key={periodOption.value}
                  onPress={() => setPeriod(periodOption.value)}
                  className={`flex-1 px-4 py-3 rounded-lg border ${
                    period === periodOption.value
                      ? "bg-emerald-50 border-emerald-600"
                      : "bg-white border-stone-300"
                  }`}
                >
                  <Text
                    className={`text-center text-sm font-semibold ${
                      period === periodOption.value ? "text-emerald-700" : "text-stone-600"
                    }`}
                  >
                    {periodOption.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Goal Name */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Goal Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={
                lockType
                  ? `e.g., Annual Donation Goal ${new Date().getFullYear()}`
                  : type === "zakat"
                    ? "e.g., Annual Zakat 2025"
                    : period === "monthly"
                      ? "e.g., Monthly Sadaqah"
                      : "e.g., Ramadan Giving Goal"
              }
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
            />
          </View>

          {/* Target Amount */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Target Amount ($) *</Text>
            <TextInput
              value={targetAmt}
              onChangeText={setTargetAmt}
              placeholder="0.00"
              keyboardType="decimal-pad"
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800 text-lg"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
            />
          </View>

          {/* Info Box */}
          {period !== "one_time" && (
            <View className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <Text className="text-sm text-amber-800">
                {period === "annual"
                  ? `Your goal will run for one year starting today (${format(new Date(), "MMM d, yyyy")}).`
                  : `Your goal will reset every month.`}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="bg-white border-t border-stone-200 p-4">
        <Pressable
          onPress={handleSubmit}
          disabled={createGoal.isPending}
          className={`py-4 rounded-xl ${
            createGoal.isPending ? "bg-stone-400" : "bg-emerald-600"
          }`}
          style={{
            shadowColor: "#059669",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text className="text-white text-center font-bold text-base">
            {createGoal.isPending ? "Creating..." : "Create Goal"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
