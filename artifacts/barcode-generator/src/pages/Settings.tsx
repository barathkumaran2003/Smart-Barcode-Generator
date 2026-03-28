import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Save, Monitor, Moon, Sun, SlidersHorizontal, Settings2 } from "lucide-react";

import { useSettings, useUpdateSettings } from "@/hooks/use-local-data";
import { AppSettingsSchema, AppSettings, BarcodeTypes } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";

export function Settings() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const form = useForm<AppSettings>({
    resolver: zodResolver(AppSettingsSchema),
    defaultValues: {
      defaultType: "CODE128",
      defaultOptions: {
        width: 2,
        height: 100,
        lineColor: "#ffffff",
        background: "transparent",
        margin: 10,
        displayValue: true,
      },
      theme: "dark"
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset(settings);
    }
  }, [settings, form]);

  const onSubmit = async (data: AppSettings) => {
    try {
      await updateSettings.mutateAsync(data);
      toast.success("Settings saved successfully!");
    } catch (e) {
      toast.error("Failed to save settings");
    }
  };

  if (isLoading) return <div className="p-8 text-primary animate-pulse">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold">Preferences</h1>
        <p className="text-muted-foreground mt-1">Customize your generator defaults and app experience.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          {/* App Settings */}
          <Card className="glass-panel border-white/10 overflow-hidden">
            <CardHeader className="bg-white/5 border-b border-white/5 pb-4">
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" /> Application
              </CardTitle>
              <CardDescription>General interface settings</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <FormField
                control={form.control}
                name="theme"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 bg-black/20 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Color Theme</FormLabel>
                      <FormDescription>
                        Switch between light and dark mode
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-[140px] bg-background/50 border-white/10">
                          <SelectValue placeholder="Select theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dark">
                            <div className="flex items-center gap-2"><Moon className="w-4 h-4"/> Dark Mode</div>
                          </SelectItem>
                          <SelectItem value="light">
                            <div className="flex items-center gap-2"><Sun className="w-4 h-4"/> Light Mode</div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Barcode Defaults */}
          <Card className="glass-panel border-white/10 overflow-hidden">
            <CardHeader className="bg-white/5 border-b border-white/5 pb-4">
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-primary" /> Barcode Defaults
              </CardTitle>
              <CardDescription>Set the default values for the generator</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              
              <FormField
                control={form.control}
                name="defaultType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Default Format</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background/50 border-white/10 max-w-sm">
                          <SelectValue placeholder="Select a format" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BarcodeTypes.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/10">
                <FormField
                  control={form.control}
                  name="defaultOptions.width"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between pb-2">
                        <FormLabel>Line Width</FormLabel>
                        <span className="text-sm font-mono text-primary">{field.value}</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1} max={5} step={1}
                          value={[field.value]}
                          onValueChange={(val) => field.onChange(val[0])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="defaultOptions.height"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between pb-2">
                        <FormLabel>Height</FormLabel>
                        <span className="text-sm font-mono text-primary">{field.value}px</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={20} max={200} step={10}
                          value={[field.value]}
                          onValueChange={(val) => field.onChange(val[0])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="defaultOptions.margin"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between pb-2">
                        <FormLabel>Margin</FormLabel>
                        <span className="text-sm font-mono text-primary">{field.value}px</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={0} max={50} step={5}
                          value={[field.value]}
                          onValueChange={(val) => field.onChange(val[0])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="defaultOptions.displayValue"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 bg-black/20 p-4 mt-6">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Display Value</FormLabel>
                        <FormDescription>
                          Show numbers below the barcode
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button 
              type="submit" 
              size="lg" 
              className="px-8 shadow-lg shadow-primary/25 rounded-xl font-semibold gap-2"
              disabled={updateSettings.isPending}
            >
              {updateSettings.isPending ? "Saving..." : <><Save className="w-4 h-4" /> Save Preferences</>}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
