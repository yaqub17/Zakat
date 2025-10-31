import { StyleSheet, ActivityIndicator, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Home, Heart, Calculator, User } from "lucide-react-native";
import { useEffect, useState } from "react";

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
const RootNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    // Check welcome, auth, and onboarding status on mount and when session changes
    const checkStatus = async () => {
      // First check if user has seen welcome screen
      const hasSeenWelcome = await checkWelcomeStatus();

      if (!hasSeenWelcome) {
        console.log("📱 [Navigation] First time user - showing welcome");
        setInitialRoute("WelcomeScreen");
        return;
      }

      // If no session, go to login
      if (!session) {
        console.log("🔐 [Navigation] No session - showing login");
        setInitialRoute("LoginModalScreen");
        return;
      }

      // If session exists, check onboarding
      const hasCompletedOnboarding = await checkOnboardingStatus();
      console.log("📋 [Navigation] Onboarding status:", hasCompletedOnboarding);
      console.log("📋 [Navigation] Session exists:", !!session);
      console.log("📋 [Navigation] Session user:", session?.user?.email);
      setInitialRoute(hasCompletedOnboarding ? "Tabs" : "OnboardingScreen");
    };

    if (!isPending) {
      checkStatus();
    }
  }, [session, isPending]);

  // Wait for auth and initial route to be determined
  if (isPending || !initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fafaf9" }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  // If first time user, show welcome screen (accessible without auth)
  if (initialRoute === "WelcomeScreen") {
    return (
      <RootStack.Navigator initialRouteName="WelcomeScreen">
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
      </RootStack.Navigator>
    );
  }

  // If not logged in, only show login screen
  if (!session) {
    return (
      <RootStack.Navigator initialRouteName="LoginModalScreen">
        <RootStack.Screen
          name="LoginModalScreen"
          component={LoginModalScreen}
          options={{ headerShown: false }}
        />
      </RootStack.Navigator>
    );
  }

  // If logged in, show full app
  return (
    <RootStack.Navigator initialRouteName={initialRoute}>
      <RootStack.Screen
        name="Tabs"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="OnboardingScreen"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="LoginModalScreen"
        component={LoginModalScreen}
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

export default RootNavigator;
