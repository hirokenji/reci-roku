"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type CameraViewProps = {
  onCapture: (dataUrl: string) => void;
  onOpenSettings: () => void;
  hasSettingsWarning: boolean;
};

export default function CameraView({
  onCapture,
  onOpenSettings,
  hasSettingsWarning,
}: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1920 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setReady(true);
    } catch {
      setError(
        "カメラを起動できませんでした。ブラウザのカメラ権限を確認するか、下のボタンから写真を選んでください。",
      );
      setReady(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [startCamera]);

  const handleShutter = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) return;

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);

    setFlash(true);
    setTimeout(() => setFlash(false), 160);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    onCapture(dataUrl);
  };

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onCapture(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-night">
      {/* video preview */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        playsInline
        muted
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* flash */}
      {flash && (
        <div className="absolute inset-0 z-30 bg-mist" style={{ opacity: 0.85 }} />
      )}

      {/* top bar */}
      <div
        className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-[max(1.1rem,env(safe-area-inset-top))]"
      >
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] tracking-[0.2em] text-mist/70">
            REC&#8201;01
          </span>
          <h1 className="text-[15px] font-bold text-mist">レシ録</h1>
        </div>
        <button
          onClick={onOpenSettings}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-mist/10 text-mist backdrop-blur-sm transition active:scale-90"
          aria-label="設定"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.32 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          {hasSettingsWarning && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-stamp ring-2 ring-night" />
          )}
        </button>
      </div>

      {/* receipt-shaped frame guide */}
      <div className="absolute inset-0 z-10 flex items-center justify-center px-10 pb-28 pt-16">
        <div className="relative h-[78%] w-[58%] max-w-[280px]">
          <div className="absolute -left-2 -top-2 h-8 w-8 border-l-[3px] border-t-[3px] border-mist/80 rounded-tl-md" />
          <div className="absolute -right-2 -top-2 h-8 w-8 border-r-[3px] border-t-[3px] border-mist/80 rounded-tr-md" />
          <div className="absolute -bottom-2 -left-2 h-8 w-8 border-b-[3px] border-l-[3px] border-mist/80 rounded-bl-md" />
          <div className="absolute -bottom-2 -right-2 h-8 w-8 border-b-[3px] border-r-[3px] border-mist/80 rounded-br-md" />
        </div>
      </div>

      {!ready && !error && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <p className="font-mono text-xs tracking-widest text-mist/60">
            カメラを起動しています…
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-x-6 top-1/2 z-20 -translate-y-1/2 rounded-2xl bg-mist/95 p-5 text-center receipt-shadow">
          <p className="text-sm leading-relaxed text-ink">{error}</p>
        </div>
      )}

      {/* bottom controls */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-10 pb-[max(2.2rem,env(safe-area-inset-bottom))] pt-6">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-mist/10 text-mist backdrop-blur-sm transition active:scale-90"
          aria-label="アルバムから選ぶ"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </button>

        <button
          onClick={handleShutter}
          disabled={!ready}
          className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-mist transition active:scale-90 disabled:opacity-40"
          aria-label="撮影する"
        >
          <span className="absolute inset-1 rounded-full ring-2 ring-night/10" />
          <span className="h-[58px] w-[58px] rounded-full bg-mist ring-[3px] ring-night/80" />
        </button>

        <div className="h-12 w-12" />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFilePicked}
        className="hidden"
      />
    </div>
  );
}
