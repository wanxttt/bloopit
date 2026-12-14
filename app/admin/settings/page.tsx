
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  defaultStoreSettings,
  getStoreSettings,
  saveStoreSettings,
  type StoreSettings,
} from "@/lib/store-settings";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(
    defaultStoreSettings
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setSettings(getStoreSettings());
    setIsLoaded(true);
  }, []);

  function handleChange(
    field: keyof StoreSettings,
    value: string | number
  ) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
    setIsSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      settings.freeShippingThreshold < 0 ||
      settings.shippingCharge < 0 ||
      settings.lowStockLimit < 1
    ) {
      alert("Please enter valid shipping and stock values.");
      return;
    }

    saveStoreSettings(settings);
    setIsSaved(true);
  }

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] px-6 py-12">
        <p className="text-[#716D66]">Loading settings...</p>
      </main>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E5DED3] bg-[#FFFCF7] px-4 py-3 text-sm text-[#33312F] outline-none transition focus:border-[#6D5A8D]";

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin"
          className="text-sm text-[#716D66] transition hover:text-[#6D5A8D]"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B7AA5]">
            Store Management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#33312F] sm:text-4xl">
            Store Settings
          </h1>

          <p className="mt-2 text-sm text-[#716D66]">
            Manage your store information, shipping and inventory preferences.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#33312F]">
              Store Information
            </h2>

            <p className="mt-1 text-sm text-[#716D66]">
              Basic information about your Bloopit store.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Store Name
                </label>
                <input
                  required
                  value={settings.storeName}
                  onChange={(e) =>
                    handleChange("storeName", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Bloopit"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Store Tagline
                </label>
                <input
                  required
                  value={settings.tagline}
                  onChange={(e) =>
                    handleChange("tagline", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Little things. Lovely details."
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Contact Email
                </label>
                <input
                  required
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) =>
                    handleChange("contactEmail", e.target.value)
                  }
                  className={inputClass}
                  placeholder="hello@bloopit.in"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={settings.contactPhone}
                  onChange={(e) =>
                    handleChange("contactPhone", e.target.value)
                  }
                  className={inputClass}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#33312F]">
              Shipping Configuration
            </h2>

            <p className="mt-1 text-sm text-[#716D66]">
              Configure shipping charges for customer orders.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Free Shipping Above (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={settings.freeShippingThreshold}
                  onChange={(e) =>
                    handleChange(
                      "freeShippingThreshold",
                      Number(e.target.value)
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#33312F]">
                  Standard Shipping Charge (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={settings.shippingCharge}
                  onChange={(e) =>
                    handleChange(
                      "shippingCharge",
                      Number(e.target.value)
                    )
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#E8DDF5] p-4">
              <p className="text-sm text-[#514568]">
                Orders above ₹{settings.freeShippingThreshold || 0} will qualify
                for free shipping. Other orders will have a ₹
                {settings.shippingCharge || 0} shipping charge.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#33312F]">
              Inventory Preferences
            </h2>

            <p className="mt-1 text-sm text-[#716D66]">
              Set when products should be marked as low stock.
            </p>

            <div className="mt-6 max-w-sm">
              <label className="text-sm font-medium text-[#33312F]">
                Low Stock Alert Threshold
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={settings.lowStockLimit}
                onChange={(e) =>
                  handleChange("lowStockLimit", Number(e.target.value))
                }
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#8A857D]">
                Products with stock at or below this quantity should be
                considered low stock.
              </p>
            </div>
          </section>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#716D66]">
              {isSaved
                ? "✓ Settings saved successfully."
                : "Changes are saved locally in this browser."}
            </p>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSettings(defaultStoreSettings);
                  setIsSaved(false);
                }}
              >
                Reset
              </Button>

              <Button type="submit">
                Save Settings
              </Button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
