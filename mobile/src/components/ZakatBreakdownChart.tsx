// ZakatBreakdownChart.tsx
// Ring/Donut chart showing breakdown of asset types

import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

interface AssetBreakdown {
  type: string;
  label: string | null;
  value: number;
  isZakatable: boolean;
}

interface ZakatBreakdownChartProps {
  breakdown: AssetBreakdown[];
}

const ASSET_COLORS: Record<string, string> = {
  cash: "#10B981",
  gold: "#F59E0B",
  silver: "#94A3B8",
  investments: "#3B82F6",
  business: "#8B5CF6",
  crypto: "#EC4899",
  receivables: "#14B8A6",
};

const ASSET_LABELS: Record<string, string> = {
  cash: "Cash",
  gold: "Gold",
  silver: "Silver",
  investments: "Investments",
  business: "Business",
  crypto: "Crypto",
  receivables: "Receivables",
};

export const ZakatBreakdownChart: React.FC<ZakatBreakdownChartProps> = ({ breakdown }) => {
  // Calculate total value of zakatable assets
  const totalValue = breakdown.reduce(
    (sum, item) => sum + (item.isZakatable ? item.value : 0),
    0
  );

  if (totalValue === 0) {
    return (
      <View className="bg-stone-50 rounded-xl p-6 items-center">
        <Text className="text-stone-500 text-center">
          No zakatable assets to display
        </Text>
      </View>
    );
  }

  // Group by asset type and sum values
  const groupedAssets = breakdown.reduce((acc, item) => {
    if (!item.isZakatable) return acc;

    if (acc[item.type]) {
      acc[item.type].value += item.value;
    } else {
      acc[item.type] = {
        type: item.type,
        value: item.value,
        percentage: 0,
      };
    }
    return acc;
  }, {} as Record<string, { type: string; value: number; percentage: number }>);

  // Calculate percentages
  const assetData = Object.values(groupedAssets).map((item) => ({
    ...item,
    percentage: (item.value / totalValue) * 100,
  }));

  // Sort by value (largest first)
  assetData.sort((a, b) => b.value - a.value);

  // SVG Circle chart parameters
  const size = 180;
  const strokeWidth = 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate segments
  let currentOffset = 0;
  const segments = assetData.map((item) => {
    const segmentLength = (item.percentage / 100) * circumference;
    const offset = currentOffset;
    currentOffset += segmentLength;

    return {
      ...item,
      segmentLength,
      offset,
      color: ASSET_COLORS[item.type] || "#64748B",
    };
  });

  return (
    <View className="bg-white rounded-2xl p-5 border border-stone-200">
      <Text className="text-stone-800 font-bold text-base mb-4">Asset Breakdown</Text>

      <View className="items-center">
        {/* Ring Chart */}
        <View className="mb-6">
          <Svg width={size} height={size}>
            <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
              {segments.map((segment, index) => (
                <Circle
                  key={index}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={segment.color}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={`${segment.segmentLength} ${circumference}`}
                  strokeDashoffset={-segment.offset}
                  strokeLinecap="round"
                />
              ))}
            </G>
          </Svg>
          {/* Center text */}
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text className="text-stone-500 text-xs">Total Value</Text>
            <Text className="text-stone-900 text-xl font-bold">
              ${totalValue.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </Text>
          </View>
        </View>

        {/* Legend */}
        <View className="w-full space-y-2">
          {assetData.map((item, index) => (
            <View key={index} className="flex-row items-center justify-between py-1.5">
              <View className="flex-row items-center flex-1">
                <View
                  className="w-3 h-3 rounded-full mr-3"
                  style={{ backgroundColor: ASSET_COLORS[item.type] || "#64748B" }}
                />
                <Text className="text-stone-700 text-sm font-medium">
                  {ASSET_LABELS[item.type] || item.type}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-stone-900 font-semibold text-sm">
                  ${item.value.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </Text>
                <Text className="text-stone-500 text-xs">{item.percentage.toFixed(1)}%</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};
