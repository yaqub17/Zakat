// AssetForm.tsx
// Form component for adding/editing assets

import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Switch, Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { X } from "lucide-react-native";

import { api } from "@/lib/api";
import type { CreateAssetRequest, CreateAssetResponse } from "@/shared/contracts";

interface AssetFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const ASSET_TYPES = [
  { value: "cash", label: "Cash & Bank Accounts" },
  { value: "gold", label: "Gold" },
  { value: "silver", label: "Silver" },
  { value: "business", label: "Business Assets" },
  { value: "investments", label: "Investments & Stocks" },
  { value: "receivables", label: "Money Owed to You" },
  { value: "crypto", label: "Cryptocurrency" },
] as const;

export const AssetForm: React.FC<AssetFormProps> = ({ onClose, onSuccess }) => {
  const [type, setType] = useState<(typeof ASSET_TYPES)[number]["value"]>("cash");
  const [label, setLabel] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");
  const [isZakatable, setIsZakatable] = useState(true);
  const [notes, setNotes] = useState("");

  const queryClient = useQueryClient();

  const createAsset = useMutation({
    mutationFn: (data: CreateAssetRequest) => api.post<CreateAssetResponse>("/api/assets", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess?.();
      onClose();
    },
    onError: (error: Error) => {
      Alert.alert("Error", error.message || "Failed to create asset");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const handleSubmit = () => {
    if (!unitPrice || parseFloat(unitPrice) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    createAsset.mutate({
      type,
      label: label.trim() || undefined,
      quantity: parseFloat(quantity) || 1,
      unitPrice: parseFloat(unitPrice),
      isZakatable,
      notes: notes.trim() || undefined,
      currency: "USD",
    });
  };

  const totalValue = (parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0);

  return (
    <View className="flex-1 bg-stone-50">
      <View className="bg-white border-b border-stone-200 px-4 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-xl font-bold text-stone-800">Add Asset</Text>
          <Pressable onPress={onClose} className="p-2 active:opacity-50">
            <X size={24} color="#57534E" />
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4 space-y-4">
          {/* Asset Type */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Asset Type *</Text>
            <View className="flex-row flex-wrap gap-2">
              {ASSET_TYPES.map((assetType) => (
                <Pressable
                  key={assetType.value}
                  onPress={() => setType(assetType.value)}
                  className={`px-4 py-2 rounded-lg border ${
                    type === assetType.value
                      ? "bg-emerald-50 border-emerald-600"
                      : "bg-white border-stone-300"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      type === assetType.value ? "text-emerald-700" : "text-stone-600"
                    }`}
                  >
                    {assetType.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Label */}
          <View>
            <Text className="text-sm font-semibold text-stone-700 mb-2">Label (Optional)</Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="e.g., Chase Checking, 22K Gold Jewelry"
              className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
            />
          </View>

          {/* Quantity and Unit Price */}
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm font-semibold text-stone-700 mb-2">Quantity</Text>
              <TextInput
                value={quantity}
                onChangeText={setQuantity}
                placeholder="1"
                keyboardType="decimal-pad"
                className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-stone-700 mb-2">Unit Price ($) *</Text>
              <TextInput
                value={unitPrice}
                onChangeText={setUnitPrice}
                placeholder="0.00"
                keyboardType="decimal-pad"
                className="bg-white border border-stone-300 rounded-lg px-4 py-3 text-stone-800"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
              />
            </View>
          </View>

          {/* Total Value Display */}
          {totalValue > 0 && (
            <View className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <Text className="text-sm text-emerald-700">
                Total Value: <Text className="font-bold">${totalValue.toFixed(2)}</Text>
              </Text>
            </View>
          )}

          {/* Zakatable Toggle */}
          <View className="bg-white border border-stone-300 rounded-lg p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-4">
                <Text className="text-sm font-semibold text-stone-700 mb-1">Subject to Zakat</Text>
                <Text className="text-xs text-stone-500">
                  Include this asset in Zakat calculation
                </Text>
              </View>
              <Switch
                value={isZakatable}
                onValueChange={setIsZakatable}
                trackColor={{ false: "#D6D3D1", true: "#6EE7B7" }}
                thumbColor={isZakatable ? "#059669" : "#F5F5F4"}
              />
            </View>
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
              cursorColor="#059669"
            />
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="bg-white border-t border-stone-200 p-4">
        <Pressable
          onPress={handleSubmit}
          disabled={createAsset.isPending}
          className={`py-4 rounded-xl ${
            createAsset.isPending ? "bg-stone-400" : "bg-emerald-600"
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
            {createAsset.isPending ? "Adding..." : "Add Asset"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
