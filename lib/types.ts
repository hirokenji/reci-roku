export type ReceiptItem = {
  id: string;
  name: string;
  amount: number;
};

export type ParsedReceipt = {
  storeName: string;
  date: string; // YYYY-MM-DD
  items: ReceiptItem[];
  total: number;
  paymentMethod: string;
  notes: string;
};

export type AppSettings = {
  anthropicApiKey: string;
  notionApiKey: string;
  notionDatabaseId: string;
  categoryPropertyName: string;
  categoryOptions: string[];
  defaultCategory: string;
  storePropertyName: string;
  titlePropertyName: string;
  pricePropertyName: string;
  datePropertyName: string;
  memoPropertyName: string;
};

export const DEFAULT_SETTINGS: AppSettings = {
  anthropicApiKey: "",
  notionApiKey: "",
  notionDatabaseId: "",
  categoryPropertyName: "支出目的",
  categoryOptions: ["消費", "浪費", "投資", "外食・お菓子等"],
  defaultCategory: "消費",
  storePropertyName: "お店",
  titlePropertyName: "項目",
  pricePropertyName: "値段",
  datePropertyName: "日付",
  memoPropertyName: "支出メモ",
};

export const SETTINGS_STORAGE_KEY = "reci-roku:settings";
