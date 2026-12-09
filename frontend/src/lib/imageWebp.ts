const MAX_DIMENSION_PX = 1920;
const WEBP_QUALITY = 0.86;

/**
 * Converts any browser-decodable image file (PNG, JPG, GIF, BMP, SVG, AVIF, etc.)
 * into a lightweight WebP File before uploading, preserving transparency.
 * Exotic formats (e.g. HEIC/TIFF) fall back cleanly to the backend Sharp converter.
 */
export async function convertImageFileToWebp(file: File): Promise<File> {
  if (!file.type.startsWith("image/") && !file.name.match(/\.(png|jpe?g|webp|gif|bmp|svg|avif|jfif)$/i)) {
    return file;
  }

  // Already compact WebP under 300 KB doesn't need browser re-encoding
  if (file.type === "image/webp" && file.size <= 300 * 1024) {
    return file;
  }

  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Browser could not decode image"));
    });

    const naturalW = img.naturalWidth || 800;
    const naturalH = img.naturalHeight || 800;
    const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(naturalW, naturalH));
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/webp", WEBP_QUALITY)
    );

    if (!webpBlob || webpBlob.type !== "image/webp") {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "gift";
    return new File([webpBlob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
