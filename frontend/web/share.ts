import { View } from "react-native";
import { toPng } from "html-to-image";
function download(url: string, name: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
}
export async function postcard(view: View) {
  await document.fonts.ready;
  const url = await toPng(view as unknown as HTMLElement, {
    canvasWidth: 1080,
    canvasHeight: 1350,
    pixelRatio: 1,
    backgroundColor: "#fffdf1",
  });
  download(url, "BLOOM.png");
}
