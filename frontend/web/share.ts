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
export async function exportFile(text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  download(url, "BLOOM.json");
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function importFile() {
  return new Promise<string | undefined>((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.oncancel = () => resolve(undefined);
    input.onchange = () => input.files?.[0]?.text().then(resolve, reject);
    input.click();
  });
}
