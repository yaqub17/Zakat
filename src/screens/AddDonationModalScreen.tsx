import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Calendar, Camera, Image as ImageIcon, FileText, Sparkles } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

import { api } from "@/lib/api";
import type { RootStackScreenProps } from "@/navigation/types";
import type { CreateDonationRequest, DonationType } from "@/shared/contracts";
import { Toast, useToast } from "@/components/Toast";

type Props = RootStackScreenProps<"AddDonationModalScreen">;

const DONATION_TYPES: { value: DonationType; label: string; emoji: string }[] = [
  { value: "zakat", label: "Zakat", emoji: "🤲" },
  { value: "sadaqah", label: "Sadaqah", emoji: "💚" },
];

const CATEGORIES = [
  { value: "general", label: "General", emoji: "🎁" },
  { value: "food", label: "Food", emoji: "🍽️" },
  { value: "education", label: "Education", emoji: "📚" },
  { value: "emergency", label: "Emergency Relief", emoji: "🚨" },
  { value: "masjid", label: "Masjid", emoji: "🕌" },
  { value: "zakat_fitr", label: "Zakat al-Fitr", emoji: "🌙" },
  { value: "healthcare", label: "Healthcare", emoji: "🏥" },
  { value: "water", label: "Water Projects", emoji: "💧" },
  { value: "orphans", label: "Orphans", emoji: "👶" },
];

const AddDonationModalScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { toastState, showToast, hideToast } = useToast();

  const [donation, setDonation] = useState<Partial<CreateDonationRequest>>({
    type: "sadaqah",
    title: "",
    amount: 0,
    currency: "USD",
    paidAt: new Date().toISOString(),
    recipient: "",
    category: "general",
    notes: "",
    isVerifiedZakat: false,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);

  const createMutation = useMutation({
    mutationFn: (data: CreateDonationRequest) => api.post("/api/donations", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });

      // Show success toast
      showToast("Donation recorded successfully! 🎉", "success");

      // Close modal after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    },
    onError: (error: any) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(error.message || "Failed to record donation", "error");
    },
  });

  const handleSubmit = () => {
    if (!donation.title?.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      showToast("Please enter a title for this donation", "error");
      return;
    }
    if (!donation.amount || donation.amount <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      showToast("Please enter a valid amount", "error");
      return;
    }

    createMutation.mutate(donation as CreateDonationRequest);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      setDonation({ ...donation, paidAt: selectedDate.toISOString() });
    }
  };

  const selectedDate = new Date(donation.paidAt || new Date());

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      {/* Toast Notification */}
      <Toast
        visible={toastState.visible}
        message={toastState.message}
        type={toastState.type}
        onHide={hideToast}
      />

      {/* Header */}
      <View className="bg-white border-b border-stone-200 px-6 py-4 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-emerald-800">Add Donation</Text>
        <Pressable onPress={() => navigation.goBack()} className="p-2 active:opacity-50">
          <X size={24} color="#78716C" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1 px-6 py-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* Donation Type */}
        <Text className="text-stone-800 font-semibold mb-3">Type</Text>
        <View className="flex-row gap-3 mb-6">
          {DONATION_TYPES.map((type) => (
            <Pressable
              key={type.value}
              onPress={() => setDonation({ ...donation, type: type.value })}
              className={`flex-1 p-4 rounded-xl border-2 ${
                donation.type === type.value
                  ? "bg-emerald-50 border-emerald-600"
                  : "bg-white border-stone-200"
              }`}
            >
              <Text className="text-center text-2xl mb-2">{type.emoji}</Text>
              <Text
                className={`text-center font-semibold ${
                  donation.type === type.value ? "text-emerald-700" : "text-stone-700"
                }`}
              >
                {type.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Title */}
        <Text className="text-stone-800 font-semibold mb-2">Title</Text>
        <TextInput
          value={donation.title}
          onChangeText={(text) => setDonation({ ...donation, title: text })}
          placeholder="e.g., Monthly Donation to Local Masjid"
          className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
          placeholderTextColor="#A8A29E"
          cursorColor="#059669"
        />

        {/* Amount */}
        <Text className="text-stone-800 font-semibold mb-2">Amount</Text>
        <View className="bg-white rounded-xl px-4 py-3 border border-stone-200 flex-row items-center mb-6">
          <Text className="text-stone-600 text-lg mr-2">$</Text>
          <TextInput
            value={donation.amount?.toString() || ""}
            onChangeText={(text) => setDonation({ ...donation, amount: parseFloat(text) || 0 })}
            placeholder="0.00"
            keyboardType="decimal-pad"
            className="flex-1 text-stone-800 text-lg"
            placeholderTextColor="#A8A29E"
            cursorColor="#059669"
          />
        </View>

        {/* Date */}
        <Text className="text-stone-800 font-semibold mb-2">Date</Text>
        <Pressable
          onPress={() => setShowDatePicker(true)}
          className="bg-white rounded-xl px-4 py-3 border border-stone-200 flex-row items-center justify-between mb-6"
        >
          <Text className="text-stone-800">
            {selectedDate.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
          <Calendar size={20} color="#059669" />
        </Pressable>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        {/* Category */}
        <Text className="text-stone-800 font-semibold mb-2">Category (Optional)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.value}
              onPress={() => setDonation({ ...donation, category: cat.value })}
              className={`mr-2 px-4 py-3 rounded-xl ${
                donation.category === cat.value
                  ? "bg-emerald-600 border-2 border-emerald-700"
                  : "bg-white border border-stone-200"
              }`}
            >
              <Text className="text-center mb-1">{cat.emoji}</Text>
              <Text
                className={`text-xs font-medium ${
                  donation.category === cat.value ? "text-white" : "text-stone-700"
                }`}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Recipient */}
        <Text className="text-stone-800 font-semibold mb-2">Recipient (Optional)</Text>
        <TextInput
          value={donation.recipient}
          onChangeText={(text) => setDonation({ ...donation, recipient: text })}
          placeholder="e.g., Islamic Relief, Local Food Bank"
          className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
          placeholderTextColor="#A8A29E"
          cursorColor="#059669"
        />

        {/* Notes */}
        <Text className="text-stone-800 font-semibold mb-2">Notes (Optional)</Text>
        <TextInput
          value={donation.notes}
          onChangeText={(text) => setDonation({ ...donation, notes: text })}
          placeholder="Add any additional details..."
          className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
          placeholderTextColor="#A8A29E"
          cursorColor="#059669"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        {/* Verified Zakat Toggle (only for Zakat type) */}
        {donation.type === "zakat" && (
          <Pressable
            onPress={() =>
              setDonation({ ...donation, isVerifiedZakat: !donation.isVerifiedZakat })
            }
            className="bg-white rounded-xl p-4 border border-stone-200 flex-row items-center justify-between mb-6"
          >
            <View className="flex-1">
              <Text className="text-stone-800 font-semibold">Verified Zakat</Text>
              <Text className="text-stone-600 text-xs mt-1">
                Mark as verified obligatory Zakat payment
              </Text>
            </View>
            <View
              className={`w-12 h-7 rounded-full p-1 ${
                donation.isVerifiedZakat ? "bg-emerald-600" : "bg-stone-300"
              }`}
            >
              <View
                className={`w-5 h-5 rounded-full bg-white ${
                  donation.isVerifiedZakat ? "ml-auto" : ""
                }`}
              />
            </View>
          </Pressable>
        )}
      </ScrollView>

      {/* Submit Button */}
      <View className="bg-white border-t border-stone-200 px-6 py-4">
        <Pressable
          onPress={handleSubmit}
          disabled={createMutation.isPending}
          className="bg-emerald-600 py-4 rounded-2xl active:opacity-80"
          style={{
            shadowColor: "#059669",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
          }}
        >
          {createMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-center font-bold text-lg">Record Donation</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default AddDonationModalScreen;
