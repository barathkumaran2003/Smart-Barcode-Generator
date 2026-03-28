import { useState } from "react";
import { useHistory, useDeleteBarcode, useClearHistory } from "@/hooks/use-local-data";
import { BarcodePreview } from "@/components/BarcodePreview";
import { downloadBarcodeCanvas, generateBarcodeCanvas, createBulkZip } from "@/lib/barcode-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Trash2, Calendar, FileArchive, ShieldAlert } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function History() {
  const { data: history = [], isLoading } = useHistory();
  const deleteMutation = useDeleteBarcode();
  const clearMutation = useClearHistory();
  
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");

  const filteredHistory = history.filter(item => {
    const matchesSearch = (item.value.toLowerCase().includes(search.toLowerCase())) || 
                          (item.label?.toLowerCase().includes(search.toLowerCase()));
    const matchesType = filterType === "ALL" || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
    toast.success("Barcode deleted");
  };

  const handleDownloadSingle = (item: any) => {
    const canvas = generateBarcodeCanvas(item.value, item.type, item.options);
    if (canvas) {
      downloadBarcodeCanvas(canvas, `barcode-${item.label || item.value}`);
      toast.success("Downloaded!");
    } else {
      toast.error("Failed to generate for download");
    }
  };

  const handleExportAll = async () => {
    if (filteredHistory.length === 0) return;
    toast.info("Preparing ZIP export...");
    try {
      const items = filteredHistory.map(h => ({
        value: h.value,
        type: h.type,
        options: h.options,
        filename: `barcode_${h.id.substring(0,8)}`
      }));
      await createBulkZip(items);
      toast.success("Export complete");
    } catch (e) {
      toast.error("Export failed");
    }
  };

  if (isLoading) return <div className="text-primary flex justify-center py-20 animate-pulse font-medium">Loading history...</div>;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">History</h1>
          <p className="text-muted-foreground mt-1">Manage and export your previously generated barcodes.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExportAll} disabled={filteredHistory.length === 0} className="bg-background/50 border-white/10 gap-2">
            <FileArchive className="w-4 h-4 text-primary" /> Export View as ZIP
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={history.length === 0} className="bg-destructive/10 text-destructive hover:bg-destructive hover:text-white border-none gap-2">
                <Trash2 className="w-4 h-4" /> Clear All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="glass-panel border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-destructive" />
                  Are you absolutely sure?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-foreground/70">
                  This action cannot be undone. This will permanently delete your entire barcode generation history from local storage.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-white/5 border-white/10 hover:bg-white/10">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => {
                  clearMutation.mutate();
                  toast.success("History cleared");
                }} className="bg-destructive text-white hover:bg-destructive/90">
                  Yes, delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by value or label..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background/50 border-white/10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[180px] bg-background/50 border-white/10">
            <SelectValue placeholder="Filter type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Formats</SelectItem>
            <SelectItem value="CODE128">CODE128</SelectItem>
            <SelectItem value="EAN13">EAN-13</SelectItem>
            <SelectItem value="UPC">UPC-A</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl border-dashed">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground opacity-50" />
          </div>
          <h3 className="text-xl font-medium text-foreground">No results found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredHistory.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="glass-panel group overflow-hidden border-white/5 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col h-full">
                  <div className="bg-white/10 p-6 flex-1 flex items-center justify-center border-b border-white/5 relative">
                    <BarcodePreview 
                      value={item.value} 
                      type={item.type} 
                      options={item.options} 
                      className="w-full scale-90 transform origin-center shadow-none p-2 bg-transparent"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    <div>
                      <div className="font-semibold text-lg text-foreground truncate" title={item.label || item.value}>
                        {item.label || item.value}
                      </div>
                      <div className="text-sm text-muted-foreground font-mono mt-1">
                        {item.value}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="px-2 py-1 rounded bg-secondary text-secondary-foreground font-medium border border-white/5">
                        {item.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {format(new Date(item.createdAt), 'MMM d, yyyy')}
                      </span>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-white/5 mt-auto">
                      <Button variant="secondary" size="sm" onClick={() => handleDownloadSingle(item)} className="flex-1 bg-white/5 hover:bg-white/10 text-foreground border border-white/5">
                        <Download className="w-4 h-4 mr-2" /> Download
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)} className="bg-destructive/10 text-destructive hover:bg-destructive hover:text-white border-none shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
