import React, { useState } from "react";
import { Text, View, ScrollView, Pressable, ActivityIndicator, Modal, Image, Alert, TextInput, Platform } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Heart, TrendingUp, Calendar, Plus, LogIn, ExternalLink, Calculator, Target, Building2, ArrowUpRight, CheckCircle2, ShieldCheck, Edit2, Trash2, X, Save, Repeat } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { differenceInDays, format } from "date-fns";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";

import { api } from "@/lib/api";
import type { GetDashboardResponse, UpdateGoalRequest } from "@/shared/contracts";
import type { BottomTabScreenProps } from "@/navigation/types";
import { AIChatbot } from "@/components/AIChatbot";
import { FAB } from "@/components/FAB";
import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { HadithBanner } from "@/components/HadithBanner";
import { GoalForm } from "@/components/GoalForm";

type Props = BottomTabScreenProps<"HomeTab">;

const HomeScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [showAssistant, setShowAssistant] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editingEndDate, setEditingEndDate] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedEndDate, setSelectedEndDate] = useState(new Date());

  // Get current year for display
  const currentYear = new Date().getFullYear();

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.get<GetDashboardResponse>("/api/dashboard"),
    retry: false, // Don't retry on auth errors
  });

  // Fetch goals to get IDs
  const { data: goals } = useQuery<any[]>({
    queryKey: ["goals"],
    queryFn: () => api.get("/api/goals"),
    retry: false,
  });

  // Update goal mutation
  const updateGoalMutation = useMutation({
    mutationFn: ({ goalId, updates }: { goalId: string; updates: UpdateGoalRequest }) =>
      api.patch(`/api/goals/${goalId}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEditingGoalId(null);
      setEditAmount("");
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to update goal");
    },
  });

  // Delete goal mutation
  const deleteGoalMutation = useMutation({
    mutationFn: (goalId: string) => api.delete(`/api/goals/${goalId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to delete goal");
    },
  });

  const handleEditGoal = (goalId: string, currentAmount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingGoalId(goalId);
    setEditAmount(currentAmount.toString());
  };

  const handleSaveGoal = (goalId: string) => {
    const newAmount = parseFloat(editAmount);
    if (isNaN(newAmount) || newAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateGoalMutation.mutate({
      goalId,
      updates: { targetAmt: newAmount },
    });
  };

  const handleDeleteGoal = (goalId: string, goalName: string) => {
    Alert.alert(
      "Delete Goal",
      `Are you sure you want to delete "${goalName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            deleteGoalMutation.mutate(goalId);
          },
        },
      ]
    );
  };

  const handleEditEndDate = (currentEndDate: string | null) => {
    if (currentEndDate) {
      setSelectedEndDate(new Date(currentEndDate));
    } else {
      // Default to end of current year
      setSelectedEndDate(new Date(currentYear, 11, 31));
    }
    setEditingEndDate(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSaveEndDate = (goalId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateGoalMutation.mutate({
      goalId,
      updates: { endDate: selectedEndDate.toISOString() },
    });
    setEditingEndDate(false);
    setShowDatePicker(false);
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (date) {
      setSelectedEndDate(date);
    }
  };

  // Get goal IDs and end date
  const zakatGoal = goals?.find((g: any) => g.type === "zakat" && g.period === "annual");
  const zakatGoalId = zakatGoal?.id;
  const zakatGoalEndDate = zakatGoal?.endDate;
  const sadaqahGoalId = goals?.find((g: any) => g.type === "sadaqah" && g.period === "monthly")?.id;

  // Check if error is authentication-related
  const isAuthError = error?.message?.includes("401") || error?.message?.includes("Unauthorized");

  // Calculate days until Zakat due date
  const daysUntilZakat = data?.annualZakat?.dueDate
    ? differenceInDays(new Date(data.annualZakat.dueDate), new Date())
    : null;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-stone-50">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="mt-4 text-stone-600">Loading your dashboard...</Text>
      </View>
    );
  }

  // Show login prompt if user is not authenticated
  if (isAuthError) {
    return (
      <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
        <View className="flex-1 items-center justify-center px-6">
          <View className="items-center mb-8">
            <Text className="text-4xl font-bold text-emerald-800 mb-2">Zakat & Sadaqah</Text>
            <Text className="text-4xl font-bold text-emerald-800 mb-4">Tracker</Text>
            <Text className="text-stone-600 text-center">
              Track your charitable giving journey
            </Text>
          </View>

          <View className="w-full max-w-sm mb-6">
            <View className="bg-white rounded-2xl p-6 border border-stone-200 mb-4">
              <View className="flex-row items-center mb-4">
                <View className="bg-emerald-100 p-3 rounded-full">
                  <TrendingUp size={24} color="#059669" />
                </View>
                <Text className="ml-3 text-stone-800 font-semibold flex-1">
                  Calculate Your Zakat
                </Text>
              </View>
              <Text className="text-stone-600 text-sm">
                Smart calculator based on your assets and nisab thresholds
              </Text>
            </View>

            <View className="bg-white rounded-2xl p-6 border border-stone-200 mb-4">
              <View className="flex-row items-center mb-4">
                <View className="bg-amber-100 p-3 rounded-full">
                  <Heart size={24} color="#F59E0B" />
                </View>
                <Text className="ml-3 text-stone-800 font-semibold flex-1">
                  Track Donations
                </Text>
              </View>
              <Text className="text-stone-600 text-sm">
                Record and manage all your Zakat and Sadaqah giving
              </Text>
            </View>

            <View className="bg-white rounded-2xl p-6 border border-stone-200">
              <View className="flex-row items-center mb-4">
                <View className="bg-emerald-100 p-3 rounded-full">
                  <Calendar size={24} color="#059669" />
                </View>
                <Text className="ml-3 text-stone-800 font-semibold flex-1">
                  Set Goals
                </Text>
              </View>
              <Text className="text-stone-600 text-sm">
                Annual Zakat and monthly Sadaqah goal tracking
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate("LoginModalScreen")}
            className="bg-emerald-600 py-4 px-8 rounded-2xl flex-row items-center justify-center active:opacity-80"
            style={{
              shadowColor: "#059669",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
            }}
          >
            <LogIn size={24} color="#fff" />
            <Text className="text-white font-bold text-lg ml-2">Sign In to Get Started</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Show generic error if it's not an auth error
  if (error && !isAuthError) {
    return (
      <View className="flex-1 items-center justify-center bg-stone-50 p-6">
        <Text className="text-lg font-semibold text-red-600 mb-2">Error Loading Dashboard</Text>
        <Text className="text-center text-stone-600">{error.message}</Text>
      </View>
    );
  }

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Not set";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* Header */}
        <View className="px-6 py-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-3xl font-bold text-emerald-800">Assalamu Alaikum</Text>
            <Image
              source={require("../../assets/image-1761845915.png")}
              style={{ width: 50, height: 50 }}
              resizeMode="contain"
            />
          </View>
          <View className="flex-row items-center mt-2">
            <Text className="text-stone-600">Track your giving journey</Text>
            {daysUntilZakat !== null && daysUntilZakat >= 0 && (
              <View className="ml-3 bg-emerald-100 px-3 py-1 rounded-full">
                <Text className="text-emerald-700 text-xs font-semibold">
                  Next Zakat: {daysUntilZakat} {daysUntilZakat === 1 ? "day" : "days"}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Hadith Banner */}
        <HadithBanner />

        {/* Annual Zakat Card */}
        {data?.annualZakat ? (
          <View className="mx-6 mb-4">
            <LinearGradient
              colors={["#059669", "#047857"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 20,
                padding: 20,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-white/80 text-sm font-medium">DONATION GOAL FOR {currentYear}</Text>
                <View className="flex-row items-center gap-2">
                  {zakatGoalId && data.annualZakat && (
                    <>
                      <Pressable
                        onPress={() => handleEditGoal(zakatGoalId, data.annualZakat!.due)}
                        className="p-1.5 bg-white/20 rounded-lg active:opacity-70"
                      >
                        <Edit2 size={16} color="#fff" />
                      </Pressable>
                      <Pressable
                        onPress={() => handleDeleteGoal(zakatGoalId, `Donation Goal for ${currentYear}`)}
                        className="p-1.5 bg-white/20 rounded-lg active:opacity-70"
                      >
                        <Trash2 size={16} color="#fff" />
                      </Pressable>
                    </>
                  )}
                </View>
              </View>

              {editingGoalId === zakatGoalId ? (
                <View className="mb-4">
                  <Text className="text-white/70 text-sm mb-2">Edit Goal Amount</Text>
                  <View className="flex-row items-center gap-2">
                    <View className="flex-1 flex-row items-center bg-white/20 rounded-xl px-4 py-3">
                      <Text className="text-white text-lg mr-2">$</Text>
                      <TextInput
                        value={editAmount}
                        onChangeText={setEditAmount}
                        keyboardType="decimal-pad"
                        className="flex-1 text-white text-lg"
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        placeholder="0.00"
                        cursorColor="#fff"
                      />
                    </View>
                    <Pressable
                      onPress={() => handleSaveGoal(zakatGoalId)}
                      disabled={updateGoalMutation.isPending}
                      className="bg-white/30 p-3 rounded-xl active:opacity-70"
                    >
                      {updateGoalMutation.isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Save size={20} color="#fff" />
                      )}
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setEditingGoalId(null);
                        setEditAmount("");
                      }}
                      className="bg-white/20 p-3 rounded-xl active:opacity-70"
                    >
                      <X size={20} color="#fff" />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <Text className="text-white text-4xl font-bold mb-1">
                    {formatCurrency(data.annualZakat.remaining)}
                  </Text>
                  <Text className="text-white/70 text-sm mb-4">remaining to pay</Text>
                </>
              )}

              <View className="bg-white/20 h-2 rounded-full overflow-hidden mb-3">
                <View
                  className="bg-white h-full rounded-full"
                  style={{
                    width: `${Math.min((data.annualZakat.paid / data.annualZakat.due) * 100, 100)}%`,
                  }}
                />
              </View>

              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-white/70 text-xs">Paid</Text>
                  <Text className="text-white font-semibold">{formatCurrency(data.annualZakat.paid)}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-white/70 text-xs">Goal End Date</Text>
                  {editingEndDate && zakatGoalId ? (
                    <Pressable
                      onPress={() => setShowDatePicker(true)}
                      className="bg-white/20 px-3 py-1.5 rounded-lg active:opacity-70 flex-row items-center"
                    >
                      <Text className="text-white font-semibold text-xs mr-1">
                        {format(selectedEndDate, "MMM d, yyyy")}
                      </Text>
                      <Calendar size={12} color="#fff" />
                    </Pressable>
                  ) : (
                    <Text className="text-white font-semibold">
                      {zakatGoalEndDate ? format(new Date(zakatGoalEndDate), "MMM d, yyyy") : `Dec 31, ${currentYear}`}
                    </Text>
                  )}
                </View>
              </View>

              {/* End Date Edit Controls */}
              {zakatGoalId && (
                <View className="mt-3 pt-3 border-t border-white/20">
                  {editingEndDate ? (
                    <View className="flex-row items-center gap-2">
                      <Text className="text-white/70 text-xs flex-1">Editing goal end date</Text>
                      <Pressable
                        onPress={() => handleSaveEndDate(zakatGoalId)}
                        disabled={updateGoalMutation.isPending}
                        className="bg-white/30 px-3 py-1.5 rounded-lg active:opacity-70 flex-row items-center"
                      >
                        {updateGoalMutation.isPending ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <>
                            <Save size={12} color="#fff" />
                            <Text className="text-white text-xs font-semibold ml-1">Save</Text>
                          </>
                        )}
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setEditingEndDate(false);
                          setShowDatePicker(false);
                        }}
                        className="bg-white/20 px-3 py-1.5 rounded-lg active:opacity-70"
                      >
                        <X size={12} color="#fff" />
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => handleEditEndDate(zakatGoalEndDate)}
                      className="flex-row items-center justify-center active:opacity-70"
                    >
                      <Calendar size={12} color="#fff" opacity={0.7} />
                      <Text className="text-white/70 text-xs ml-1">Change end date</Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* Date Picker Modal */}
              {showDatePicker && zakatGoalId && (
                <DateTimePicker
                  value={selectedEndDate}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </LinearGradient>
          </View>
        ) : (
          <View className="mx-6 mb-4">
            <View className="bg-white rounded-2xl p-6 border border-stone-200">
              <View className="flex-row items-center mb-2">
                <View className="bg-emerald-100 rounded-lg p-2 mr-3">
                  <Target size={20} color="#059669" />
                </View>
                <Text className="text-stone-800 font-semibold flex-1">Set Your Donation Goal</Text>
              </View>
              <Text className="text-stone-600 text-sm mb-4">
                Track your annual donation obligation and monitor your progress throughout the year.
              </Text>
              <View className="gap-3">
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowGoalForm(true);
                  }}
                  className="bg-emerald-600 py-3 rounded-xl active:opacity-80"
                  style={{
                    shadowColor: "#059669",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 2,
                  }}
                >
                  <Text className="text-white text-center font-bold">Create Goal Now</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    navigation.navigate("ZakatTab");
                  }}
                  className="bg-stone-100 py-3 rounded-xl active:opacity-80"
                >
                  <Text className="text-stone-700 text-center font-semibold">Calculate Zakat First</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* Monthly Sadaqah Card */}
        {data?.monthlySadaqah ? (
          <View className="mx-6 mb-4">
            <View
              className="bg-white rounded-2xl p-5"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-stone-800 font-semibold text-base">Monthly Sadaqah</Text>
                <View className="flex-row items-center gap-2">
                  {sadaqahGoalId && data.monthlySadaqah && (
                    <>
                      <Pressable
                        onPress={() => handleEditGoal(sadaqahGoalId, data.monthlySadaqah!.target)}
                        className="p-1.5 bg-stone-100 rounded-lg active:opacity-70"
                      >
                        <Edit2 size={14} color="#78716C" />
                      </Pressable>
                      <Pressable
                        onPress={() => handleDeleteGoal(sadaqahGoalId, "Monthly Sadaqah Goal")}
                        className="p-1.5 bg-stone-100 rounded-lg active:opacity-70"
                      >
                        <Trash2 size={14} color="#DC2626" />
                      </Pressable>
                    </>
                  )}
                </View>
              </View>

              {editingGoalId === sadaqahGoalId ? (
                <View className="mb-3">
                  <Text className="text-stone-600 text-sm mb-2">Edit Monthly Target</Text>
                  <View className="flex-row items-center gap-2">
                    <View className="flex-1 flex-row items-center bg-stone-100 rounded-xl px-4 py-3">
                      <Text className="text-stone-600 text-base mr-2">$</Text>
                      <TextInput
                        value={editAmount}
                        onChangeText={setEditAmount}
                        keyboardType="decimal-pad"
                        className="flex-1 text-stone-800 text-base"
                        placeholderTextColor="#A8A29E"
                        placeholder="0.00"
                        cursorColor="#059669"
                      />
                    </View>
                    <Pressable
                      onPress={() => handleSaveGoal(sadaqahGoalId)}
                      disabled={updateGoalMutation.isPending}
                      className="bg-emerald-600 p-3 rounded-xl active:opacity-70"
                    >
                      {updateGoalMutation.isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Save size={18} color="#fff" />
                      )}
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setEditingGoalId(null);
                        setEditAmount("");
                      }}
                      className="bg-stone-200 p-3 rounded-xl active:opacity-70"
                    >
                      <X size={18} color="#78716C" />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <View className="flex-row items-end mb-3">
                    <Text className="text-stone-900 text-3xl font-bold">{formatCurrency(data.monthlySadaqah.current)}</Text>
                    <Text className="text-stone-500 text-sm mb-1 ml-2">
                      / {formatCurrency(data.monthlySadaqah.target)}
                    </Text>
                  </View>
                </>
              )}

              <View className="bg-stone-100 h-3 rounded-full overflow-hidden">
                <View
                  className="bg-amber-500 h-full rounded-full"
                  style={{
                    width: `${Math.min(data.monthlySadaqah.percentage, 100)}%`,
                  }}
                />
              </View>

              <Text className="text-stone-600 text-xs mt-2">{data.monthlySadaqah.percentage.toFixed(0)}% complete</Text>
            </View>
          </View>
        ) : null}

        {/* Regular Donations Goal Card (smaller) */}
        <View className="mx-6 mb-4">
          <View className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-200">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <View className="flex-row items-center mb-2">
                  <View className="bg-purple-100 p-2 rounded-lg mr-2">
                    <Repeat size={16} color="#9333EA" />
                  </View>
                  <Text className="text-stone-800 font-semibold text-sm">Regular Donations</Text>
                </View>
                <Text className="text-stone-600 text-xs">
                  Build a consistent giving habit with recurring donations
                </Text>
              </View>
              <Pressable
                onPress={() => Alert.alert(
                  "Coming Soon",
                  "Regular donations goal tracking will be available in a future update. Set up automatic recurring donations to maintain consistent charitable giving."
                )}
                className="bg-purple-600 px-4 py-2 rounded-lg active:opacity-80"
              >
                <Text className="text-white text-xs font-semibold">Set Up</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Impact Stats */}
        <View className="mx-6 mb-4">
          <View className="flex-row items-center mb-3">
            <View className="bg-emerald-100 rounded-lg p-2 mr-2">
              <TrendingUp size={18} color="#059669" />
            </View>
            <Text className="text-stone-800 font-bold text-lg">Your Impact</Text>
          </View>
          <View className="flex-row gap-3">
            <View className="flex-1 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <View className="flex-row items-center justify-between mb-2">
                <TrendingUp size={20} color="#059669" />
                <ArrowUpRight size={16} color="#059669" />
              </View>
              <Text className="text-emerald-900 text-2xl font-bold">
                {formatCurrency(data?.totalImpact.totalDonated || 0)}
              </Text>
              <Text className="text-emerald-700 text-xs mt-1 mb-2">Total Given</Text>
              {data?.annualZakat && (
                <View className="mt-2 pt-2 border-t border-emerald-200">
                  <Text className="text-emerald-600 text-xs">
                    {formatCurrency(data.annualZakat.paid)} of {formatCurrency(data.annualZakat.due)} annual goal
                  </Text>
                  <View className="bg-emerald-200 h-1.5 rounded-full overflow-hidden mt-1">
                    <View
                      className="bg-emerald-600 h-full rounded-full"
                      style={{
                        width: `${Math.min((data.annualZakat.paid / data.annualZakat.due) * 100, 100)}%`,
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
            <View className="flex-1 bg-amber-50 rounded-xl p-4 border border-amber-100">
              <View className="flex-row items-center justify-between mb-2">
                <Heart size={20} color="#F59E0B" />
                <CheckCircle2 size={16} color="#F59E0B" />
              </View>
              <Text className="text-amber-900 text-2xl font-bold">{data?.totalImpact.donationCount || 0}</Text>
              <Text className="text-amber-700 text-xs mt-1 mb-2">Donations</Text>
              {data?.monthlySadaqah && (
                <View className="mt-2 pt-2 border-t border-amber-200">
                  <Text className="text-amber-600 text-xs">
                    {formatCurrency(data.monthlySadaqah.current)} of {formatCurrency(data.monthlySadaqah.target)} monthly
                  </Text>
                  <View className="bg-amber-200 h-1.5 rounded-full overflow-hidden mt-1">
                    <View
                      className="bg-amber-600 h-full rounded-full"
                      style={{
                        width: `${Math.min(data.monthlySadaqah.percentage, 100)}%`,
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Zakat Organizations */}
        <View className="mx-6 mb-4">
          <View className="flex-row items-center mb-3">
            <View className="bg-blue-100 rounded-lg p-2 mr-2">
              <Building2 size={18} color="#0EA5E9" />
            </View>
            <Text className="text-stone-800 font-bold text-lg">Trusted Zakat Organizations</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            <Pressable
              onPress={() => {
                // Open Islamic Relief
                import('expo-linking').then((Linking) => {
                  Linking.openURL('https://www.islamic-relief.org/');
                });
              }}
              className="bg-white rounded-2xl p-4 border border-stone-200 active:opacity-70"
              style={{
                width: 140,
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <View className="relative">
                <LinearGradient
                  colors={['#059669', '#047857']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <Text className="text-white font-bold text-xl">IR</Text>
                </LinearGradient>
                <View className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-1">
                  <ShieldCheck size={14} color="#fff" strokeWidth={2.5} />
                </View>
              </View>
              <Text className="text-stone-800 font-semibold text-sm mb-1">Islamic Relief</Text>
              <Text className="text-stone-500 text-xs mb-2">Global charity</Text>
              <View className="flex-row items-center">
                <ExternalLink size={12} color="#059669" />
                <Text className="text-emerald-600 text-xs ml-1 font-medium">Visit site</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                import('expo-linking').then((Linking) => {
                  Linking.openURL('https://www.hidaya.org/');
                });
              }}
              className="bg-white rounded-2xl p-4 border border-stone-200 active:opacity-70"
              style={{
                width: 140,
                shadowColor: "#3B82F6",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <LinearGradient
                colors={['#3B82F6', '#2563EB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Text className="text-white font-bold text-xl">HF</Text>
              </LinearGradient>
              <Text className="text-stone-800 font-semibold text-sm mb-1">Hidayah Foundation</Text>
              <Text className="text-stone-500 text-xs mb-2">Education focus</Text>
              <View className="flex-row items-center">
                <ExternalLink size={12} color="#3B82F6" />
                <Text className="text-blue-500 text-xs ml-1 font-medium">Visit site</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                import('expo-linking').then((Linking) => {
                  Linking.openURL('https://www.mytennights.com/?fbclid=PAZnRzaANwfAhleHRuA2FlbQIxMQABp8rS2jwlz_kjrQI09WtsRN_UhNL1esHiiphu5dldmvJyT8KOLuzYX2ZuZvqa_aem_4c4fkgAxu4A_Q_K3tIeTSA');
                });
              }}
              className="bg-white rounded-2xl p-4 border border-stone-200 active:opacity-70"
              style={{
                width: 140,
                shadowColor: "#8B5CF6",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Text className="text-white font-bold text-xl">M10</Text>
              </LinearGradient>
              <Text className="text-stone-800 font-semibold text-sm mb-1">MyTenNights</Text>
              <Text className="text-stone-500 text-xs mb-2">Ramadan giving</Text>
              <View className="flex-row items-center">
                <ExternalLink size={12} color="#8B5CF6" />
                <Text className="text-violet-500 text-xs ml-1 font-medium">Visit site</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                import('expo-linking').then((Linking) => {
                  Linking.openURL('https://www.zakat.org/');
                });
              }}
              className="bg-white rounded-2xl p-4 border border-stone-200 active:opacity-70"
              style={{
                width: 140,
                shadowColor: "#F59E0B",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Text className="text-white font-bold text-xl">ZF</Text>
              </LinearGradient>
              <Text className="text-stone-800 font-semibold text-sm mb-1">Zakat Foundation</Text>
              <Text className="text-stone-500 text-xs mb-2">America-based</Text>
              <View className="flex-row items-center">
                <ExternalLink size={12} color="#F59E0B" />
                <Text className="text-amber-500 text-xs ml-1 font-medium">Visit site</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                import('expo-linking').then((Linking) => {
                  Linking.openURL('https://www.muslimglobalrelief.org/');
                });
              }}
              className="bg-white rounded-2xl p-4 border border-stone-200 active:opacity-70"
              style={{
                width: 140,
                shadowColor: "#10B981",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Text className="text-white font-bold text-xl">MGR</Text>
              </LinearGradient>
              <Text className="text-stone-800 font-semibold text-sm mb-1">Muslim Global Relief</Text>
              <Text className="text-stone-500 text-xs mb-2">Crisis relief</Text>
              <View className="flex-row items-center">
                <ExternalLink size={12} color="#10B981" />
                <Text className="text-emerald-500 text-xs ml-1 font-medium">Visit site</Text>
              </View>
            </Pressable>
          </ScrollView>
        </View>

        {/* Recent Donations */}
        {data?.recentDonations && data.recentDonations.length > 0 ? (
          <View className="mx-6 mb-6">
            <Text className="text-stone-800 font-bold text-lg mb-3">Recent Donations</Text>
            <View className="bg-white rounded-2xl overflow-hidden border border-stone-200">
              {data.recentDonations.map((donation, index) => (
                <View
                  key={donation.id}
                  className={`p-4 flex-row justify-between items-center ${
                    index !== data.recentDonations.length - 1 ? "border-b border-stone-100" : ""
                  }`}
                >
                  <View className="flex-1">
                    <Text className="text-stone-800 font-medium">{donation.title}</Text>
                    <Text className="text-stone-500 text-xs mt-1">
                      {formatDate(donation.paidAt)} • {donation.type === "zakat" ? "Zakat" : "Sadaqah"}
                    </Text>
                  </View>
                  <Text className="text-emerald-600 font-bold">{formatCurrency(donation.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Add Donation Button */}
        <View className="mx-6 mb-8">
          <Pressable
            onPress={() => navigation.navigate("AddDonationModalScreen")}
            className="bg-emerald-600 py-4 rounded-2xl flex-row items-center justify-center active:opacity-80"
            style={{
              shadowColor: "#059669",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
            }}
          >
            <Plus size={24} color="#fff" />
            <Text className="text-white font-bold text-lg ml-2">Add Donation</Text>
          </Pressable>
        </View>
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
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }}
          prefillType="zakat"
          lockType={true}
          customTypeLabel="Donation Goal"
        />
      </Modal>
    </View>
  );
};

export default HomeScreen;
