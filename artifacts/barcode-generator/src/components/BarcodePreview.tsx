import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { BarcodeOptions } from "@/lib/types";

interface BarcodePreviewProps {
  value: string;
  type: string;
  options: BarcodeOptions;
  label?: string;
  className?: string;
  onError?: (error: string) => void;
  onSuccess?: () => void;
}

export function BarcodePreview({ value, type, options, label, className, onError, onSuccess }: BarcodePreviewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    
    // Clear previous error
    setErrorMsg(null);

    // Skip empty values gracefully
    if (!value || value.trim() === "") {
      setErrorMsg("Enter a value to generate preview");
      if (onError) onError("Empty value");
      return;
    }

    try {
      JsBarcode(svgRef.current, value, {
        format: type,
        width: options.width,
        height: options.height,
        lineColor: options.lineColor,
        background: options.background === "transparent" ? undefined : options.background,
        margin: options.margin,
        displayValue: options.displayValue,
        fontOptions: "bold",
        font: "Inter",
        textAlign: "center",
        textPosition: "bottom",
        textMargin: 6,
        fontSize: 16,
        valid: (valid: boolean) => {
          if (!valid) {
            throw new Error(`Invalid value for ${type}`);
          }
        }
      });
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Invalid barcode data";
      setErrorMsg(msg);
      if (onError) onError(msg);
    }
  }, [value, type, options, onError, onSuccess]);

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-xl bg-white relative overflow-hidden ${className || ""}`}>
      {label && <span className="mb-2 font-semibold text-gray-800 tracking-tight z-10">{label}</span>}
      
      {errorMsg ? (
        <div className="h-[100px] flex items-center justify-center text-red-500/80 font-medium text-sm text-center px-4">
          {errorMsg}
        </div>
      ) : (
        <svg 
          ref={svgRef} 
          className="max-w-full drop-shadow-sm z-10 transition-all duration-300"
        />
      )}
      
      {/* Subtle background grid pattern to show transparent backgrounds */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
    </div>
  );
}
