import { TextInput, StyleSheet, type TextInputProps } from "react-native";
import { useThemeColor } from "@/hooks/useThemeColor";

export function Input(props: TextInputProps) {
  const color = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "border");
  const backgroundColor = useThemeColor({}, "surface");
  const placeholderTextColor = useThemeColor({}, "textMuted");

  return (
    <TextInput
      placeholderTextColor={placeholderTextColor}
      {...props}
      style={[styles.base, { color, borderColor, backgroundColor }, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
  },
});
