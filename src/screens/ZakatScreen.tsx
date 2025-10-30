import React, { useState } from "react";
import {
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Switch,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Calculator,
  Plus,
  Trash2,
  DollarSign,
  TrendingUp,
  Settings,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  PieChart,
  Save,
  Repeat,
  X,
  Calendar,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { api } from "@/lib/api";
import type { BottomTabScreenProps } from "@/navigation/types";
import type {
  GetAssetsResponse,
  GetSettingsResponse,
  CreateAssetRequest,
  CalculateZakatResponse,
  AssetType,
  CreateGoalRequest,
  CreateGoalResponse,
  CreateDonationRequest,
} from "@/shared/contracts";
import { AIChatbot } from "@/components/AIChatbot";
import { FAB } from "@/components/FAB";
import { Accordion } from "@/components/Accordion";
import { DebtForm } from "@/components/DebtForm";
import { ZakatBreakdownChart } from "@/components/ZakatBreakdownChart";

type Props = BottomTabScreenProps<"ZakatTab">;

const ASSET_TYPES = [
  { value: "cash", label: "Cash & Bank Accounts", icon: "💵" },
  { value: "investments", label: "Investments & Stocks", icon: "📈" },
  { value: "crypto", label: "Cryptocurrency", icon: "₿" },
  { value: "business", label: "Business Inventory", icon: "🏪" },
  { value: "gold", label: "Gold", icon: "🥇", unit: "grams" },
  { value: "silver", label: "Silver", icon: "🥈", unit: "grams" },
  { value: "receivables", label: "Money Owed to You", icon: "📝" },
] as const;

const ZakatScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [showAddAsset, setShowAddAsset] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showDebtForm, setShowDebtForm] = useState(false);
  const [showCurrencyConverter, setShowCurrencyConverter] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [newAsset, setNewAsset] = useState<Partial<CreateAssetRequest>>({
    type: "cash",
    label: "",
    quantity: 0,
    unitPrice: 1,
    currency: "USD",
    isZakatable: true,
  });
  const [liabilities, setLiabilities] = useState("0");
  const [calculationResult, setCalculationResult] = useState<CalculateZakatResponse | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [paymentDonation, setPaymentDonation] = useState<Partial<CreateDonationRequest>>({
    type: "zakat",
    title: "",
    amount: 0,
    currency: "USD",
    paidAt: new Date().toISOString(),
    recipient: "",
    category: "general",
    notes: "",
    isVerifiedZakat: true,
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [fetchingGoldPrice, setFetchingGoldPrice] = useState(false);
  const [goldPriceError, setGoldPriceError] = useState<string | null>(null);

  // Fetch user assets
  const { data: assets, isLoading: assetsLoading } = useQuery({
    queryKey: ["assets"],
    queryFn: () => api.get<GetAssetsResponse>("/api/assets"),
    retry: false,
  });

  // Fetch user settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<GetSettingsResponse>("/api/settings"),
    retry: false,
  });

  // Add asset mutation
  const addAssetMutation = useMutation({
    mutationFn: (asset: CreateAssetRequest) => api.post("/api/assets", asset),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      setShowAddAsset(false);
      setNewAsset({
        type: "cash",
        label: "",
        quantity: 0,
        unitPrice: 1,
        currency: "USD",
        isZakatable: true,
      });
    },
  });

  // Delete asset mutation
  const deleteAssetMutation = useMutation({
    mutationFn: (assetId: string) => api.delete(`/api/assets/${assetId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    },
  });

  // Calculate Zakat mutation
  const calculateMutation = useMutation({
    mutationFn: (liabilitiesNow: number) =>
      api.post<CalculateZakatResponse>("/api/zakat/calculate", { liabilitiesNow }),
    onSuccess: (data) => {
      setCalculationResult(data);
    },
    onError: (error: any) => {
      Alert.alert("Calculation Error", error.message);
    },
  });

  // Create Goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goal: CreateGoalRequest) =>
      api.post<CreateGoalResponse>("/api/goals", goal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Goal Created",
        "Your annual Zakat goal has been created successfully!",
        [{ text: "OK" }]
      );
      setIsSavingGoal(false);
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to create goal");
      setIsSavingGoal(false);
    },
  });

  // Create Donation mutation
  const createDonationMutation = useMutation({
    mutationFn: (data: CreateDonationRequest) => api.post("/api/donations", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Payment Recorded",
        "Your Zakat payment has been recorded successfully!",
        [{ text: "OK" }]
      );
      setShowPaymentModal(false);
      // Reset the form
      setPaymentDonation({
        type: "zakat",
        title: "",
        amount: 0,
        currency: "USD",
        paidAt: new Date().toISOString(),
        recipient: "",
        category: "general",
        notes: "",
        isVerifiedZakat: true,
      });
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to record payment");
    },
  });

  const handleAddAsset = () => {
    if (!newAsset.label) {
      Alert.alert("Missing Information", "Please enter a name for this asset");
      return;
    }
    if (!newAsset.quantity || newAsset.quantity <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }

    addAssetMutation.mutate(newAsset as CreateAssetRequest);
  };

  const handleCalculate = () => {
    if (!assets || assets.length === 0) {
      Alert.alert("No Assets", "Please add at least one asset to calculate Zakat");
      return;
    }

    const liabilitiesNow = parseFloat(liabilities) || 0;
    calculateMutation.mutate(liabilitiesNow);
  };

  const handleSaveAsGoal = () => {
    if (!calculationResult || !calculationResult.isEligible) {
      Alert.alert(
        "Cannot Create Goal",
        "You can only create a Zakat goal if your wealth has reached nisab threshold."
      );
      return;
    }

    setIsSavingGoal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Calculate dates
    const today = new Date();
    const nextYear = new Date(today);
    nextYear.setFullYear(today.getFullYear() + 1);

    const goalData: CreateGoalRequest = {
      name: "Annual Zakat Obligation",
      type: "zakat",
      period: "annual",
      startDate: today.toISOString(),
      endDate: nextYear.toISOString(),
      targetAmt: calculationResult.zakatDue,
      currency: "USD",
    };

    createGoalMutation.mutate(goalData);
  };

  const handleDebtFormSuccess = (newDebtAmount: number) => {
    setLiabilities(newDebtAmount.toString());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleOpenPaymentModal = () => {
    if (!calculationResult) return;

    // Pre-fill the payment form with calculation data
    setPaymentDonation({
      type: "zakat",
      title: "Zakat Payment",
      amount: calculationResult.remaining,
      currency: "USD",
      paidAt: new Date().toISOString(),
      recipient: "",
      category: "general",
      notes: `Zakat payment based on calculation: Zakatable wealth of ${formatCurrency(calculationResult.zakatableBase)}`,
      isVerifiedZakat: true,
    });

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowPaymentModal(true);
  };

  const handleSubmitPayment = () => {
    if (!paymentDonation.title?.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert("Missing Information", "Please enter a title for this payment");
      return;
    }
    if (!paymentDonation.amount || paymentDonation.amount <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createDonationMutation.mutate(paymentDonation as CreateDonationRequest);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      setPaymentDonation({ ...paymentDonation, paidAt: selectedDate.toISOString() });
    }
  };

  // Fetch live gold price when gold asset type is selected
  React.useEffect(() => {
    const fetchGoldPrice = async () => {
      if (newAsset.type === "gold" && showAddAsset) {
        setFetchingGoldPrice(true);
        setGoldPriceError(null);

        try {
          // Using Gold Price API (goldapi.io) - Free tier allows 100 requests/month
          // Alternative: metals.live or goldprice.org
          const response = await fetch("https://www.goldapi.io/api/XAU/USD", {
            headers: {
              "x-access-token": "goldapi-demo", // Demo key for testing
              "Content-Type": "application/json",
            },
          });

          if (!response.ok) {
            // Fallback to a simpler API if goldapi fails
            const fallbackResponse = await fetch("https://api.metals.live/v1/spot/gold");
            if (fallbackResponse.ok) {
              const fallbackData = await fallbackResponse.json();
              // metals.live returns price per troy ounce, convert to price per gram
              // 1 troy ounce = 31.1035 grams
              const pricePerGram = fallbackData.price / 31.1035;
              setNewAsset({ ...newAsset, unitPrice: parseFloat(pricePerGram.toFixed(2)) });
            } else {
              throw new Error("Unable to fetch gold price");
            }
          } else {
            const data = await response.json();
            // goldapi returns price per troy ounce, convert to price per gram
            const pricePerGram = data.price / 31.1035;
            setNewAsset({ ...newAsset, unitPrice: parseFloat(pricePerGram.toFixed(2)) });
          }
        } catch (error) {
          console.error("Error fetching gold price:", error);
          setGoldPriceError("Unable to fetch live gold price. Using default value.");
          // Set a reasonable default price (approximate current gold price per gram in USD)
          setNewAsset({ ...newAsset, unitPrice: 65.0 });
        } finally {
          setFetchingGoldPrice(false);
        }
      }
    };

    fetchGoldPrice();
  }, [newAsset.type, showAddAsset]);

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getAssetTypeInfo = (type: string) => {
    return ASSET_TYPES.find((t) => t.value === type) || ASSET_TYPES[0];
  };

  const isAuthError =
    assetsLoading === false &&
    !assets &&
    (settingsLoading === false && !settings);

  if (isAuthError) {
    return (
      <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
        <View className="flex-1 items-center justify-center px-6">
          <Calculator size={64} color="#059669" />
          <Text className="text-2xl font-bold text-stone-800 mt-6 mb-2">Zakat Calculator</Text>
          <Text className="text-center text-stone-600 mb-6">
            Sign in to calculate your Zakat obligation and manage your assets
          </Text>
          <Pressable
            onPress={() => navigation.navigate("LoginModalScreen")}
            className="bg-emerald-600 py-3 px-6 rounded-xl active:opacity-80"
          >
            <Text className="text-white font-semibold">Sign In</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (assetsLoading || settingsLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-stone-50">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="mt-4 text-stone-600">Loading calculator...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* Header */}
        <View className="px-6 py-6">
          <Text className="text-3xl font-bold text-emerald-800">Zakat Calculator</Text>
          <Text className="text-stone-600 mt-1">Calculate your annual obligation</Text>
        </View>

        {/* Settings Card */}
        {settings && (
          <View className="mx-6 mb-4">
            <View className="bg-white rounded-2xl p-5 border border-stone-200">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-stone-800 font-semibold">Nisab Settings</Text>
                <Settings size={20} color="#059669" />
              </View>
              <View className="bg-stone-50 rounded-xl p-4">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-stone-600 text-sm">Benchmark:</Text>
                  <Text className="text-stone-900 font-semibold">
                    {settings.nisabBenchmark} Standard
                  </Text>
                </View>
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-stone-600 text-sm">Gold Price (per gram):</Text>
                  <Text className="text-stone-900 font-semibold">
                    ${settings.nisabGoldPrice.toFixed(2)}
                  </Text>
                </View>
                {settings.nisabBenchmark === "Silver" && (
                  <View className="flex-row justify-between items-center">
                    <Text className="text-stone-600 text-sm">Silver Price (per gram):</Text>
                    <Text className="text-stone-900 font-semibold">
                      ${settings.nisabSilverPrice.toFixed(2)}
                    </Text>
                  </View>
                )}
              </View>
              <Text className="text-stone-500 text-xs mt-3">
                Using {settings.nisabBenchmark === "Gold" ? "87.48g of gold" : "612.36g of silver"} as
                nisab threshold
              </Text>
            </View>
          </View>
        )}

        {/* Assets Section */}
        <View className="mx-6 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-stone-800 font-bold text-lg">Your Assets</Text>
            <Pressable
              onPress={() => setShowAddAsset(true)}
              className="flex-row items-center bg-emerald-600 px-4 py-2 rounded-xl active:opacity-80"
            >
              <Plus size={16} color="#fff" />
              <Text className="text-white font-semibold ml-1">Add Asset</Text>
            </Pressable>
          </View>

          {/* Asset Breakdown Chart */}
          {assets && assets.length > 0 && (
            <View className="mb-4">
              <ZakatBreakdownChart breakdown={assets} />
            </View>
          )}

          {assets && assets.length > 0 ? (
            <View className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              {assets.map((asset, index) => {
                const typeInfo = getAssetTypeInfo(asset.type);
                return (
                  <View
                    key={asset.id}
                    className={`p-4 flex-row items-center ${
                      index !== assets.length - 1 ? "border-b border-stone-100" : ""
                    }`}
                  >
                    <Text className="text-2xl mr-3">{typeInfo.icon}</Text>
                    <View className="flex-1">
                      <Text className="text-stone-800 font-medium">{asset.label || typeInfo.label}</Text>
                      <Text className="text-stone-500 text-xs mt-1">
                        {asset.quantity.toLocaleString()}{" "}
                        {"unit" in typeInfo ? typeInfo.unit : asset.currency}
                        {asset.type === "gold" || asset.type === "silver"
                          ? ` @ $${asset.unitPrice.toFixed(2)}/g`
                          : ""}
                      </Text>
                    </View>
                    <View className="items-end mr-3">
                      <Text className="text-emerald-600 font-bold">{formatCurrency(asset.value)}</Text>
                      <Text className="text-stone-400 text-xs mt-1">
                        {asset.isZakatable ? "Zakatable" : "Non-zakatable"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => {
                        Alert.alert("Delete Asset", "Are you sure you want to delete this asset?", [
                          { text: "Cancel", style: "cancel" },
                          {
                            text: "Delete",
                            style: "destructive",
                            onPress: () => deleteAssetMutation.mutate(asset.id),
                          },
                        ]);
                      }}
                      className="p-2 active:opacity-50"
                    >
                      <Trash2 size={18} color="#DC2626" />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : (
            <View className="bg-white rounded-2xl p-8 border border-stone-200 items-center">
              <DollarSign size={48} color="#D6D3D1" />
              <Text className="text-stone-600 mt-4 text-center">
                No assets added yet. Add your zakatable wealth to calculate.
              </Text>
            </View>
          )}
        </View>

        {/* Add Asset Form */}
        {showAddAsset && (
          <View className="mx-6 mb-4">
            <View className="bg-amber-50 rounded-2xl p-5 border-2 border-amber-200">
              <Text className="text-stone-800 font-bold text-lg mb-4">Add New Asset</Text>

              {/* Asset Type Selector */}
              <Text className="text-stone-700 font-medium mb-2">Asset Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {ASSET_TYPES.map((type) => (
                  <Pressable
                    key={type.value}
                    onPress={() => setNewAsset({ ...newAsset, type: type.value as AssetType })}
                    className={`mr-2 px-4 py-3 rounded-xl ${
                      newAsset.type === type.value
                        ? "bg-emerald-600 border-2 border-emerald-700"
                        : "bg-white border border-stone-200"
                    }`}
                  >
                    <Text className="text-center mb-1">{type.icon}</Text>
                    <Text
                      className={`text-xs font-medium ${
                        newAsset.type === type.value ? "text-white" : "text-stone-700"
                      }`}
                    >
                      {type.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Asset Name */}
              <Text className="text-stone-700 font-medium mb-2">Asset Name</Text>
              <TextInput
                value={newAsset.label}
                onChangeText={(text) => setNewAsset({ ...newAsset, label: text })}
                placeholder="e.g., Savings Account, Gold Jewelry"
                className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-4"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
              />

              {/* Quantity */}
              <Text className="text-stone-700 font-medium mb-2">
                {newAsset.type === "gold" || newAsset.type === "silver"
                  ? "Weight (grams)"
                  : "Amount"}
              </Text>
              <TextInput
                value={newAsset.quantity?.toString() || ""}
                onChangeText={(text) =>
                  setNewAsset({ ...newAsset, quantity: parseFloat(text) || 0 })
                }
                placeholder="0.00"
                keyboardType="decimal-pad"
                className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-4"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
              />

              {/* Unit Price (for gold/silver) */}
              {(newAsset.type === "gold" || newAsset.type === "silver") && (
                <>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-stone-700 font-medium">Price per Gram (USD)</Text>
                    {newAsset.type === "gold" && fetchingGoldPrice && (
                      <View className="flex-row items-center">
                        <ActivityIndicator size="small" color="#059669" />
                        <Text className="text-emerald-600 text-xs ml-2">Fetching live price...</Text>
                      </View>
                    )}
                  </View>
                  <TextInput
                    value={newAsset.unitPrice?.toString() || ""}
                    onChangeText={(text) =>
                      setNewAsset({ ...newAsset, unitPrice: parseFloat(text) || 1 })
                    }
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-2"
                    placeholderTextColor="#A8A29E"
                    cursorColor="#059669"
                  />
                  {newAsset.type === "gold" && !fetchingGoldPrice && (
                    <View className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 mb-4">
                      <Text className="text-emerald-800 text-xs">
                        💡 {goldPriceError || "Live gold price fetched automatically. You can edit this value if needed."}
                      </Text>
                    </View>
                  )}
                  {newAsset.type === "gold" && fetchingGoldPrice && (
                    <View className="mb-4" />
                  )}
                  {newAsset.type === "silver" && (
                    <View className="mb-4" />
                  )}
                </>
              )}

              {/* Buttons */}
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => setShowAddAsset(false)}
                  className="flex-1 bg-stone-200 py-3 rounded-xl active:opacity-80"
                >
                  <Text className="text-stone-700 text-center font-semibold">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleAddAsset}
                  className="flex-1 bg-emerald-600 py-3 rounded-xl active:opacity-80"
                  disabled={addAssetMutation.isPending}
                >
                  {addAssetMutation.isPending ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text className="text-white text-center font-semibold">Add Asset</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* Liabilities Input */}
        {assets && assets.length > 0 && (
          <View className="mx-6 mb-4">
            <View className="bg-white rounded-2xl p-5 border border-stone-200">
              <Text className="text-stone-800 font-semibold mb-2">Immediate Debts</Text>
              <Text className="text-stone-600 text-sm mb-3">
                Enter debts due now (within 1 month)
              </Text>
              <View className="bg-stone-50 rounded-xl px-4 py-3 flex-row items-center mb-3">
                <Text className="text-stone-600 text-lg mr-2">$</Text>
                <TextInput
                  value={liabilities}
                  onChangeText={setLiabilities}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  className="flex-1 text-stone-800 text-lg"
                  placeholderTextColor="#A8A29E"
                  cursorColor="#059669"
                />
              </View>
              {/* Add Debt Button */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowDebtForm(true);
                }}
                className="flex-row items-center justify-center bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl active:opacity-80"
              >
                <Plus size={16} color="#DC2626" />
                <Text className="text-red-700 font-semibold ml-2">Add Debt</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Calculate Button */}
        {assets && assets.length > 0 && (
          <View className="mx-6 mb-4">
            <Pressable
              onPress={handleCalculate}
              disabled={calculateMutation.isPending}
              className="bg-emerald-600 py-4 rounded-2xl flex-row items-center justify-center active:opacity-80"
              style={{
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              {calculateMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Calculator size={24} color="#fff" />
                  <Text className="text-white font-bold text-lg ml-2">Calculate Zakat</Text>
                </>
              )}
            </Pressable>
          </View>
        )}

        {/* Calculation Results */}
        {calculationResult && (
          <View className="mx-6 mb-8">
            <LinearGradient
              colors={["#059669", "#047857"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 20,
                padding: 24,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.2,
                shadowRadius: 10,
                elevation: 8,
              }}
            >
              <View className="flex-row items-center mb-6">
                <CheckCircle2 size={28} color="#fff" />
                <Text className="text-white font-bold text-xl ml-3">Zakat Calculation</Text>
              </View>

              {/* Nisab Check */}
              <View className="bg-white/20 rounded-xl p-4 mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-white/80 text-sm">Zakatable Wealth</Text>
                  <Text className="text-white font-bold text-lg">
                    {formatCurrency(calculationResult.zakatableBase)}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-white/80 text-sm">Nisab Threshold</Text>
                  <Text className="text-white font-bold text-lg">
                    {formatCurrency(calculationResult.nisabThreshold)}
                  </Text>
                </View>
              </View>

              {/* Zakat Due */}
              <View className="items-center py-6 border-t border-b border-white/20">
                <Text className="text-white/70 text-sm mb-2">YOUR ZAKAT OBLIGATION</Text>
                <Text className="text-white text-5xl font-bold mb-2">
                  {formatCurrency(calculationResult.zakatDue)}
                </Text>
                <Text className="text-white/80 text-sm">@ 2.5% of zakatable wealth</Text>
              </View>

              {/* Paid & Remaining */}
              <View className="flex-row justify-between mt-6">
                <View>
                  <Text className="text-white/70 text-xs mb-1">Paid This Year</Text>
                  <Text className="text-white font-bold text-xl">
                    {formatCurrency(calculationResult.paidYTD)}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-white/70 text-xs mb-1">Remaining</Text>
                  <Text className="text-white font-bold text-xl">
                    {formatCurrency(calculationResult.remaining)}
                  </Text>
                </View>
              </View>

              {/* Status Badge */}
              {calculationResult.isEligible ? (
                <View className="bg-white/20 rounded-xl px-4 py-3 mt-4">
                  <Text className="text-white text-center text-sm">
                    ✅ Your wealth has reached nisab. Zakat is obligatory.
                  </Text>
                </View>
              ) : (
                <View className="bg-white/20 rounded-xl px-4 py-3 mt-4">
                  <Text className="text-white text-center text-sm">
                    ℹ️ Your wealth has not reached nisab. Zakat is not obligatory yet.
                  </Text>
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3 mt-4">
                {calculationResult.remaining > 0 && (
                  <Pressable
                    onPress={handleOpenPaymentModal}
                    className="bg-white py-3 rounded-xl flex-row items-center justify-center active:opacity-80"
                  >
                    <Text className="text-emerald-700 font-bold mr-2">Record Zakat Payment</Text>
                    <ArrowRight size={18} color="#047857" />
                  </Pressable>
                )}

                {/* Save as Goal Button */}
                {calculationResult.isEligible && (
                  <Pressable
                    onPress={handleSaveAsGoal}
                    disabled={isSavingGoal}
                    className="bg-white/20 border-2 border-white/40 py-3 rounded-xl flex-row items-center justify-center active:opacity-80"
                  >
                    {isSavingGoal ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <>
                        <Save size={18} color="#fff" />
                        <Text className="text-white font-bold ml-2">Save as Annual Goal</Text>
                      </>
                    )}
                  </Pressable>
                )}
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Currency Converter Toggle */}
        {assets && assets.length > 0 && (
          <View className="mx-6 mb-4">
            <View className="bg-white rounded-2xl p-5 border border-stone-200">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-4">
                  <View className="flex-row items-center mb-1">
                    <Repeat size={18} color="#059669" />
                    <Text className="text-stone-800 font-semibold ml-2">Currency Converter</Text>
                  </View>
                  <Text className="text-stone-600 text-xs">
                    Enable if your assets span multiple currencies
                  </Text>
                </View>
                <Switch
                  value={showCurrencyConverter}
                  onValueChange={(value) => {
                    setShowCurrencyConverter(value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  trackColor={{ false: "#D6D3D1", true: "#6EE7B7" }}
                  thumbColor={showCurrencyConverter ? "#059669" : "#F5F5F4"}
                />
              </View>
              {showCurrencyConverter && (
                <View className="mt-4 pt-4 border-t border-stone-200">
                  <Text className="text-stone-500 text-xs mb-2">
                    💡 Feature coming soon: Convert assets between USD, EUR, GBP, and more
                  </Text>
                  <View className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                    <Text className="text-amber-800 text-xs">
                      Currently, all assets are calculated in USD. Multi-currency support will be
                      available in the next update.
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

        {/* AI Helper Button */}
        {assets && assets.length > 0 && (
          <View className="mx-6 mb-4">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowAssistant(true);
              }}
              className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl p-5 border-2 border-emerald-200 active:opacity-80"
            >
              <View className="flex-row items-center">
                <View className="bg-emerald-600 rounded-full p-3 mr-4">
                  <HelpCircle size={24} color="#fff" />
                </View>
                <View className="flex-1">
                  <Text className="text-stone-800 font-bold text-base mb-1">
                    Need Help Calculating?
                  </Text>
                  <Text className="text-stone-600 text-sm">
                    Ask our Zakat Assistant for guidance
                  </Text>
                </View>
                <ArrowRight size={20} color="#059669" />
              </View>
            </Pressable>
          </View>
        )}

        {/* Info Section */}
        <View className="mx-6 mb-8">
          <Accordion
            title="How Zakat is Calculated"
            subtitle="Learn about nisab and the 2.5% calculation"
            defaultOpen={false}
          >
            <Text className="text-stone-700 text-sm leading-6 mb-3">
              Zakat is one of the five pillars of Islam. Here&apos;s how it works:
            </Text>
            <View className="space-y-3">
              <View className="flex-row">
                <Text className="text-emerald-600 font-bold mr-2">•</Text>
                <Text className="text-stone-700 text-sm flex-1">
                  <Text className="font-semibold">Add zakatable assets:</Text> Cash, gold, silver,
                  investments, business inventory, cryptocurrency, and money owed to you
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-emerald-600 font-bold mr-2">•</Text>
                <Text className="text-stone-700 text-sm flex-1">
                  <Text className="font-semibold">Subtract immediate debts:</Text> Debts due within
                  the next month
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-emerald-600 font-bold mr-2">•</Text>
                <Text className="text-stone-700 text-sm flex-1">
                  <Text className="font-semibold">Check nisab threshold:</Text> Your wealth must be
                  at or above {settings?.nisabBenchmark === "Gold" ? "87.48g of gold" : "612.36g of silver"}
                  {" "}({formatCurrency(calculationResult?.nisabThreshold || 0)})
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-emerald-600 font-bold mr-2">•</Text>
                <Text className="text-stone-700 text-sm flex-1">
                  <Text className="font-semibold">Calculate Zakat:</Text> If your wealth meets nisab,
                  Zakat is 2.5% of your zakatable wealth
                </Text>
              </View>
            </View>
            <View className="mt-4 bg-emerald-50 rounded-xl p-3 border border-emerald-100">
              <Text className="text-emerald-800 text-xs leading-5">
                💡 <Text className="font-semibold">Tip:</Text> Update your assets regularly and calculate
                Zakat on your lunar (Hijri) anniversary date.
              </Text>
            </View>
          </Accordion>
        </View>
      </ScrollView>

      {/* FAB for quick actions */}
      <FAB
        onAddDonation={() => navigation.navigate("AddDonationModalScreen")}
        onCalculateZakat={() => {
          if (assets && assets.length > 0) {
            handleCalculate();
          }
        }}
        onAskAssistant={() => setShowAssistant(true)}
        onCloseAssistant={() => setShowAssistant(false)}
        assistantOpen={showAssistant}
      />

      {/* AI Chatbot */}
      {showAssistant && <AIChatbot onClose={() => setShowAssistant(false)} />}

      {/* Debt Form Modal */}
      <Modal
        visible={showDebtForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <DebtForm
          currentDebts={parseFloat(liabilities) || 0}
          onClose={() => setShowDebtForm(false)}
          onSuccess={handleDebtFormSuccess}
        />
      </Modal>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
          {/* Header */}
          <View className="bg-white border-b border-stone-200 px-6 py-4 flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-emerald-800">Record Zakat Payment</Text>
            <Pressable onPress={() => setShowPaymentModal(false)} className="p-2 active:opacity-50">
              <X size={24} color="#78716C" />
            </Pressable>
          </View>

          <ScrollView
            className="flex-1 px-6 py-6"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          >
            {/* Title */}
            <Text className="text-stone-800 font-semibold mb-2">Title</Text>
            <TextInput
              value={paymentDonation.title}
              onChangeText={(text) => setPaymentDonation({ ...paymentDonation, title: text })}
              placeholder="e.g., Annual Zakat Payment"
              className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
            />

            {/* Amount */}
            <Text className="text-stone-800 font-semibold mb-2">Amount</Text>
            <View className="bg-white rounded-xl px-4 py-3 border border-stone-200 flex-row items-center mb-6">
              <Text className="text-stone-600 text-lg mr-2">$</Text>
              <TextInput
                value={paymentDonation.amount?.toString() || ""}
                onChangeText={(text) => setPaymentDonation({ ...paymentDonation, amount: parseFloat(text) || 0 })}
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
                {new Date(paymentDonation.paidAt || new Date()).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
              <Calendar size={20} color="#059669" />
            </Pressable>

            {showDatePicker && (
              <DateTimePicker
                value={new Date(paymentDonation.paidAt || new Date())}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}

            {/* Recipient */}
            <Text className="text-stone-800 font-semibold mb-2">Recipient (Optional)</Text>
            <TextInput
              value={paymentDonation.recipient}
              onChangeText={(text) => setPaymentDonation({ ...paymentDonation, recipient: text })}
              placeholder="e.g., Local Islamic Center"
              className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
            />

            {/* Notes */}
            <Text className="text-stone-800 font-semibold mb-2">Notes (Optional)</Text>
            <TextInput
              value={paymentDonation.notes}
              onChangeText={(text) => setPaymentDonation({ ...paymentDonation, notes: text })}
              placeholder="Add any additional details..."
              className="bg-white px-4 py-3 rounded-xl border border-stone-200 text-stone-800 mb-6"
              placeholderTextColor="#A8A29E"
              cursorColor="#059669"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            {/* Info box */}
            <View className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 mb-6">
              <Text className="text-emerald-800 text-sm">
                This payment will be marked as verified Zakat and will count toward your annual obligation.
              </Text>
            </View>
          </ScrollView>

          {/* Submit Button */}
          <View className="bg-white border-t border-stone-200 px-6 py-4">
            <Pressable
              onPress={handleSubmitPayment}
              disabled={createDonationMutation.isPending}
              className="bg-emerald-600 py-4 rounded-2xl active:opacity-80"
              style={{
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              {createDonationMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white text-center font-bold text-lg">Record Payment</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ZakatScreen;
