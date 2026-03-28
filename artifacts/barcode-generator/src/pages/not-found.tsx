import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }}
        className="glass-panel p-12 rounded-3xl max-w-md w-full text-center border border-white/10"
      >
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>
        <h1 className="text-4xl font-display font-bold mb-2 text-foreground">404</h1>
        <p className="text-muted-foreground mb-8 text-lg">The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/">
          <Button size="lg" className="w-full rounded-xl shadow-lg shadow-primary/20 gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
