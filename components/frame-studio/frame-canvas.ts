import { frameCrop, frameOutputSize, gradeFramePixels, type FrameSettings } from "@/lib/frame-studio";

export function loadFrameImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export function drawFrame(canvas: HTMLCanvasElement, image: HTMLImageElement, settings: FrameSettings, longest: number) {
  const crop = frameCrop({ width: image.naturalWidth, height: image.naturalHeight }, settings);
  const { width, height } = frameOutputSize(crop, settings.ratio, longest);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, crop.left, crop.top, crop.width, crop.height, 0, 0, width, height);
  if (settings.tone === "natural" && settings.exposure === 0) return;
  const frame = ctx.getImageData(0, 0, width, height);
  gradeFramePixels(frame.data, settings);
  ctx.putImageData(frame, 0, 0);
}

export function frameBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png");
  });
}
