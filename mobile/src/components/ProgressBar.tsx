// ProgressBar.tsx
// Progress bar component with gradient fill

import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface ProgressBarProps {
  progress: number; // 0-100
  target?: number;
  current?: number;
  showLabel?: boolean;
  height?: number;
  colors?: readonly [string, string, ...string[]];
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  target,
  current,
  showLabel = true,
  height = 8,
  colors = ["#059669", "#10B981"] as const,
}) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <View>
      {showLabel && target !== undefined && current !== undefined && (
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm text-stone-600">
            ${current.toFixed(0)} of ${target.toFixed(0)}
          </Text>
          <Text className="text-sm font-semibold text-emerald-700">{clampedProgress.toFixed(0)}%</Text>
        </View>
      )}
      <View
        className="bg-stone-200 rounded-full overflow-hidden"
        style={{ height }}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            width: `${clampedProgress}%`,
            height: "100%",
          }}
        />
      </View>
    </View>
  );
};
