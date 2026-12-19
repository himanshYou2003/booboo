import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as Picker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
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
export async function exportFile(text: string) {
  const file = new File(Paths.cache, "BLOOM.json");
  file.create({ overwrite: true });
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: "application/json" });
}
export async function importFile() {
  const result = await Picker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (result.canceled) return;
  return new File(result.assets[0].uri).text();
}
