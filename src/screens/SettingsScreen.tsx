import React, { useState } from "react";
import { Text, View, ScrollView, Pressable, Switch, Alert, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Bell, Eye, EyeOff, Calendar, Download, Users, LogOut, User, RotateCcw } from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { RootStackScreenProps } from "@/navigation/types";
import { api } from "@/lib/api";
import { authClient } from "@/lib/authClient";
import type { GetSettingsResponse, GetDonationsResponse } from "@/shared/contracts";

type Props = RootStackScreenProps<"SettingsScreen">;

const SettingsScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [isExporting, setIsExporting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Get current user session
  const { data: session } = authClient.useSession();

  // Fetch settings
  const { data: settings, isLoading } = useQuery<GetSettingsResponse>({
    queryKey: ["settings"],
    queryFn: () => api.get<GetSettingsResponse>("/api/settings"),
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<GetSettingsResponse>) => {
      await api.put("/api/settings", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
  });

  const handleToggle = (key: keyof GetSettingsResponse, value: boolean | string) => {
    updateSettingsMutation.mutate({ [key]: value });
  };

  const exportDataCSV = async () => {
    try {
      setIsExporting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Fetch all donations
      const donations = await api.get<GetDonationsResponse>("/api/donations");

      // Create CSV content
      let csv = "Date,Type,Title,Amount,Currency,Recipient,Category,Notes\n";
      donations.forEach((donation) => {
        const date = new Date(donation.paidAt).toLocaleDateString();
        const notes = (donation.notes || "").replace(/,/g, ";").replace(/\n/g, " ");
        csv += `${date},${donation.type},${donation.title},${donation.amount},${donation.currency},${donation.recipient || ""},${donation.category || ""},${notes}\n`;
      });

      // Save to file
      const fileName = `zakatify_export_${new Date().toISOString().split("T")[0]}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;
      await FileSystem.writeAsStringAsync(fileUri, csv);

      // Share file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/csv",
          dialogTitle: "Export Donation Data",
          UTI: "public.comma-separated-values-text",
        });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Export Successful", `Your donation data has been exported as ${fileName}`);
    } catch (error) {
      console.error("Export error:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Export Failed", "Could not export your data. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportDataPDF = () => {
    Alert.alert(
      "PDF Export Coming Soon",
      "PDF export functionality will be available in a future update. For now, you can export your data as CSV."
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out? You'll need to sign in again to access your data.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

              // Sign out from Better Auth
              await authClient.signOut();

              // Clear all cached data
              queryClient.clear();

              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

              // The auth guard in RootNavigator will automatically redirect to login screen
              // No need to navigate manually - the session state change will trigger it
            } catch (error) {
              console.error("Logout error:", error);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Error", "Failed to log out. Please try again.");
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const handleResetWelcome = async () => {
    Alert.alert(
      "Reset Welcome Tutorial",
      "This will show the welcome tutorial again next time you restart the app. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "default",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem("@zakatify_welcome_completed");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("Success", "Welcome tutorial will show on next app restart!");
            } catch (error) {
              console.error("Reset welcome error:", error);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Error", "Failed to reset welcome tutorial.");
            }
          },
        },
      ]
    );
  };

  if (isLoading || !settings) {
    return (
      <View className="flex-1 bg-stone-50 items-center justify-center">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center border-b border-stone-200 bg-white">
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.goBack();
          }}
          className="mr-3 active:opacity-50"
        >
          <ChevronLeft size={28} color="#059669" />
        </Pressable>
        <Text className="text-2xl font-bold text-emerald-800">Settings</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        {session?.user && (
          <View className="px-6 py-4">
            <Text className="text-lg font-semibold text-stone-800 mb-3">Account</Text>

            <View className="bg-white rounded-xl border border-stone-200 mb-3">
              <View className="p-4 border-b border-stone-100">
                <View className="flex-row items-center">
                  <View className="w-12 h-12 rounded-full bg-emerald-100 items-center justify-center">
                    <User size={24} color="#059669" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="text-stone-800 font-semibold">{session.user.email}</Text>
                    <Text className="text-stone-500 text-sm">Signed in</Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={handleLogout}
                disabled={isLoggingOut}
                className="flex-row items-center justify-between p-4 active:bg-stone-50"
              >
                <View className="flex-row items-center flex-1">
                  <LogOut size={20} color="#DC2626" />
                  <Text className="ml-3 text-red-600 font-medium">Log Out</Text>
                </View>
                {isLoggingOut && <ActivityIndicator size="small" color="#DC2626" />}
              </Pressable>

              {/* Debug: Reset Welcome Tutorial */}
              <Pressable
                onPress={handleResetWelcome}
                className="flex-row items-center justify-between p-4 active:bg-stone-50 border-t border-stone-200"
              >
                <View className="flex-row items-center flex-1">
                  <RotateCcw size={20} color="#059669" />
                  <Text className="ml-3 text-emerald-600 font-medium">Reset Welcome Tutorial</Text>
                </View>
              </Pressable>
            </View>

            <View className="bg-amber-50 rounded-xl p-3 border border-amber-200">
              <Text className="text-amber-800 text-xs">
                💡 <Text className="font-semibold">Note:</Text> Logging out will clear your local session. Your data is safely stored and will be available when you sign back in.
              </Text>
            </View>
          </View>
        )}

        {/* Zakat Reminder Section */}
        <View className="px-6 py-4">
          <Text className="text-lg font-semibold text-stone-800 mb-3">Zakat Reminders</Text>

          {/* Reminder Toggle */}
          <View className="bg-white rounded-xl border border-stone-200 mb-3">
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center flex-1">
                <Bell size={20} color="#059669" />
                <View className="ml-3 flex-1">
                  <Text className="text-stone-800 font-medium">Annual Zakat Reminder</Text>
                  <Text className="text-stone-500 text-sm">Get notified when Zakat is due</Text>
                </View>
              </View>
              <Switch
                value={settings.zakatReminderEnabled}
                onValueChange={(value) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleToggle("zakatReminderEnabled", value);
                }}
                trackColor={{ false: "#D6D3D1", true: "#86EFAC" }}
                thumbColor={settings.zakatReminderEnabled ? "#059669" : "#f4f4f5"}
              />
            </View>
          </View>

          {/* Calendar Type */}
          {settings.zakatReminderEnabled && (
            <View className="bg-white rounded-xl border border-stone-200">
              <Text className="text-sm font-medium text-stone-600 px-4 pt-3 pb-2">Calendar Type</Text>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleToggle(
                    "zakatReminderCalendar",
                    settings.zakatReminderCalendar === "Hijri" ? "Gregorian" : "Hijri"
                  );
                }}
                className="flex-row items-center justify-between p-4 active:bg-stone-50"
              >
                <View className="flex-row items-center flex-1">
                  <Calendar size={20} color="#059669" />
                  <View className="ml-3">
                    <Text className="text-stone-800 font-medium">
                      {settings.zakatReminderCalendar === "Hijri" ? "Hijri Calendar" : "Gregorian Calendar"}
                    </Text>
                    <Text className="text-stone-500 text-sm">
                      {settings.zakatReminderCalendar === "Hijri"
                        ? "Islamic lunar calendar"
                        : "Standard solar calendar"}
                    </Text>
                  </View>
                </View>
                <View
                  className={`px-3 py-1 rounded-full ${
                    settings.zakatReminderCalendar === "Hijri" ? "bg-emerald-100" : "bg-blue-100"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      settings.zakatReminderCalendar === "Hijri" ? "text-emerald-700" : "text-blue-700"
                    }`}
                  >
                    {settings.zakatReminderCalendar}
                  </Text>
                </View>
              </Pressable>
            </View>
          )}
        </View>

        {/* Privacy Section */}
        <View className="px-6 py-4">
          <Text className="text-lg font-semibold text-stone-800 mb-3">Privacy</Text>

          <View className="bg-white rounded-xl border border-stone-200">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleToggle("privacyMode", settings.privacyMode === "public" ? "private" : "public");
              }}
              className="flex-row items-center justify-between p-4 active:bg-stone-50"
            >
              <View className="flex-row items-center flex-1">
                {settings.privacyMode === "public" ? (
                  <Eye size={20} color="#059669" />
                ) : (
                  <EyeOff size={20} color="#059669" />
                )}
                <View className="ml-3 flex-1">
                  <Text className="text-stone-800 font-medium">
                    {settings.privacyMode === "public" ? "Public Stats" : "Private Mode"}
                  </Text>
                  <Text className="text-stone-500 text-sm">
                    {settings.privacyMode === "public"
                      ? "Impact stats visible on dashboard"
                      : "Hide donation amounts and stats"}
                  </Text>
                </View>
              </View>
              <View
                className={`px-3 py-1 rounded-full ${
                  settings.privacyMode === "public" ? "bg-emerald-100" : "bg-amber-100"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    settings.privacyMode === "public" ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {settings.privacyMode === "public" ? "Public" : "Private"}
                </Text>
              </View>
            </Pressable>
          </View>

          <View className="mt-3 bg-blue-50 rounded-xl p-3 border border-blue-200">
            <Text className="text-blue-800 text-xs">
              💡 <Text className="font-semibold">Privacy Mode:</Text> When enabled, your donation amounts and total
              impact stats will be hidden from the dashboard. Your data remains secure and is only visible to you.
            </Text>
          </View>
        </View>

        {/* Family Profiles Section */}
        <View className="px-6 py-4">
          <Text className="text-lg font-semibold text-stone-800 mb-3">Family Profiles</Text>

          <Pressable
            onPress={() => {
              Alert.alert(
                "Multiple Profiles Coming Soon",
                "The ability to manage family member profiles will be available in a future update. This will allow you to track Zakat and Sadaqah for multiple household members."
              );
            }}
            className="bg-white rounded-xl border border-stone-200 p-4 active:bg-stone-50"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <Users size={20} color="#059669" />
                <View className="ml-3">
                  <Text className="text-stone-800 font-medium">Manage Family Profiles</Text>
                  <Text className="text-stone-500 text-sm">Track giving for household members</Text>
                </View>
              </View>
              <View className="px-3 py-1 rounded-full bg-purple-100">
                <Text className="text-xs font-semibold text-purple-700">Coming Soon</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Export Section */}
        <View className="px-6 py-4">
          <Text className="text-lg font-semibold text-stone-800 mb-3">Data Export</Text>

          {/* CSV Export */}
          <Pressable
            onPress={exportDataCSV}
            disabled={isExporting}
            className="bg-white rounded-xl border border-stone-200 mb-3 active:bg-stone-50"
          >
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center flex-1">
                <Download size={20} color="#059669" />
                <View className="ml-3 flex-1">
                  <Text className="text-stone-800 font-medium">Export as CSV</Text>
                  <Text className="text-stone-500 text-sm">Download donation history spreadsheet</Text>
                </View>
              </View>
              {isExporting && <ActivityIndicator size="small" color="#059669" />}
            </View>
          </Pressable>

          {/* PDF Export */}
          <Pressable
            onPress={exportDataPDF}
            className="bg-white rounded-xl border border-stone-200 active:bg-stone-50"
          >
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center flex-1">
                <Download size={20} color="#059669" />
                <View className="ml-3 flex-1">
                  <Text className="text-stone-800 font-medium">Export as PDF</Text>
                  <Text className="text-stone-500 text-sm">Download formatted report for taxes</Text>
                </View>
              </View>
              <View className="px-3 py-1 rounded-full bg-purple-100">
                <Text className="text-xs font-semibold text-purple-700">Coming Soon</Text>
              </View>
            </View>
          </Pressable>

          <View className="mt-3 bg-emerald-50 rounded-xl p-3 border border-emerald-200">
            <Text className="text-emerald-800 text-xs">
              💡 <Text className="font-semibold">Tax Records:</Text> Export your donation history for tax purposes or
              personal record keeping. CSV files can be opened in Excel, Google Sheets, or any spreadsheet app.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
