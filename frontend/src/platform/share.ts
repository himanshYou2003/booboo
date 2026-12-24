import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { View } from "react-native";
export async function postcard(view: View) {
  const uri = await captureRef(view, {
    format: "png",
    quality: 1,
    width: 1080,
    height: 1350,
  });
  await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png" });
}
