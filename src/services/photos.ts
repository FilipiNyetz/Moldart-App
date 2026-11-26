import * as ImagePicker from "expo-image-picker";
import { Directory, File, Paths } from "expo-file-system";
import { Platform, type ImageSourcePropType } from "react-native";

export function photoSource(photo?: string): ImageSourcePropType | undefined {
  if (photo === "asset:mini-jesus")
    return require("../../assets/images/mini-jesus.png");
  if (photo === "asset:chaveiro-dino")
    return require("../../assets/images/chaveiro-dino.png");
  return photo ? { uri: photo } : undefined;
}

export async function pickLocalPhoto(): Promise<string | undefined> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
    base64: Platform.OS === "web",
  });
  if (result.canceled) return undefined;
  const asset = result.assets[0];
  if (Platform.OS === "web") {
    if (!asset.base64)
      throw new Error("Não foi possível carregar a foto. Tente outra imagem.");
    return `data:${asset.mimeType ?? "image/jpeg"};base64,${asset.base64}`;
  }
  // The gallery URI may live in a temporary cache. Keep a private, persistent copy.
  const dir = new Directory(Paths.document, "product-photos");
  dir.create({ idempotent: true, intermediates: true });
  const extension =
    asset.mimeType === "image/png"
      ? "png"
      : asset.mimeType === "image/webp"
        ? "webp"
        : "jpg";
  const destination = new File(
    dir,
    `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`,
  );
  new File(asset.uri).copy(destination);
  return destination.uri;
}
