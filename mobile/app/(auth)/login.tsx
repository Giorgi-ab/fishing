import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { AuthShell } from "../../components/AuthShell";
import { FormTextField } from "../../components/FormTextField";
import { testUsers } from "../../src/config/testUsers";
import { useAuth } from "../../src/context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  function fillTestUser(user: (typeof testUsers)[number]) {
    setEmail(user.email);
    setPassword(user.password);
    setError("");
  }

  return (
    <AuthShell title="Georgia Fishing" subtitle="Plan softer days by the water with lake weather, fish activity, and nearby recommendations.">
      <View className="gap-4">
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
            placeholder="Password"
          />
          <View className="rounded-xl bg-teal-50 p-3">
            <Text className="mb-2 text-xs font-bold uppercase text-slate-500">Test users</Text>
            <View className="flex-row flex-wrap gap-2">
            {testUsers.map((user) => (
              <Pressable
                key={user.email}
                onPress={() => fillTestUser(user)}
                  className="rounded-full border border-teal-100 bg-white px-3 py-2"
              >
                <Text className="text-xs font-bold text-river">{user.label}</Text>
              </Pressable>
            ))}
            </View>
          </View>
          {error ? <Text className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</Text> : null}
          <Pressable
            onPress={onSubmit}
            disabled={submitting}
            className={`h-14 items-center justify-center rounded-xl ${submitting ? "bg-teal-700" : "bg-river"}`}
          >
            {submitting ? <ActivityIndicator color="white" /> : <Text className="text-base font-bold text-white">Log in</Text>}
          </Pressable>
          <Link href="/(auth)/register" asChild>
            <Pressable className="h-12 items-center justify-center rounded-xl">
              <Text className="font-semibold text-river">Create an account</Text>
            </Pressable>
          </Link>
        </View>
    </AuthShell>
  );
}
