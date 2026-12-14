
export interface StoreSettings {
  storeName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  freeShippingThreshold: number;
  shippingCharge: number;
  lowStockLimit: number;
}

const SETTINGS_STORAGE_KEY = "bloopit-store-settings";

export const defaultStoreSettings: StoreSettings = {
  storeName: "Bloopit",
  tagline: "Little things. Lovely details.",
  contactEmail: "hello@bloopit.in",
  contactPhone: "",
  freeShippingThreshold: 999,
  shippingCharge: 49,
  lowStockLimit: 5,
};

export function getStoreSettings(): StoreSettings {
  if (typeof window === "undefined") {
    return defaultStoreSettings;
  }

  try {
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);

    if (!savedSettings) {
      return defaultStoreSettings;
    }

    return {
      ...defaultStoreSettings,
      ...JSON.parse(savedSettings),
    };
  } catch (error) {
    console.error("Failed to load store settings:", error);
    return defaultStoreSettings;
  }
}

export function saveStoreSettings(settings: StoreSettings): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(settings)
    );
  } catch (error) {
    console.error("Failed to save store settings:", error);
  }
}
