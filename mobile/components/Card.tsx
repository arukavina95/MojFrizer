import { View, StyleSheet, type ViewProps } from "react-native";
import { useThemeColor } from "@/hooks/useThemeColor";

export function Card({ style, ...rest }: ViewProps) {
  const backgroundColor = useThemeColor({}, "surface");
  const borderColor = useThemeColor({}, "border");
  return <View style={[styles.base, { backgroundColor, borderColor }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, borderRadius: 16, padding: 14 },
});
