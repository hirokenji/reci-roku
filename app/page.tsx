"use client";

import { useEffect, useState } from "react";
import CameraView from "@/components/CameraView";
import AnalyzingView from "@/components/AnalyzingView";
import ReviewSheet from "@/components/ReviewSheet";
import SettingsView from "@/components/SettingsView";
import {
  AppSettings,
  DEFAULT_SETTINGS,
  ParsedReceipt,
  SETTINGS_STORAGE_KEY,
} from "@/lib/types";

type Screen = "camera" | "analyzing" | "review" | "settings";

function dataUrlToBase64(dataUrl: string) {
  const [meta, data] = dataUrl.split(",");
  const mediaType = meta.match(/data:(.*);base64/)?.[1] || "image/jpeg";
  return { mediaType, data };
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("camera");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ParsedReceipt | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const persistSettings = (s: AppSettings) => {
    setSettings(s);
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(s));
  };

  const runAnalysis = async (photo: string) => {
    setScreen("analyzing");
    setAnalyzeError(null);
    try {
      const { mediaType, data } = dataUrlToBase64(photo);
      const res = await fetch("/api/parse-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: data,
          mediaType,
          apiKey: settings.anthropicApiKey,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "解析に失敗しました");
      }
      const parsed = json.result as Partial<ParsedReceipt>;
      setReceipt({
        storeName: parsed.storeName || "",
        date: parsed.date || "",
        items: (parsed.items || []).map((it, i) => ({
          id: `${Date.now()}-${i}`,
          name: it.name || "",
          amount: Number(it.amount) || 0,
        })),
        total: Number(parsed.total) || 0,
        paymentMethod: parsed.paymentMethod || "",
        notes: parsed.notes || "",
      });
      setScreen("review");
    } catch (e) {
      setAnalyzeError(e instanceof Error ? e.message : "解析に失敗しました");
    }
  };

  const handleCapture = (photo: string) => {
    setPhotoUrl(photo);
    runAnalysis(photo);
  };

  const handleBackToCamera = () => {
    setPhotoUrl(null);
    setReceipt(null);
    setAnalyzeError(null);
    setScreen("camera");
  };

  if (!hydrated) {
    return <div className="h-dvh w-full bg-night" />;
  }

  const needsSetup =
    !settings.anthropicApiKey || !settings.notionApiKey || !settings.notionDatabaseId;

  return (
    <main className="h-dvh w-full overflow-hidden bg-night">
      {screen === "camera" && (
        <CameraView
          onCapture={handleCapture}
          onOpenSettings={() => setScreen("settings")}
          hasSettingsWarning={needsSetup}
        />
      )}

      {screen === "analyzing" && photoUrl && (
        <AnalyzingView
          photoUrl={photoUrl}
          error={analyzeError}
          onRetry={() => runAnalysis(photoUrl)}
          onBack={handleBackToCamera}
        />
      )}

      {screen === "review" && photoUrl && receipt && (
        <ReviewSheet
          photoUrl={photoUrl}
          receipt={receipt}
          settings={settings}
          onBack={handleBackToCamera}
          onSaved={handleBackToCamera}
        />
      )}

      {screen === "settings" && (
        <SettingsView
          settings={settings}
          onSave={persistSettings}
          onClose={() => setScreen("camera")}
        />
      )}
    </main>
  );
}
