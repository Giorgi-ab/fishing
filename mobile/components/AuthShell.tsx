import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-mist">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerClassName="min-h-full justify-center px-5 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-8">
            <View className="mb-5 h-14 w-14 items-center justify-center rounded-2xl bg-river">
              <Ionicons name="fish" size={28} color="white" />
            </View>
            <Text className="text-[34px] font-extrabold leading-[40px] text-ink">{title}</Text>
            <Text className="mt-3 max-w-sm text-base leading-6 text-slate-600">{subtitle}</Text>
          </View>

          <View className="rounded-2xl border border-teal-100 bg-white p-4 shadow-sm">{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
