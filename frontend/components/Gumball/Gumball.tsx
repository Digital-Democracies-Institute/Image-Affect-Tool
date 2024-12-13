import { Circle } from "@shopify/react-native-skia";
import { memo } from "react";

interface Gumball {
    cx: number;
    cy: number;
    radius: number;
    color: string;
}

export const Gumball = memo((props: Gumball) => {
    const { cx, cy, radius, color } = props;

    return (
      <Circle
        color={color}
        cx={cx}
        cy={cy}
        r={radius}
      />
    );
});