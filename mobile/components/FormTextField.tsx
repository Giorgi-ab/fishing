import { Text, TextInput, View, type TextInputProps } from "react-native";

type Props = TextInputProps & {
  label: string;
};

export function FormTextField({ label, className, ...props }: Props) {
  return (
    <View>
      <Text className="mb-2 text-xs font-bold uppercase text-slate-500">{label}</Text>
      <TextInput
        {...props}
        className={`h-14 rounded-xl border border-teal-100 bg-mist px-4 text-base text-ink ${className ?? ""}`}
        placeholderTextColor="#78908d"
      />
    </View>
  );
}
