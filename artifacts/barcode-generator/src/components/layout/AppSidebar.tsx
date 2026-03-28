import { Link, useLocation } from "wouter";
import { 
  Barcode, 
  LayoutDashboard, 
  FileSpreadsheet, 
  History, 
  Settings,
  ScanLine
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Generate", url: "/generate", icon: Barcode },
  { title: "Bulk Upload", url: "/bulk", icon: FileSpreadsheet },
  { title: "History", url: "/history", icon: History },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar variant="inset" className="border-r border-white/5 bg-sidebar">
      <SidebarHeader className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3 px-2">
          <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
            <ScanLine className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg text-sidebar-foreground tracking-tight">SmartCode</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2 mt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50 mb-2">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={`
                        transition-all duration-200 py-5
                        ${isActive ? 'bg-primary/10 text-primary hover:bg-primary/15' : 'hover:bg-white/5 text-sidebar-foreground/80'}
                      `}
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-sidebar-foreground/50'}`} />
                        <span className="font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-2 text-xs text-sidebar-foreground/40 font-medium">
          <span>v1.0.0</span>
          <span className="flex-1 text-right">Built with Replit</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
