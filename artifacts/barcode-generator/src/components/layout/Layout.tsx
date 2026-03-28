import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { motion } from "framer-motion";

export function Layout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "17rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full bg-mesh text-foreground overflow-hidden selection:bg-primary/30">
        <AppSidebar />
        
        <div className="flex flex-col flex-1 relative overflow-hidden">
          <header className="flex h-14 items-center gap-4 border-b border-white/5 bg-background/50 backdrop-blur-md px-6 z-10">
            <SidebarTrigger className="hover:bg-white/10 text-foreground/80" />
            <div className="h-4 w-px bg-white/10" />
            <div className="text-sm font-medium text-foreground/60 tracking-wide">
              Smart Barcode Generator
            </div>
          </header>
          
          <main className="flex-1 overflow-y-auto p-4 md:p-8 z-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="max-w-6xl mx-auto h-full"
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
