import { StyleSheet } from "react-native";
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
import SettingsScreen from "@/screens/SettingsScreen";

/**
 * RootStackNavigator
 * The root navigator for the app, which contains the bottom tab navigator and all the screens inside it
 */
const RootStack = createNativeStackNavigator<RootStackParamList>();
const RootNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    // Check onboarding status on mount
    const checkStatus = async () => {
      const hasCompletedOnboarding = await checkOnboardingStatus();
      setInitialRoute(hasCompletedOnboarding ? "Tabs" : "OnboardingScreen");
    };
    checkStatus();
  }, []);

  // Wait for initial route to be determined
  if (!initialRoute) {
    return null;
  }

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
        options={{ presentation: "modal", title: "Login" }}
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
