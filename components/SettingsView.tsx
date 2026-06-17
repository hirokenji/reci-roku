"use client";

import { useState } from "react";
import type { AppSettings } from "@/lib/types";

type SettingsViewProps = {
  settings: AppSettings;
  onSave: (s: AppSettings) => void;
  onClose: () => void;
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-[12.5px] font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-rule bg-mist px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-soft/50 focus:border-stamp focus:outline-none";

export default function SettingsView({
  settings,
  onSave,
  onClose,
}: SettingsViewProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [categoryInput, setCategoryInput] = useState("");
  const [showKeys, setShowKeys] = useState(false);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const addCategory = () => {
    const v = categoryInput.trim();
    if (!v || form.categoryOptions.includes(v)) return;
    update("categoryOptions", [...form.categoryOptions, v]);
    setCategoryInput("");
  };

  const removeCategory = (c: string) => {
    update(
      "categoryOptions",
      form.categoryOptions.filter((o) => o !== c),
    );
    if (form.defaultCategory === c) {
      update("defaultCategory", form.categoryOptions[0] || "");
    }
  };

  const handleSave = () => {
    onSave(form);
    onClose();
  };

  return (
    <div className="flex h-dvh w-full flex-col bg-paper">
      <div className="flex items-center justify-between border-b border-rule px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
        <button
          onClick={onClose}
          className="text-[13px] font-medium text-ink-soft transition active:scale-95"
        >
          キャンセル
        </button>
        <h2 className="text-[15px] font-bold text-ink">設定</h2>
        <button
          onClick={handleSave}
          className="text-[13px] font-bold text-stamp transition active:scale-95"
        >
          保存
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <section className="mb-7">
          <h3 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-ink-soft">
            API 接続
          </h3>

          <Field
            label="Anthropic API キー"
            hint="console.anthropic.com で発行したキー。レシート画像の読み取りに使います。"
          >
            <input
              type={showKeys ? "text" : "password"}
              value={form.anthropicApiKey}
              onChange={(e) => update("anthropicApiKey", e.target.value)}
              placeholder="sk-ant-..."
              className={inputClass}
              autoComplete="off"
            />
          </Field>

          <Field
            label="Notion API キー（インテグレーションシークレット）"
            hint="Notion の「連携アプリ」で発行したシークレットキー。"
          >
            <input
              type={showKeys ? "text" : "password"}
              value={form.notionApiKey}
              onChange={(e) => update("notionApiKey", e.target.value)}
              placeholder="ntn_..."
              className={inputClass}
              autoComplete="off"
            />
          </Field>

          <Field
            label="Notion データベース ID"
            hint="登録先データベースのURLに含まれる32文字のID。"
          >
            <input
              value={form.notionDatabaseId}
              onChange={(e) => update("notionDatabaseId", e.target.value)}
              placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className={inputClass}
              autoComplete="off"
            />
          </Field>

          <button
            onClick={() => setShowKeys((v) => !v)}
            className="text-[12px] font-medium text-stamp"
          >
            {showKeys ? "キーを隠す" : "キーを表示する"}
          </button>
        </section>

        <section className="mb-7">
          <h3 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-ink-soft">
            カテゴリ
          </h3>

          <div className="mb-3 flex flex-wrap gap-2">
            {form.categoryOptions.map((c) => (
              <button
                key={c}
                onClick={() => update("defaultCategory", c)}
                className={`group relative rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition active:scale-95 ${
                  form.defaultCategory === c
                    ? "bg-stamp text-mist"
                    : "bg-paper-dim text-ink-soft"
                }`}
              >
                {c}
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCategory(c);
                  }}
                  className="ml-1.5 opacity-60"
                >
                  ×
                </span>
              </button>
            ))}
          </div>
          <p className="mb-2 text-[11.5px] text-ink-soft">
            タップで初期選択カテゴリに設定。× で削除。
          </p>

          <div className="flex gap-2">
            <input
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCategory()}
              placeholder="新しいカテゴリ名"
              className={inputClass}
            />
            <button
              onClick={addCategory}
              className="shrink-0 rounded-lg bg-ink px-4 text-[13px] font-medium text-mist transition active:scale-95"
            >
              追加
            </button>
          </div>
        </section>

        <section className="mb-7">
          <h3 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-ink-soft">
            Notion プロパティ名
          </h3>
          <p className="mb-3 text-[11.5px] leading-relaxed text-ink-soft">
            データベースのプロパティ名と一致させてください。
          </p>

          <Field label="タイトル（項目名）プロパティ">
            <input
              value={form.titlePropertyName}
              onChange={(e) => update("titlePropertyName", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="金額プロパティ（数値）">
            <input
              value={form.pricePropertyName}
              onChange={(e) => update("pricePropertyName", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="日付プロパティ">
            <input
              value={form.datePropertyName}
              onChange={(e) => update("datePropertyName", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="メモプロパティ（テキスト）">
            <input
              value={form.memoPropertyName}
              onChange={(e) => update("memoPropertyName", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="カテゴリプロパティ（セレクト）">
            <input
              value={form.categoryPropertyName}
              onChange={(e) => update("categoryPropertyName", e.target.value)}
              className={inputClass}
            />
          </Field>
        </section>

        <p className="pb-6 text-center text-[11px] text-ink-soft/60">
          すべての情報はこの端末のブラウザ内にのみ保存されます。
        </p>
      </div>
    </div>
  );
}
