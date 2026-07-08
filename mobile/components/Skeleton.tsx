import { useEffect, useRef } from "react";
import { Animated, StyleSheet, type ViewStyle } from "react-native";
import { useThemeColor } from "@/hooks/useThemeColor";

export function Skeleton({ style }: { style?: ViewStyle | ViewStyle[] }) {
  const opacity = useRef(new Animated.Value(0.3)).current;
  const backgroundColor = useThemeColor({}, "primaryTint");

  useEffect(() => {
    const animacija = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 600, useNativeDriver: true }),
      ])
    );
    animacija.start();
    return () => animacija.stop();
  }, [opacity]);

  return <Animated.View style={[styles.base, { backgroundColor }, style, { opacity }]} />;
}

const styles = StyleSheet.create({
  base: { borderRadius: 10 },
});
