// DebtForm.tsx
// Form component for adding immediate debts (liabilities)

import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { X } from "lucide-react-native";

interface DebtFormProps {
  currentDebts: number;
  onClose: () => void;
  onSuccess: (newDebtAmount: number) => void;
}

const DEBT_TYPES = [
  { value: "credit_card", label: "Credit Card", icon: "💳" },
  { value: "loan", label: "Loan Payment", icon: "🏦" },
  { value: "rent", label: "Rent/Utilities", icon: "🏠" },
  { value: "bills", label: "Bills Due", icon: "📄" },
  { value: "medical", label: "Medical", icon: "🏥" },
  { value: "other", label: "Other", icon: "📋" },
] as const;

export const DebtForm: React.FC<DebtFormProps> = ({ currentDebts, onClose, onSuccess }) => {
  const [debtType, setDebtType] = useState<(typeof DEBT_TYPES)[number]["value"]>("credit_card");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid debt amount greater than 0");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Add the new debt to existing debts
    const newTotalDebts = currentDebts + parseFloat(amount);
    onSuccess(newTotalDebts);
    onClose();
  };

  const selectedType = DEBT_TYPES.find((t) => t.value === debtType) || DEBT_TYPES[0];

  return (
    <View className="flex-1 bg-stone-50">
      <View className="bg-white border-b border-stone-200 px-4 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-xl font-bold text-stone-800">Add Immediate Debt</Text>
          <Pressable onPress={onClose} className="p-2 active:opacity-50">
            <X size={24} color="#57534E" />
          </Pressable>
        </View>
        <Text className="text-sm text-stone-600 mt-1">Debts due within the next month</Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4 space-y-4">
          {/* Debt Type */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Debt Type *</Text>
            <View className="flex-row flex-wrap gap-2">
              {DEBT_TYPES.map((type) => (
                <Pressable
                  key={type.value}
                  onPress={() => setDebtType(type.value)}
                  className={`px-4 py-2 rounded-lg border ${
                    debtType === type.value
                      ? "bg-red-50 border-red-600"
                      : "bg-white border-stone-300"
                  }`}
                >
                  <View className="flex-row items-center">
                    <Text className="mr-1">{type.icon}</Text>
                    <Text
                      className={`text-sm font-medium ${
                        debtType === type.value ? "text-red-700" : "text-stone-600"
                      }`}
                    >
                      {type.label}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Label */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">
              Description (Optional)
            </Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder={`e.g., ${selectedType.label} payment`}
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
              placeholderTextColor="#A8A29E"
              cursorColor="#DC2626"
            />
          </View>

          {/* Amount */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Amount ($) *</Text>
            <View className="flex-row items-center bg-white border border-stone-300 rounded-lg px-4">
              <Text className="text-stone-600 text-lg mr-2">$</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
                className="flex-1 py-3 text-stone-800 text-lg"
                placeholderTextColor="#A8A29E"
                cursorColor="#DC2626"
              />
            </View>
          </View>

          {/* Due Date */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">
              Due Date (Optional)
            </Text>
            <TextInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="e.g., Next week, Jan 15"
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
              placeholderTextColor="#A8A29E"
              cursorColor="#DC2626"
            />
            <Text className="text-xs text-stone-500 mt-1">
              Only include debts due within the next month
            </Text>
          </View>

          {/* Notes */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Notes (Optional)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional details..."
              multiline
              numberOfLines={3}
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
              placeholderTextColor="#A8A29E"
              textAlignVertical="top"
              cursorColor="#DC2626"
            />
          </View>

          {/* Current Debts Display */}
          <View className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm text-amber-800 font-medium">Current Total Debts:</Text>
              <Text className="text-lg text-amber-900 font-bold">
                ${currentDebts.toFixed(2)}
              </Text>
            </View>
            {parseFloat(amount) > 0 && (
              <>
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-sm text-amber-700">New Debt:</Text>
                  <Text className="text-base text-amber-800 font-semibold">
                    +${parseFloat(amount).toFixed(2)}
                  </Text>
                </View>
                <View className="border-t border-amber-300 pt-2 mt-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm text-amber-900 font-bold">New Total:</Text>
                    <Text className="text-lg text-amber-900 font-bold">
                      ${(currentDebts + parseFloat(amount)).toFixed(2)}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Info */}
          <View className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <Text className="text-xs text-blue-800 leading-5">
              💡 <Text className="font-semibold">Note:</Text> Only include immediate debts due
              within the next month. Long-term loans and mortgages are typically not deducted from
              zakatable wealth.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="bg-white border-t border-stone-200 p-4">
        <Pressable
          onPress={handleSubmit}
          className="bg-red-600 py-4 rounded-xl active:opacity-80"
          style={{
            shadowColor: "#DC2626",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text className="text-white text-center font-bold text-base">Add Debt</Text>
        </Pressable>
      </View>
    </View>
  );
};
