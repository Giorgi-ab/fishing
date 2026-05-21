import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { AuthShell } from "../../components/AuthShell";
import { FormTextField } from "../../components/FormTextField";
import { useAuth } from "../../src/context/AuthContext";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Save your forecast searches and keep your fishing plan available across sessions.">
      <View className="gap-4">
          <FormTextField
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Name"
          />
          <FormTextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Email"
          />
          <FormTextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Password, minimum 8 characters"
          />
          {error ? <Text className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</Text> : null}
          <Pressable
            onPress={onSubmit}
            disabled={submitting}
            className={`h-14 items-center justify-center rounded-xl ${submitting ? "bg-teal-700" : "bg-river"}`}
          >
            {submitting ? <ActivityIndicator color="white" /> : <Text className="text-base font-bold text-white">Register</Text>}
          </Pressable>
          <Link href="/(auth)/login" asChild>
            <Pressable className="h-12 items-center justify-center rounded-xl">
              <Text className="font-semibold text-river">I already have an account</Text>
            </Pressable>
          </Link>
        </View>
    </AuthShell>
  );
}
