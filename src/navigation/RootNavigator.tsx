import { StyleSheet, ActivityIndicator, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Home, Heart, Calculator, User } from "lucide-react-native";
import { useEffect, useState, useRef } from "react";

import type { BottomTabParamList, RootStackParamList } from "@/navigation/types";
import HomeScreen from "@/screens/HomeScreen";
import DonationsScreen from "@/screens/DonationsScreen";
import ZakatScreen from "@/screens/ZakatScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import LoginModalScreen from "@/screens/LoginModalScreen";
import AddDonationModalScreen from "@/screens/AddDonationModalScreen";
import OnboardingScreen, { checkOnboardingStatus } from "@/screens/OnboardingScreen";
import WelcomeScreen, { checkWelcomeStatus } from "@/screens/WelcomeScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import { authClient } from "@/lib/authClient";

/**
 * RootStackNavigator
 * The root navigator for the app, which contains the bottom tab navigator and all the screens inside it
 * Now includes authentication guard - users must be logged in to access the app
 * Flow: Welcome (first time) → Login → Onboarding → App
 */
const RootStack = createNativeStackNavigator<RootStackParamList>();

// Create a wrapper component that handles navigation logic
const NavigationController = () => {
  const { data: session, isPending } = authClient.useSession();
  const [navigationKey, setNavigationKey] = useState(0);

  // Force complete re-mount when session changes (login/logout)
  useEffect(() => {
    if (!isPending) {
      console.log("🔄 [Navigation] Session changed, remounting navigator");
      setNavigationKey(prev => prev + 1);
    }
  }, [session?.user?.id, isPending]);

  if (isPending) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fafaf9" }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return <NavigationHandler key={navigationKey} session={session} />;
};

// Separate component that determines and renders the correct screen
const NavigationHandler = ({ session }: { session: any }) => {
  const [isReady, setIsReady] = useState(false);
  const [initialRouteName, setInitialRouteName] = useState<keyof RootStackParamList>("LoginModalScreen");

  useEffect(() => {
    const determineRoute = async () => {
      console.log("🔄 [Navigation] Determining initial route...");

      const hasSeenWelcome = await checkWelcomeStatus();
      if (!hasSeenWelcome) {
        console.log("📱 [Navigation] First time user - showing welcome");
        setInitialRouteName("WelcomeScreen");
        setIsReady(true);
        return;
      }

      if (!session) {
        console.log("🔐 [Navigation] No session - showing login");
        setInitialRouteName("LoginModalScreen");
        setIsReady(true);
        return;
      }

      const hasCompletedOnboarding = await checkOnboardingStatus();
      console.log("📋 [Navigation] Session exists:", !!session);
      console.log("📋 [Navigation] User:", session?.user?.email);
      console.log("📋 [Navigation] Onboarding complete:", hasCompletedOnboarding);

      setInitialRouteName(hasCompletedOnboarding ? "Tabs" : "OnboardingScreen");
      setIsReady(true);
    };

    determineRoute();
  }, [session]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fafaf9" }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return <RootNavigator initialRouteName={initialRouteName} />;
};

// Separate the navigator component
const RootNavigator = ({ initialRouteName }: { initialRouteName: keyof RootStackParamList }) => {
  return (
    <RootStack.Navigator initialRouteName={initialRouteName}>
      <RootStack.Screen
        name="WelcomeScreen"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="LoginModalScreen"
        component={LoginModalScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="OnboardingScreen"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="Tabs"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="AddDonationModalScreen"
        component={AddDonationModalScreen}
        options={{ presentation: "modal", headerShown: false }}
      />
      <RootStack.Screen
        name="SettingsScreen"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
    </RootStack.Navigator>
  );
};

/**
 * BottomTabNavigator
 * Bottom tab navigator for Zakat & Sadaqah Tracker
 */
const BottomTab = createBottomTabNavigator<BottomTabParamList>();
const BottomTabNavigator = () => {
  return (
    <BottomTab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#059669",
        tabBarInactiveTintColor: "#78716C",
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        tabBarStyle: {
          position: "absolute",
          borderTopWidth: 0,
          height: 85,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarBackground: () => (
          <BlurView tint="light" intensity={50} style={StyleSheet.absoluteFill} />
        ),
      }}
      screenListeners={() => ({
        transitionStart: () => {
          Haptics.selectionAsync();
        },
      })}
    >
      <BottomTab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={({ route }) => ({
          title: "Dashboard",
          tabBarIcon: ({ color, size, focused }) => (
            <Home size={size} color={color} fill={focused ? color : "none"} strokeWidth={focused ? 2.5 : 2} />
          ),
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700",
          },
        })}
      />
      <BottomTab.Screen
        name="DonationsTab"
        component={DonationsScreen}
        options={{
          title: "Donations",
          tabBarIcon: ({ color, size, focused }) => (
            <Heart size={size} color={color} fill={focused ? color : "none"} strokeWidth={focused ? 2.5 : 2} />
          ),
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700",
          },
        }}
      />
      <BottomTab.Screen
        name="ZakatTab"
        component={ZakatScreen}
        options={{
          title: "Zakat",
          tabBarIcon: ({ color, size, focused }) => (
            <Calculator size={size} color={color} fill={focused ? color : "none"} strokeWidth={focused ? 2.5 : 2} />
          ),
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700",
          },
        }}
      />
      <BottomTab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <User size={size} color={color} fill={focused ? color : "none"} strokeWidth={focused ? 2.5 : 2} />
          ),
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700",
          },
        }}
      />
    </BottomTab.Navigator>
  );
};

export default NavigationController;
