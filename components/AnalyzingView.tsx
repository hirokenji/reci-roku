"use client";

type AnalyzingViewProps = {
  photoUrl: string;
  error: string | null;
  onRetry: () => void;
  onBack: () => void;
};

export default function AnalyzingView({
  photoUrl,
  error,
  onRetry,
  onBack,
}: AnalyzingViewProps) {
  return (
    <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-night px-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-md"
      />
      <div className="absolute inset-0 bg-night/55" />

      <div className="relative z-10 flex flex-col items-center">
        {!error ? (
          <>
            <div className="relative h-16 w-16">
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-stamp/40" />
              <span className="absolute inset-2 flex items-center justify-center rounded-full bg-mist">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1d1a14" strokeWidth="1.8">
                  <path d="M3 7h3l2-3h8l2 3h3v13H3V7z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
              </span>
            </div>
            <p className="mt-6 font-mono text-[12px] tracking-[0.25em] text-mist/70">
              レシートを読み取っています
            </p>
            <p className="mt-1.5 text-[13px] text-mist/40">少々お待ちください…</p>
          </>
        ) : (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stamp/15">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b8402a" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
            </div>
            <p className="mt-5 max-w-xs text-center text-[14px] leading-relaxed text-mist/85">
              {error}
            </p>
            <div className="mt-7 flex gap-3">
              <button
                onClick={onBack}
                className="rounded-full bg-mist/10 px-5 py-2.5 text-[13px] font-medium text-mist transition active:scale-95"
              >
                撮り直す
              </button>
              <button
                onClick={onRetry}
                className="rounded-full bg-stamp px-5 py-2.5 text-[13px] font-bold text-mist transition active:scale-95"
              >
                再試行
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
