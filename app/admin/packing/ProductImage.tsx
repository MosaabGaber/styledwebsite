"use client";

import { useEffect, useState } from "react";
import { getImageProps } from "next/image";
import { Package } from "lucide-react";
import { cutOut } from "./cutout";

const SIZE = 640;
const cutOuts = new Map<string, Promise<string>>();

async function makeCutOut(src: string): Promise<string> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const scale = Math.min(1, SIZE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return src;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const result = cutOut(context.getImageData(0, 0, canvas.width, canvas.height));
  canvas.width = result.width;
  canvas.height = result.height;
  const output = context.createImageData(result.width, result.height);
  output.data.set(result.data);
  context.putImageData(output, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  return blob ? URL.createObjectURL(blob) : src;
}

/** Each photo is processed once per visit, however many orders share it. */
function getCutOut(path: string) {
  let result = cutOuts.get(path);
  if (!result) {
    const { src } = getImageProps({ src: path, alt: "", width: SIZE / 2, height: SIZE / 2 }).props;
    result = makeCutOut(src).catch(() => path);
    cutOuts.set(path, result);
  }
  return result;
}

export default function ProductImage({ path, alt }: { path: string | null; alt: string }) {
  const [ready, setReady] = useState<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (!path) return;
    let active = true;
    getCutOut(path).then((url) => active && setReady({ path, url }));
    return () => {
      active = false;
    };
  }, [path]);

  return (
    <div className="relative flex h-48 items-center justify-center">
      <div className="floor-shadow absolute bottom-0 h-7 w-3/5" aria-hidden />
      <div className="floating flex h-40 w-full items-center justify-center">
        {!path ? (
          <Package className="h-20 w-20 text-white/50" strokeWidth={1.2} aria-label="No product photo" />
        ) : (
          ready?.path === path && (
            // eslint-disable-next-line @next/next/no-img-element -- blob URL made in the browser
            <img src={ready.url} alt={alt} className="max-h-full max-w-[86%] object-contain" />
          )
        )}
      </div>
    </div>
  );
}
