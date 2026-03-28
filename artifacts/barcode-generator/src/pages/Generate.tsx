import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import { Download, Copy, Printer, Save, Shuffle, Settings2, SlidersHorizontal, Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { BarcodePreview } from "@/components/BarcodePreview";

import { useSettings, useSaveBarcode } from "@/hooks/use-local-data";
import { BarcodeTypes, BarcodeOptionsSchema } from "@/lib/types";
import { encodeProductData, generateBarcodeCanvas } from "@/lib/barcode-utils";

const SimpleFormSchema = z.object({
  value: z.string().min(1, "Value is required"),
  label: z.string().optional(),
});

const ProductFormSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  name: z.string().optional(),
  price: z.string().optional(),
  category: z.string().optional(),
  label: z.string().optional(),
});

export function Generate() {
  const { data: settings } = useSettings();
  const saveMutation = useSaveBarcode();
  
  const [activeTab, setActiveTab] = useState("simple");
  const [type, setType] = useState<string>(settings?.defaultType || "CODE128");
  const [options, setOptions] = useState(settings?.defaultOptions || {
    width: 2, height: 100, lineColor: "#ffffff", background: "transparent", margin: 10, displayValue: true
  });
  
  const [previewValue, setPreviewValue] = useState("1234567890");
  const [previewLabel, setPreviewLabel] = useState("");
  const [isValid, setIsValid] = useState(true);

  // Forms
  const simpleForm = useForm({
    resolver: zodResolver(SimpleFormSchema),
    defaultValues: { value: "1234567890", label: "" }
  });

  const productForm = useForm({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: { sku: "", name: "", price: "", category: "", label: "" }
  });

  // Watchers to update preview live
  simpleForm.watch((value, { name }) => {
    if (activeTab === "simple") {
      setPreviewValue(value.value || "");
      setPreviewLabel(value.label || "");
    }
  });

  productForm.watch((value) => {
    if (activeTab === "product") {
      const data = { sku: value.sku, name: value.name, price: value.price, category: value.category };
      setPreviewValue(encodeProductData(data));
      setPreviewLabel(value.label || value.name || "");
    }
  });

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    if (val === "simple") {
      const vals = simpleForm.getValues();
      setPreviewValue(vals.value);
      setPreviewLabel(vals.label);
    } else {
      const vals = productForm.getValues();
      setPreviewValue(encodeProductData(vals));
      setPreviewLabel(vals.label || vals.name || "");
    }
  };

  const handleSave = async () => {
    if (!isValid || !previewValue) {
      toast.error("Cannot save invalid barcode");
      return;
    }

    try {
      let productData = undefined;
      if (activeTab === "product") {
        const pd = productForm.getValues();
        productData = { sku: pd.sku, name: pd.name, price: pd.price, category: pd.category };
      }

      await saveMutation.mutateAsync({
        value: previewValue,
        type: type as any,
        label: previewLabel,
        options,
        productData
      });
      toast.success("Barcode saved to history");
    } catch (e) {
      toast.error("Failed to save barcode");
    }
  };

  const handleDownload = () => {
    if (!isValid) return;
    const canvas = generateBarcodeCanvas(previewValue, type, options);
    if (canvas) {
      canvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, `barcode-${previewLabel || previewValue}.png`);
          toast.success("Barcode downloaded!");
        }
      });
    } else {
      toast.error("Download failed");
    }
  };

  const handlePrint = () => {
    if (!isValid) return;
    const canvas = generateBarcodeCanvas(previewValue, type, options);
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      const windowContent = `
        <!DOCTYPE html>
        <html>
        <head><title>Print Barcode</title></head>
        <body style="display:flex;justify-content:center;align-items:center;height:100vh;margin:0;">
          <img src="${dataUrl}" style="max-width:100%;height:auto;" />
          <script>window.onload = function() { window.print(); window.close(); }</script>
        </body>
        </html>
      `;
      const printWin = window.open('', '', 'width=600,height=400');
      if (printWin) {
        printWin.document.write(windowContent);
        printWin.document.close();
      }
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(previewValue);
    toast.success("Value copied to clipboard");
  };

  const generateRandom = () => {
    const random = Math.floor(Math.random() * 10000000000).toString().padStart(10, "0");
    if (activeTab === "simple") {
      simpleForm.setValue("value", random);
      setPreviewValue(random);
    } else {
      productForm.setValue("sku", `SKU-${random}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
      {/* Left Column: Form Controls */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Generate Barcode</h1>
          <p className="text-muted-foreground mt-1">Configure and create high-quality barcodes.</p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50 p-1 rounded-xl mb-6">
            <TabsTrigger value="simple" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">Simple Input</TabsTrigger>
            <TabsTrigger value="product" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">Product Details</TabsTrigger>
          </TabsList>
          
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-3xl rounded-full pointer-events-none" />
            
            <TabsContent value="simple" className="mt-0 space-y-4 relative z-10">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Barcode Value</Label>
                  <button type="button" onClick={generateRandom} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Shuffle className="w-3 h-3" /> Random
                  </button>
                </div>
                <Input 
                  {...simpleForm.register("value")} 
                  className="bg-background/50 border-white/10 focus-visible:border-primary text-lg font-mono py-6"
                  placeholder="e.g. 1234567890" 
                />
              </div>
              <div className="space-y-2">
                <Label>Label (Optional)</Label>
                <Input 
                  {...simpleForm.register("label")} 
                  className="bg-background/50 border-white/10"
                  placeholder="Displayed above the barcode" 
                />
              </div>
            </TabsContent>
            
            <TabsContent value="product" className="mt-0 space-y-4 relative z-10">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <div className="flex justify-between">
                    <Label>SKU / ID *</Label>
                    <button type="button" onClick={generateRandom} className="text-xs text-primary hover:underline flex items-center gap-1">
                      <Shuffle className="w-3 h-3" /> Random
                    </button>
                  </div>
                  <Input {...productForm.register("sku")} className="bg-background/50 border-white/10" placeholder="SKU-123" />
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label>Price</Label>
                  <Input {...productForm.register("price")} className="bg-background/50 border-white/10" placeholder="19.99" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Product Name / Label</Label>
                  <Input {...productForm.register("name")} className="bg-background/50 border-white/10" placeholder="Widget Pro" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Category</Label>
                  <Input {...productForm.register("category")} className="bg-background/50 border-white/10" placeholder="Electronics" />
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>

        {/* Style Controls */}
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Appearance & Settings</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label>Barcode Format</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="bg-background/50 border-white/10">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent>
                  {BarcodeTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 flex items-center justify-between md:justify-start md:gap-8 pt-6">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="display-value" 
                  checked={options.displayValue} 
                  onCheckedChange={v => setOptions({...options, displayValue: v})} 
                />
                <Label htmlFor="display-value">Show text below</Label>
              </div>
            </div>

            <div className="space-y-4 md:col-span-2 bg-black/20 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 mb-2 text-sm font-medium text-foreground/80">
                <Settings2 className="w-4 h-4" /> Dimensions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="text-xs text-muted-foreground">Width Base</Label>
                    <span className="text-xs font-mono">{options.width}</span>
                  </div>
                  <Slider 
                    min={1} max={4} step={1} 
                    value={[options.width]} 
                    onValueChange={([v]) => setOptions({...options, width: v})} 
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="text-xs text-muted-foreground">Height (px)</Label>
                    <span className="text-xs font-mono">{options.height}</span>
                  </div>
                  <Slider 
                    min={40} max={200} step={10} 
                    value={[options.height]} 
                    onValueChange={([v]) => setOptions({...options, height: v})} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Sticky Preview & Actions */}
      <div className="lg:col-span-5 xl:col-span-4 relative">
        <div className="sticky top-20 space-y-6">
          <div className="glass-panel p-6 rounded-3xl shadow-2xl shadow-black/50 border border-white/10 flex flex-col items-center">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground w-full text-center mb-6">Live Preview</h3>
            
            <div className="w-full bg-[url('https://transparenttextures.com/patterns/cubes.png')] bg-white rounded-xl p-2 relative group min-h-[200px] flex items-center justify-center">
              <BarcodePreview
                value={previewValue}
                type={type}
                options={options}
                label={previewLabel}
                className="w-full shadow-lg border border-black/5"
                onError={() => setIsValid(false)}
                onSuccess={() => setIsValid(true)}
              />
              
              {/* Copy button overlay */}
              {isValid && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                  <Button variant="secondary" onClick={copyToClipboard} className="gap-2 bg-white text-black hover:bg-gray-100 border-none shadow-xl">
                    <Copy className="w-4 h-4" /> Copy Value
                  </Button>
                </div>
              )}
            </div>

            <div className="w-full mt-6 grid grid-cols-2 gap-3">
              <Button 
                onClick={handleDownload} 
                disabled={!isValid || !previewValue}
                className="col-span-2 w-full py-6 text-base font-semibold shadow-lg shadow-primary/20 rounded-xl"
              >
                <Download className="w-5 h-5 mr-2" /> Download PNG
              </Button>
              
              <Button 
                variant="secondary" 
                onClick={handlePrint} 
                disabled={!isValid || !previewValue}
                className="w-full rounded-xl"
              >
                <Printer className="w-4 h-4 mr-2" /> Print
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleSave} 
                disabled={!isValid || !previewValue}
                className="w-full rounded-xl border-white/20 bg-background/50"
              >
                <Save className="w-4 h-4 mr-2" /> Save
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
