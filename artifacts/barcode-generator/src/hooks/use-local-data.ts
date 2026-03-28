import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarcodeEntry, AppSettings, AppSettingsSchema } from "@/lib/types";

const HISTORY_KEY = "barcode_history";
const SETTINGS_KEY = "barcode_settings";

// --- History Hooks ---

export function useHistory() {
  return useQuery({
    queryKey: [HISTORY_KEY],
    queryFn: () => {
      const data = localStorage.getItem(HISTORY_KEY);
      if (!data) return [] as BarcodeEntry[];
      try {
        return JSON.parse(data) as BarcodeEntry[];
      } catch (e) {
        console.error("Failed to parse history", e);
        return [];
      }
    }
  });
}

export function useSaveBarcode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Omit<BarcodeEntry, "id" | "createdAt">) => {
      const existing = localStorage.getItem(HISTORY_KEY);
      const history: BarcodeEntry[] = existing ? JSON.parse(existing) : [];
      
      const newEntry: BarcodeEntry = {
        ...entry,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      
      history.unshift(newEntry);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      return newEntry;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HISTORY_KEY] }),
  });
}

export function useDeleteBarcode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const existing = localStorage.getItem(HISTORY_KEY);
      if (!existing) return;
      
      const history: BarcodeEntry[] = JSON.parse(existing);
      const filtered = history.filter(h => h.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HISTORY_KEY] }),
  });
}

export function useClearHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      localStorage.removeItem(HISTORY_KEY);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HISTORY_KEY] }),
  });
}

export function useSaveBulkBarcodes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entries: Omit<BarcodeEntry, "id" | "createdAt">[]) => {
      const existing = localStorage.getItem(HISTORY_KEY);
      const history: BarcodeEntry[] = existing ? JSON.parse(existing) : [];
      
      const newEntries = entries.map(entry => ({
        ...entry,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }));
      
      localStorage.setItem(HISTORY_KEY, JSON.stringify([...newEntries, ...history]));
      return newEntries;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HISTORY_KEY] }),
  });
}

// --- Settings Hooks ---

export function useSettings() {
  return useQuery({
    queryKey: [SETTINGS_KEY],
    queryFn: () => {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return AppSettingsSchema.parse({});
      try {
        const parsed = JSON.parse(data);
        return AppSettingsSchema.parse(parsed);
      } catch (e) {
        console.error("Failed to parse settings", e);
        return AppSettingsSchema.parse({});
      }
    }
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: Partial<AppSettings>) => {
      const currentData = localStorage.getItem(SETTINGS_KEY);
      const current = currentData ? JSON.parse(currentData) : AppSettingsSchema.parse({});
      
      const updated = { ...current, ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      
      // Apply theme
      if (updated.theme === 'light') {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      }
      
      return updated;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [SETTINGS_KEY] }),
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard_stats", HISTORY_KEY],
    queryFn: () => {
      const data = localStorage.getItem(HISTORY_KEY);
      const history: BarcodeEntry[] = data ? JSON.parse(data) : [];
      
      const total = history.length;
      const thisWeek = history.filter(h => {
        const date = new Date(h.createdAt);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        return diffDays <= 7;
      }).length;
      
      const typeBreakdown = history.reduce((acc, curr) => {
        acc[curr.type] = (acc[curr.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        total,
        thisWeek,
        recent: history.slice(0, 5),
        typeBreakdown
      };
    }
  });
}
