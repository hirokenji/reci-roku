"use client";

import { useMemo, useState } from "react";
import type { ParsedReceipt, ReceiptItem, AppSettings } from "@/lib/types";

type ReviewSheetProps = {
  photoUrl: string;
  receipt: ParsedReceipt;
  settings: AppSettings;
  onBack: () => void;
  onSaved: () => void;
};

function genId() {
  return Math.random().toString(36).slice(2, 9);
}

const yen = (n: number) =>
  new Intl.NumberFormat("ja-JP").format(Math.round(n || 0));

export default function ReviewSheet({
  photoUrl,
  receipt,
  settings,
  onBack,
  onSaved,
}: ReviewSheetProps) {
  const [storeName, setStoreName] = useState(receipt.storeName);
  const [date, setDate] = useState(
    receipt.date || new Date().toISOString().slice(0, 10),
  );
  const [items, setItems] = useState<ReceiptItem[]>(
    receipt.items.length > 0
      ? receipt.items
      : [{ id: genId(), name: "", amount: receipt.total || 0 }],
  );
  const [paymentMethod, setPaymentMethod] = useState(receipt.paymentMethod);
  const [category, setCategory] = useState(
    settings.defaultCategory || settings.categoryOptions[0] || "",
  );
  const [showPhoto, setShowPhoto] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const total = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0),
    [items],
  );

  const updateItem = (id: string, patch: Partial<ReceiptItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { id: genId(), name: "", amount: 0 }]);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const payload: ParsedReceipt = {
        storeName,
        date,
        items: items.filter((it) => it.name.trim() || it.amount),
        total,
        paymentMethod,
        notes: receipt.notes,
      };

      const res = await fetch("/api/save-to-notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receipt: payload, category, settings }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "登録に失敗しました");
      }
      setSaved(true);
      setTimeout(onSaved, 1100);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "登録に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center bg-ink px-8">
        <div className="animate-stamp flex h-28 w-28 -rotate-7 items-center justify-center rounded-full border-[3px] border-stamp text-stamp">
          <div className="flex flex-col items-center">
            <span className="font-mono text-[10px] tracking-[0.3em]">RECORDED</span>
            <span className="mt-1 font-mono text-[22px] font-bold">済</span>
          </div>
        </div>
        <p className="mt-7 font-mono text-xs tracking-[0.25em] text-mist/50">
          NOTION へ記録しました
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col bg-ink">
      {/* top bar */}
      <div className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <button
          onClick={onBack}
          className="flex h-9 items-center gap-1.5 rounded-full bg-mist/10 px-3 text-mist transition active:scale-95"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className="text-[13px] font-medium">撮り直す</span>
        </button>
        <span className="font-mono text-[11px] tracking-[0.2em] text-mist/50">
          内容を確認
        </span>
        <button
          onClick={() => setShowPhoto(true)}
          className="h-9 w-9 overflow-hidden rounded-full ring-2 ring-mist/20 transition active:scale-95"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoUrl} alt="撮影したレシート" className="h-full w-full object-cover" />
        </button>
      </div>

      {/* receipt card, scrollable */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="animate-rise mx-auto max-w-md rounded-[6px] bg-paper receipt-shadow">
          {/* header */}
          <div className="px-6 pt-6 pb-4 text-center">
            <p className="font-mono text-[10px] tracking-[0.3em] text-ink-soft">
              ご利用ありがとうございます
            </p>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="店名を入力"
              className="mt-2 w-full bg-transparent text-center text-[19px] font-bold text-ink placeholder:text-ink-soft/40 focus:outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="tabular mt-2 w-full bg-transparent text-center text-[13px] text-ink-soft focus:outline-none"
            />
          </div>

          <div className="border-t border-dashed border-rule-strong" />

          {/* items */}
          <div className="px-5 py-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-2 border-b border-rule py-2 last:border-b-0"
              >
                <span className="tabular w-5 shrink-0 text-[11px] text-ink-soft/60">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <input
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  placeholder="商品名"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-ink placeholder:text-ink-soft/40 focus:outline-none"
                />
                <span className="text-[12px] text-ink-soft">¥</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={item.amount || ""}
                  onChange={(e) =>
                    updateItem(item.id, { amount: Number(e.target.value) || 0 })
                  }
                  placeholder="0"
                  className="tabular w-20 bg-transparent text-right text-[14px] text-ink placeholder:text-ink-soft/40 focus:outline-none"
                />
                <button
                  onClick={() => removeItem(item.id)}
                  className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-soft/50 transition active:scale-90"
                  aria-label="削除"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}

            <button
              onClick={addItem}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-[12px] font-medium text-stamp transition active:scale-[0.98]"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 5v14M5 12h14" />
              </svg>
              品目を追加
            </button>
          </div>

          <div className="border-t border-dashed border-rule-strong" />

          {/* total */}
          <div className="flex items-center justify-between px-6 py-5">
            <span className="text-[15px] font-bold tracking-wide text-ink">合計</span>
            <span className="tabular text-[28px] font-black text-ink">
              ¥{yen(total)}
            </span>
          </div>

          <div className="border-t border-dashed border-rule-strong" />

          {/* payment + category */}
          <div className="space-y-3 px-6 py-5">
            <div className="flex items-center justify-between gap-3">
              <label className="text-[12px] font-medium text-ink-soft">支払い方法</label>
              <input
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="未入力"
                className="w-32 bg-transparent text-right text-[13px] text-ink placeholder:text-ink-soft/40 focus:outline-none"
              />
            </div>

            {settings.categoryOptions.length > 0 && (
              <div>
                <label className="mb-2 block text-[12px] font-medium text-ink-soft">
                  カテゴリ
                </label>
                <div className="flex flex-wrap gap-2">
                  {settings.categoryOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setCategory(opt)}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition active:scale-95 ${
                        category === opt
                          ? "bg-stamp text-mist"
                          : "bg-paper-dim text-ink-soft"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* perforated bottom edge */}
          <div className="perforation h-3 rounded-b-[6px]" />
        </div>

        {saveError && (
          <div className="mx-auto mt-4 max-w-md rounded-xl bg-stamp/15 px-4 py-3 text-[13px] leading-relaxed text-stamp">
            {saveError}
          </div>
        )}
      </div>

      {/* save button */}
      <div className="px-5 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-2">
        <button
          onClick={handleSave}
          disabled={saving || total === 0}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-stamp py-4 text-[15px] font-bold text-mist transition active:scale-[0.98] disabled:opacity-40"
        >
          {saving ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-mist/30 border-t-mist" />
              記録しています…
            </>
          ) : (
            <>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Notion に記録する
            </>
          )}
        </button>
      </div>

      {showPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/95 p-6"
          onClick={() => setShowPhoto(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt="撮影したレシート全体"
            className="max-h-full max-w-full rounded-lg object-contain receipt-shadow"
          />
        </div>
      )}
    </div>
  );
}
