import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { UploadCloud, FileType, CheckCircle2, AlertCircle, Play, ArchiveRestore, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useSettings, useSaveBulkBarcodes } from "@/hooks/use-local-data";
import { createBulkZip, encodeProductData } from "@/lib/barcode-utils";

interface ParsedRow {
  name?: string;
  price?: string;
  category?: string;
  sku?: string;
  value?: string;
  [key: string]: any;
}

export function BulkUpload() {
  const { data: settings } = useSettings();
  const saveMutation = useSaveBulkBarcodes();
  
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<ParsedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      setError("Please upload a valid CSV file");
      return;
    }
    
    setFile(file);
    setError(null);
    setData([]);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`CSV parsing error: ${results.errors[0].message}`);
        } else {
          setData(results.data as ParsedRow[]);
          toast.success(`Loaded ${results.data.length} rows`);
        }
      },
      error: (err) => {
        setError(err.message);
      }
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1
  });

  const clearFile = () => {
    setFile(null);
    setData([]);
    setError(null);
    setProgress(0);
  };

  const handleGenerate = async () => {
    if (data.length === 0) return;
    
    setIsProcessing(true);
    setProgress(10);
    
    try {
      const type = settings?.defaultType || "CODE128";
      const options = settings?.defaultOptions || { width: 2, height: 100, lineColor: "#ffffff", background: "transparent", margin: 10, displayValue: true };
      
      const itemsToGenerate = data.map((row, index) => {
        // Find best value
        let val = row.value || row.sku;
        if (!val) {
          val = encodeProductData(row);
        }
        
        return {
          value: val,
          type,
          options,
          label: row.name || row.label || undefined,
          filename: `barcode_${row.sku || index}`,
          productData: row, // Save full row as product data
        };
      }).filter(item => item.value);

      setProgress(40);
      
      // Save to history
      await saveMutation.mutateAsync(itemsToGenerate.map(({filename, ...rest}) => rest));
      
      setProgress(60);
      toast.success("Saved to history!");

      // Download ZIP
      toast.info("Generating ZIP file...");
      await createBulkZip(itemsToGenerate);
      
      setProgress(100);
      toast.success("Bulk generation complete!");
      
    } catch (err: any) {
      setError(err.message || "Generation failed");
      toast.error("Process failed");
    } finally {
      setTimeout(() => setIsProcessing(false), 1000);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold">Bulk Upload</h1>
        <p className="text-muted-foreground mt-1">Generate hundreds of barcodes instantly from a CSV file.</p>
      </div>

      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div 
            key="dropzone"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <div 
              {...getRootProps()} 
              className={`
                glass-panel border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300
                ${isDragActive ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-white/20 hover:border-primary/50 hover:bg-white/5'}
                ${error ? 'border-destructive/50 bg-destructive/5' : ''}
              `}
            >
              <input {...getInputProps()} />
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center border border-white/10 shadow-xl">
                <UploadCloud className={`w-10 h-10 ${isDragActive ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <h3 className="text-2xl font-semibold mb-2">
                {isDragActive ? "Drop your CSV here" : "Click or drag CSV file here"}
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                CSV should contain columns like <code className="bg-black/30 px-1 py-0.5 rounded text-xs">sku</code>, <code className="bg-black/30 px-1 py-0.5 rounded text-xs">name</code>, <code className="bg-black/30 px-1 py-0.5 rounded text-xs">price</code> or <code className="bg-black/30 px-1 py-0.5 rounded text-xs">value</code>.
              </p>
              
              {error && (
                <div className="mt-6 inline-flex items-center gap-2 text-destructive bg-destructive/10 px-4 py-2 rounded-lg font-medium">
                  <AlertCircle className="w-5 h-5" /> {error}
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="glass-panel p-6 overflow-hidden relative">
              <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/20 text-primary rounded-xl">
                    <FileType className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{file.name}</h3>
                    <p className="text-muted-foreground text-sm">{data.length} valid rows found • {(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" onClick={clearFile} disabled={isProcessing} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4 mr-2" /> Remove
                </Button>
              </div>

              {isProcessing ? (
                <div className="py-12 space-y-6 max-w-md mx-auto text-center">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <ArchiveRestore className="w-8 h-8 text-primary absolute inset-0 m-auto" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Generating ZIP File...</h3>
                    <p className="text-muted-foreground text-sm mb-4">Rendering canvases and compressing {data.length} items.</p>
                    <Progress value={progress} className="h-2 w-full" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-white/5 bg-black/20">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs uppercase bg-black/40 text-muted-foreground sticky top-0 backdrop-blur-md">
                        <tr>
                          {Object.keys(data[0] || {}).slice(0, 5).map(key => (
                            <th key={key} className="px-6 py-3 font-semibold">{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {data.slice(0, 10).map((row, i) => (
                          <tr key={i} className="hover:bg-white/5 transition-colors">
                            {Object.values(row).slice(0, 5).map((val, j) => (
                              <td key={j} className="px-6 py-3 text-foreground/80 truncate max-w-[150px]">{String(val)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {data.length > 10 && (
                      <div className="p-3 text-center text-xs text-muted-foreground bg-black/40 border-t border-white/5">
                        ... and {data.length - 10} more rows
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex justify-end gap-4">
                    <Button 
                      size="lg" 
                      onClick={handleGenerate} 
                      className="px-8 font-semibold shadow-lg shadow-primary/25 rounded-xl gap-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Generate {data.length} Barcodes
                    </Button>
                  </div>
                </>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
