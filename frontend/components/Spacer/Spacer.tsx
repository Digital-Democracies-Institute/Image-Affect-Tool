import React from "react";
import { View } from "react-native";
import { spacing } from "@/theme/spacing";

type SpacingValue = keyof typeof spacing;

interface SpacerProps {
  height?: SpacingValue;
  width?: SpacingValue;
}

export const Spacer: React.FC<SpacerProps> = ({ height, width }) => {
  return (
    <View
      style={{
        height: height ? spacing[height] : undefined,
        width: width ? spacing[width] : undefined,
      }}
    />
  );
};
