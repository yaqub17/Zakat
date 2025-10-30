import React, { useState } from "react";
import { Text, View, ScrollView, Pressable, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Filter, Trash2, Edit3, Calendar, Heart, HandHeart } from "lucide-react-native";

import type { BottomTabScreenProps } from "@/navigation/types";
import type { GetDonationsResponse, DonationType } from "@/shared/contracts";
import { api } from "@/lib/api";
import { AIChatbot } from "@/components/AIChatbot";
import { FAB } from "@/components/FAB";
import { Empty } from "@/components/Empty";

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
  const [showAssistant, setShowAssistant] = useState(false);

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

  // Group donations by type for alternating backgrounds
  const groupedDonations = donations?.reduce((acc, donation) => {
    if (!acc[donation.type]) {
      acc[donation.type] = [];
    }
    acc[donation.type].push(donation);
    return acc;
  }, {} as Record<DonationType, typeof donations>);

  const totalAmount = donations?.reduce((sum, d) => sum + d.amount, 0) || 0;
  const zakatDonations = groupedDonations?.zakat || [];
  const sadaqahDonations = groupedDonations?.sadaqah || [];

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
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {isLoading ? (
          <View className="items-center justify-center py-20">
            <ActivityIndicator size="large" color="#059669" />
            <Text className="mt-4 text-stone-600">Loading donations...</Text>
          </View>
        ) : donations && donations.length > 0 ? (
          <View className="mb-24">
            {/* Show grouped donations when filter is "all" */}
            {filter === "all" ? (
              <>
                {/* Zakat Section */}
                {zakatDonations.length > 0 && (
                  <View className="mb-4">
                    <View className="flex-row items-center mb-3">
                      <View className="bg-emerald-100 rounded-lg p-2 mr-2">
                        <HandHeart size={16} color="#059669" />
                      </View>
                      <Text className="text-stone-800 font-bold text-base">Zakat</Text>
                      <View className="flex-1 h-px bg-stone-200 ml-3" />
                    </View>
                    <View className="bg-emerald-50/50 rounded-2xl border border-emerald-100 overflow-hidden">
                      {zakatDonations.map((donation, index) => (
                        <View
                          key={donation.id}
                          className={`p-4 bg-white ${
                            index !== zakatDonations.length - 1 ? "border-b border-emerald-100" : ""
                          }`}
                        >
                          <View className="flex-row items-start justify-between mb-2">
                            <View className="flex-1 flex-row items-start">
                              <Text className="text-xl mr-2.5">{getCategoryEmoji(donation.category)}</Text>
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
                            <Text className="text-emerald-600 font-bold text-lg ml-2">
                              {formatCurrency(donation.amount)}
                            </Text>
                          </View>

                          <View className="flex-row items-center justify-between mt-2">
                            <View className="flex-row items-center flex-1">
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
                  </View>
                )}

                {/* Sadaqah Section */}
                {sadaqahDonations.length > 0 && (
                  <View className="mb-4">
                    <View className="flex-row items-center mb-3">
                      <View className="bg-amber-100 rounded-lg p-2 mr-2">
                        <Heart size={16} color="#F59E0B" />
                      </View>
                      <Text className="text-stone-800 font-bold text-base">Sadaqah</Text>
                      <View className="flex-1 h-px bg-stone-200 ml-3" />
                    </View>
                    <View className="bg-amber-50/50 rounded-2xl border border-amber-100 overflow-hidden">
                      {sadaqahDonations.map((donation, index) => (
                        <View
                          key={donation.id}
                          className={`p-4 bg-white ${
                            index !== sadaqahDonations.length - 1 ? "border-b border-amber-100" : ""
                          }`}
                        >
                          <View className="flex-row items-start justify-between mb-2">
                            <View className="flex-1 flex-row items-start">
                              <Text className="text-xl mr-2.5">{getCategoryEmoji(donation.category)}</Text>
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
                            <Text className="text-amber-600 font-bold text-lg ml-2">
                              {formatCurrency(donation.amount)}
                            </Text>
                          </View>

                          <View className="flex-row items-center justify-between mt-2">
                            <View className="flex-row items-center flex-1">
                              <Calendar size={14} color="#78716C" />
                              <Text className="text-stone-500 text-xs ml-1">
                                {formatDate(donation.paidAt)}
                              </Text>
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
                  </View>
                )}
              </>
            ) : (
              /* Single filtered list */
              <View className={`rounded-2xl border overflow-hidden ${
                filter === "zakat"
                  ? "bg-emerald-50/50 border-emerald-100"
                  : "bg-amber-50/50 border-amber-100"
              }`}>
                {donations.map((donation, index) => (
                  <View
                    key={donation.id}
                    className={`p-4 bg-white ${
                      index !== donations.length - 1
                        ? `border-b ${filter === "zakat" ? "border-emerald-100" : "border-amber-100"}`
                        : ""
                    }`}
                  >
                    <View className="flex-row items-start justify-between mb-2">
                      <View className="flex-1 flex-row items-start">
                        <Text className="text-xl mr-2.5">{getCategoryEmoji(donation.category)}</Text>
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
                      <Text className={`font-bold text-lg ml-2 ${
                        filter === "zakat" ? "text-emerald-600" : "text-amber-600"
                      }`}>
                        {formatCurrency(donation.amount)}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between mt-2">
                      <View className="flex-row items-center flex-1">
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
            )}
          </View>
        ) : (
          /* Enhanced Empty State */
          <View className="items-center justify-center py-12 px-6">
            <View className="items-center mb-8">
              {/* Illustration with heart icon */}
              <View className="bg-emerald-100 rounded-full p-8 mb-6">
                <HandHeart size={64} color="#059669" strokeWidth={1.5} />
              </View>
              <Text className="text-stone-800 font-bold text-xl mb-2 text-center">
                No Donations Yet
              </Text>
              <Text className="text-stone-600 text-center leading-6 mb-1">
                Start your charitable giving journey today.
              </Text>
              <Text className="text-stone-500 text-sm text-center leading-5">
                Track your Zakat and Sadaqah contributions to maximize your impact.
              </Text>
            </View>

            {/* CTA Button */}
            <Pressable
              onPress={() => navigation.navigate("AddDonationModalScreen")}
              className="bg-emerald-600 px-8 py-4 rounded-xl active:opacity-80 flex-row items-center"
              style={{
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <Plus size={20} color="#fff" strokeWidth={2.5} />
              <Text className="text-white font-bold text-base ml-2">Add Your First Donation</Text>
            </Pressable>

            {/* Helper Text */}
            <View className="mt-8 bg-blue-50 rounded-xl p-4 border border-blue-100">
              <Text className="text-blue-800 text-xs text-center leading-5">
                💡 Tip: Recording your donations helps you stay organized and ensures you meet your annual Zakat obligations.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* FAB for quick actions */}
      <FAB
        onAddDonation={() => navigation.navigate("AddDonationModalScreen")}
        onCalculateZakat={() => navigation.navigate("ZakatTab")}
        onAskAssistant={() => setShowAssistant(true)}
        onCloseAssistant={() => setShowAssistant(false)}
        assistantOpen={showAssistant}
      />

      {/* AI Chatbot */}
      {showAssistant && <AIChatbot onClose={() => setShowAssistant(false)} />}
    </View>
  );
};

export default DonationsScreen;
