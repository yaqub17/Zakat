import React, { useState } from "react";
import { Text, View, ScrollView, Pressable, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Filter, Trash2, Edit3, Calendar } from "lucide-react-native";

import type { BottomTabScreenProps } from "@/navigation/types";
import type { GetDonationsResponse, DonationType } from "@/shared/contracts";
import { api } from "@/lib/api";
import { AIChatbot } from "@/components/AIChatbot";

type Props = BottomTabScreenProps<"DonationsTab">;

const FILTER_OPTIONS: { value: DonationType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "zakat", label: "Zakat" },
  { value: "sadaqah", label: "Sadaqah" },
];

const DonationsScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<DonationType | "all">("all");

  // Fetch donations
  const { data: donations, isLoading } = useQuery({
    queryKey: ["donations", filter],
    queryFn: () => {
      const params = filter !== "all" ? `?type=${filter}` : "";
      return api.get<GetDonationsResponse>(`/api/donations${params}`);
    },
    retry: false,
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (donationId: string) => api.delete(`/api/donations/${donationId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to delete donation");
    },
  });

  const handleDelete = (donationId: string, title: string) => {
    Alert.alert("Delete Donation", `Are you sure you want to delete "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteMutation.mutate(donationId),
      },
    ]);
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getCategoryEmoji = (category: string | null) => {
    const emojiMap: Record<string, string> = {
      food: "🍽️",
      education: "📚",
      emergency: "🚨",
      masjid: "🕌",
      zakat_fitr: "🌙",
      healthcare: "🏥",
      water: "💧",
      orphans: "👶",
      general: "🎁",
    };
    return category ? emojiMap[category] || "🎁" : "🎁";
  };

  const totalAmount = donations?.reduce((sum, d) => sum + d.amount, 0) || 0;

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <View className="px-6 py-6">
        <Text className="text-3xl font-bold text-emerald-800">Donations</Text>
        <Text className="text-stone-600 mt-1">Track your charitable giving</Text>
      </View>

      {/* Filter Tabs */}
      <View className="px-6 mb-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {FILTER_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setFilter(option.value)}
              className={`mr-2 px-5 py-2 rounded-xl ${
                filter === option.value
                  ? "bg-emerald-600"
                  : "bg-white border border-stone-200"
              }`}
            >
              <Text
                className={`font-semibold ${
                  filter === option.value ? "text-white" : "text-stone-700"
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Summary Card */}
      {donations && donations.length > 0 && (
        <View className="mx-6 mb-4">
          <View className="bg-emerald-600 rounded-2xl p-5">
            <Text className="text-emerald-100 text-sm font-medium mb-1">
              {filter === "all" ? "TOTAL DONATED" : `${filter.toUpperCase()} DONATED`}
            </Text>
            <Text className="text-white text-4xl font-bold">
              {formatCurrency(totalAmount)}
            </Text>
            <Text className="text-emerald-100 text-sm mt-1">
              {donations.length} donation{donations.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>
      )}

      {/* Donations List */}
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View className="items-center justify-center py-20">
            <ActivityIndicator size="large" color="#059669" />
            <Text className="mt-4 text-stone-600">Loading donations...</Text>
          </View>
        ) : donations && donations.length > 0 ? (
          <View className="bg-white rounded-2xl border border-stone-200 overflow-hidden mb-24">
            {donations.map((donation, index) => (
              <View
                key={donation.id}
                className={`p-4 ${
                  index !== donations.length - 1 ? "border-b border-stone-100" : ""
                }`}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1 flex-row items-start">
                    <Text className="text-2xl mr-3">{getCategoryEmoji(donation.category)}</Text>
                    <View className="flex-1">
                      <Text className="text-stone-800 font-semibold text-base">
                        {donation.title}
                      </Text>
                      {donation.recipient && (
                        <Text className="text-stone-500 text-xs mt-1">
                          to {donation.recipient}
                        </Text>
                      )}
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-emerald-600 font-bold text-lg">
                      {formatCurrency(donation.amount)}
                    </Text>
                    <View
                      className={`px-2 py-1 rounded mt-1 ${
                        donation.type === "zakat" ? "bg-emerald-100" : "bg-amber-100"
                      }`}
                    >
                      <Text
                        className={`text-xs font-medium ${
                          donation.type === "zakat" ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {donation.type === "zakat" ? "Zakat" : "Sadaqah"}
                      </Text>
                    </View>
                  </View>
                </View>

                <View className="flex-row items-center justify-between mt-2">
                  <View className="flex-row items-center">
                    <Calendar size={14} color="#78716C" />
                    <Text className="text-stone-500 text-xs ml-1">
                      {formatDate(donation.paidAt)}
                    </Text>
                    {donation.isVerifiedZakat && (
                      <View className="ml-2 bg-green-100 px-2 py-0.5 rounded">
                        <Text className="text-green-700 text-xs font-medium">✓ Verified</Text>
                      </View>
                    )}
                  </View>

                  <Pressable
                    onPress={() => handleDelete(donation.id, donation.title)}
                    className="p-2 active:opacity-50"
                  >
                    <Trash2 size={16} color="#DC2626" />
                  </Pressable>
                </View>

                {donation.notes && (
                  <Text className="text-stone-600 text-sm mt-2 italic">
                    &ldquo;{donation.notes}&rdquo;
                  </Text>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View className="items-center justify-center py-20">
            <Text className="text-6xl mb-4">💚</Text>
            <Text className="text-stone-800 font-semibold text-lg mb-2">No donations yet</Text>
            <Text className="text-stone-600 text-center mb-6">
              Start tracking your charitable giving
            </Text>
            <Pressable
              onPress={() => navigation.navigate("AddDonationModalScreen")}
              className="bg-emerald-600 px-6 py-3 rounded-xl active:opacity-80"
            >
              <Text className="text-white font-semibold">Add Your First Donation</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Floating Add Button */}
      {donations && donations.length > 0 && (
        <View className="absolute bottom-28 right-6">
          <Pressable
            onPress={() => navigation.navigate("AddDonationModalScreen")}
            className="bg-emerald-600 w-14 h-14 rounded-full items-center justify-center active:opacity-80"
            style={{
              shadowColor: "#059669",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Plus size={28} color="#fff" strokeWidth={2.5} />
          </Pressable>
        </View>
      )}

      <AIChatbot />
    </View>
  );
};

export default DonationsScreen;
