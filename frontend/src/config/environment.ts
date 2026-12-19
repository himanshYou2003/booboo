import { Platform } from "react-native";
export const endpoint = (
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://127.0.0.1:4000")
).replace(/\/+$/, "");
