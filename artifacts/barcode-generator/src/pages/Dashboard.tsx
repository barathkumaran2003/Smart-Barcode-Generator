import { useDashboardStats } from "@/hooks/use-local-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Barcode, TrendingUp, Activity, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BarcodePreview } from "@/components/BarcodePreview";
import { motion } from "framer-motion";

export function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <div className="animate-pulse flex h-full items-center justify-center text-primary">Loading dashboard...</div>;

  const statCards = [
    { title: "Total Barcodes", value: stats?.total || 0, icon: Barcode, color: "text-primary", bg: "bg-primary/10" },
    { title: "Generated This Week", value: stats?.thisWeek || 0, icon: TrendingUp, color: "text-accent", bg: "bg-accent/10" },
    { title: "Active Types", value: Object.keys(stats?.typeBreakdown || {}).length, icon: Activity, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground mt-1 text-lg">Here's what's happening with your barcodes today.</p>
        </div>
        <Link href="/generate" className="w-full md:w-auto">
          <Button size="lg" className="w-full md:w-auto shadow-lg shadow-primary/25 rounded-xl font-semibold gap-2">
            <Barcode className="w-5 h-5" />
            Generate New
          </Button>
        </Link>
      </div>

      {/* Hero Banner Image Example using generated background */}
      <div className="w-full rounded-2xl overflow-hidden relative h-48 shadow-xl border border-white/10 group">
        <img 
          src={`${import.meta.env.BASE_URL}images/dashboard-bg.png`} 
          alt="Dashboard Abstract Background" 
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-background/20" />
        <div className="relative h-full flex flex-col justify-center p-8 z-10">
          <h2 className="text-2xl font-bold text-white mb-2">Need a massive batch?</h2>
          <p className="text-white/80 max-w-md mb-4">Upload your CSV data and generate thousands of barcodes instantly using our bulk tool.</p>
          <Link href="/bulk">
            <Button variant="secondary" className="w-fit rounded-lg bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md">
              Try Bulk Upload <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="glass-panel border-0 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 group-hover:opacity-40 transition-all duration-500">
                <stat.icon className={`w-24 h-24 ${stat.color}`} />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-display font-bold text-foreground">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-semibold">Recent Barcodes</h2>
          <Link href="/history">
            <Button variant="link" className="text-primary pr-0">View all history <ArrowRight className="ml-1 w-4 h-4" /></Button>
          </Link>
        </div>
        
        {(!stats?.recent || stats.recent.length === 0) ? (
          <div className="text-center py-16 glass-panel rounded-2xl border-dashed">
            <Barcode className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">No barcodes yet</h3>
            <p className="text-muted-foreground mt-1 mb-6">Create your first barcode to get started.</p>
            <Link href="/generate">
              <Button>Generate Barcode</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {stats.recent.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass-panel group overflow-hidden border border-white/5 hover:border-primary/30 transition-colors">
                  <div className="bg-white/5 p-4 flex items-center justify-center border-b border-white/5">
                    <BarcodePreview 
                      value={item.value} 
                      type={item.type} 
                      options={item.options} 
                      className="w-full scale-75 transform origin-center shadow-none p-2 bg-transparent"
                    />
                  </div>
                  <div className="p-4">
                    <div className="font-semibold text-foreground truncate" title={item.label || item.value}>
                      {item.label || item.value}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground font-medium">
                        {item.type}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
