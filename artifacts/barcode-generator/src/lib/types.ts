import { z } from "zod";

export const BarcodeTypes = ["CODE128", "EAN13", "UPC"] as const;
export type BarcodeType = typeof BarcodeTypes[number];

export const BarcodeOptionsSchema = z.object({
  width: z.number().min(1).max(5).default(2),
  height: z.number().min(20).max(300).default(100),
  lineColor: z.string().default("#ffffff"),
  background: z.string().default("transparent"),
  margin: z.number().min(0).max(50).default(10),
  displayValue: z.boolean().default(true),
});

export type BarcodeOptions = z.infer<typeof BarcodeOptionsSchema>;

export const ProductDataSchema = z.object({
  name: z.string().optional(),
  price: z.string().optional(),
  category: z.string().optional(),
  sku: z.string().optional(),
  description: z.string().optional(),
});

export type ProductData = z.infer<typeof ProductDataSchema>;

export const BarcodeEntrySchema = z.object({
  id: z.string(),
  value: z.string(),
  type: z.enum(BarcodeTypes),
  label: z.string().optional(),
  options: BarcodeOptionsSchema,
  productData: ProductDataSchema.optional(),
  createdAt: z.string(),
});

export type BarcodeEntry = z.infer<typeof BarcodeEntrySchema>;

export const AppSettingsSchema = z.object({
  defaultType: z.enum(BarcodeTypes).default("CODE128"),
  defaultOptions: BarcodeOptionsSchema.default({
    width: 2,
    height: 100,
    lineColor: "#ffffff",
    background: "transparent",
    margin: 10,
    displayValue: true,
  }),
  theme: z.enum(["dark", "light"]).default("dark"),
});

export type AppSettings = z.infer<typeof AppSettingsSchema>;
