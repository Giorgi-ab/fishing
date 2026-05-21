import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type Props = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function StateMessage({ icon = "alert-circle-outline", title, message, actionLabel, onAction }: Props) {
  return (
    <View className="items-center justify-center px-6 py-10">
      <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-teal-50">
        <Ionicons name={icon} size={24} color="#0f766e" />
      </View>
      <Text className="text-center text-lg font-extrabold text-ink">{title}</Text>
      <Text className="mt-2 text-center text-sm leading-5 text-slate-600">{message}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} className="mt-5 h-11 items-center justify-center rounded-xl bg-river px-5">
          <Text className="font-bold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
