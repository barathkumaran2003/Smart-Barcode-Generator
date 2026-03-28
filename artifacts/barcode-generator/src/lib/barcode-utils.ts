import JsBarcode from "jsbarcode";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { BarcodeOptions } from "./types";

export function generateBarcodeCanvas(value: string, type: string, options: BarcodeOptions): HTMLCanvasElement | null {
  try {
    const canvas = document.createElement("canvas");
    JsBarcode(canvas, value, {
      format: type,
      width: options.width,
      height: options.height,
      lineColor: options.lineColor,
      background: options.background === "transparent" ? undefined : options.background,
      margin: options.margin,
      displayValue: true,
      fontOptions: "bold",
      font: "Inter",
      textAlign: "center",
      textPosition: "bottom",
      textMargin: 6,
      fontSize: 16,
      valid: (valid: boolean) => {
        if (!valid) throw new Error("Invalid barcode value for selected format");
      }
    });
    return canvas;
  } catch (error) {
    console.error("Barcode generation failed:", error);
    return null;
  }
}

export function downloadBarcodeCanvas(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (blob) saveAs(blob, `${filename}.png`);
  });
}

export async function createBulkZip(items: { value: string, type: string, options: BarcodeOptions, filename: string }[]) {
  const zip = new JSZip();
  let validCount = 0;
  
  for (const item of items) {
    const canvas = generateBarcodeCanvas(item.value, item.type, item.options);
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      const base64 = dataUrl.replace("data:image/png;base64,", "");
      zip.file(`${item.filename || item.value}.png`, base64, { base64: true });
      validCount++;
    }
  }

  if (validCount === 0) {
    throw new Error("Could not generate any valid barcodes.");
  }

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, `barcodes-bulk-${new Date().getTime()}.zip`);
  return validCount;
}

export function encodeProductData(data: Record<string, any>): string {
  // Convert basic product form to compact string for barcode
  const parts = [];
  if (data.sku) parts.push(`SKU:${data.sku}`);
  if (data.price) parts.push(`$${data.price}`);
  if (parts.length > 0) return parts.join("-");
  return JSON.stringify(data).substring(0, 80); // Fallback, though limited by barcode length
}
