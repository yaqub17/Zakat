import React, { useEffect } from "react";
import { View, Text, Animated, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";

type ToastType = "success" | "error" | "info";

interface ToastProps {
  visible: boolean;
  message: string;
  type?: ToastType;
  duration?: number;
  onHide?: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type = "success",
  duration = 3000,
  onHide,
}) => {
  const insets = useSafeAreaInsets();
  const translateY = React.useRef(new Animated.Value(-100)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Haptic feedback based on type
      if (type === "success") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === "error") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      // Slide in animation
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 15,
          stiffness: 150,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide?.();
    });
  };

  if (!visible) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={20} color="#059669" />;
      case "error":
        return <AlertCircle size={20} color="#DC2626" />;
      case "info":
        return <Info size={20} color="#0EA5E9" />;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case "success":
        return "#ECFDF5";
      case "error":
        return "#FEF2F2";
      case "info":
        return "#EFF6FF";
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case "success":
        return "#059669";
      case "error":
        return "#DC2626";
      case "info":
        return "#0EA5E9";
    }
  };

  const getTextColor = () => {
    switch (type) {
      case "success":
        return "#065F46";
      case "error":
        return "#991B1B";
      case "info":
        return "#1E40AF";
    }
  };

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: insets.top + 10,
        left: 16,
        right: 16,
        zIndex: 9999,
        transform: [{ translateY }],
        opacity,
      }}
    >
      <View
        style={{
          backgroundColor: getBackgroundColor(),
          borderRadius: 16,
          borderWidth: 1,
          borderColor: getBorderColor(),
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <View style={{ marginRight: 12 }}>{getIcon()}</View>
        <Text
          style={{
            flex: 1,
            fontSize: 15,
            fontWeight: "600",
            color: getTextColor(),
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
};

// Hook for using toast
export const useToast = () => {
  const [toastState, setToastState] = React.useState<{
    visible: boolean;
    message: string;
    type: ToastType;
  }>({
    visible: false,
    message: "",
    type: "success",
  });

  const showToast = (message: string, type: ToastType = "success") => {
    setToastState({ visible: true, message, type });
  };

  const hideToast = () => {
    setToastState((prev) => ({ ...prev, visible: false }));
  };

  return {
    toastState,
    showToast,
    hideToast,
  };
};
