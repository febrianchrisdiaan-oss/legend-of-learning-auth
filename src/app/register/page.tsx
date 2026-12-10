// src/app/register/page.tsx
"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Script from "next/script";
import { Press_Start_2P } from "next/font/google";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const pixelFont = Press_Start_2P({ weight: "400", subsets: ["latin"], display: "swap" });

declare global {
  interface Window {
    onTurnstileSuccess?: (token: string) => void;
    turnstile?: { reset: () => void };
  }
}

type Mode = "password" | "otp";

interface Firefly {
  id: number;
  left: number;
  top: number;
  delay: number;
  duration: number;
  size: number;
}

function createFireflies(): Firefly[] {
  return Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: (i * 37) % 90 + 5,
    top: (i * 53) % 90 + 5,
    delay: (i * 17) % 8,
    duration: 10 + ((i * 7) % 10),
    size: 2 + ((i * 3) % 2),
  }));
}

/* ============ SLIME MASCOT (Sama dengan Halaman Login & Profil) ============ */
function SlimeSprite({ frame, lookAway }: { frame: "normal" | "melt" | "angry"; lookAway?: boolean }) {
  const bodyFill = frame === "angry" ? "#ff4d4d" : "#55ff88";
  const bodyShade = frame === "angry" ? "#cc0000" : "#00cc55";
  const bodyLight = frame === "angry" ? "#ffcccc" : "#ccffdd";

  return (
    <svg width="84" height="84" viewBox="0 0 24 24" shapeRendering="crispEdges">
      {frame === "normal" && (
        <>
          <polygon points="5,4 7,4 7,8 5,8" fill={bodyFill} />
          <rect x="5" y="4" width="1" height="2" fill={bodyLight} />
          <polygon points="17,3 19,3 19,8 17,8" fill={bodyFill} />
          <rect x="17" y="3" width="1" height="2" fill={bodyLight} />

          <polygon points="6,8 18,8 20,13 22,18 22,21 2,21 2,18 4,13" fill={bodyFill} stroke={bodyShade} strokeWidth="0.5" />

          <polygon points="12,9 17,9 17,11 15,12 12,12" fill={bodyLight} opacity="0.8" />
          <polygon points="4,17 7,17 7,19 4,19" fill={bodyLight} opacity="0.6" />
        </>
      )}

      {frame === "melt" && (
        <>
          <polygon points="3,12 5,12 6,15 4,15" fill={bodyFill} />
          <polygon points="19,13 21,13 20,16 18,16" fill={bodyFill} />

          <polygon points="2,15 22,15 23,19 21,22 3,22 1,19" fill={bodyFill} stroke={bodyShade} strokeWidth="0.5" />

          <rect x="4" y="22" width="2" height="3" fill={bodyFill} />
          <rect x="5" y="25" width="1" height="1.5" fill={bodyFill} />

          <rect x="11" y="22" width="3" height="4" fill={bodyFill} />
          <rect x="12" y="26" width="1" height="2" fill={bodyFill} />

          <rect x="18" y="22" width="2" height="2" fill={bodyFill} />
          <rect x="6" y="16" width="4" height="2" fill={bodyLight} opacity="0.6" />
        </>
      )}

      {frame === "angry" && (
        <>
          <polygon points="4,2 7,4 6,8 3,6" fill={bodyFill} />
          <polygon points="20,2 17,4 18,8 21,6" fill={bodyFill} />

          <polygon points="6,9 18,9 21,13 18,16 22,20 16,19 12,22 8,19 2,20 6,16 3,13" fill={bodyFill} stroke={bodyShade} strokeWidth="0.5" />
          <rect x="8" y="10" width="3" height="2" fill={bodyLight} opacity="0.6" />
        </>
      )}

      <g style={{ transform: lookAway ? "translateX(-4px)" : "translateX(0)", transition: "transform 0.3s" }}>
        {frame === "angry" ? (
          <>
            <polygon points="7,12 10,14 7,15" fill="#5a1a0f" />
            <polygon points="17,12 14,14 17,15" fill="#5a1a0f" />
          </>
        ) : lookAway ? (
          <>
            <rect x="6" y="14" width="2" height="2" fill="#15241a" />
            <rect x="16" y="14" width="2" height="2" fill="#15241a" />
          </>
        ) : (
          <>
            <rect x="7" y={frame === "melt" ? 17 : 14} width="2" height="2" fill="#15241a" />
            <rect x="15" y={frame === "melt" ? 17 : 14} width="2" height="2" fill="#15241a" />
            <path
              d="M10 15 v1 h1 v-1 h2 v1 h1 v-1"
              fill="none"
              stroke="#15241a"
              strokeWidth="0.8"
              style={{ transform: frame === "melt" ? "translateY(3px)" : "none" }}
            />
          </>
        )}
      </g>
    </svg>
  );
}

function SlimeMascot({ passwordFocused, hidden }: { passwordFocused: boolean; hidden: boolean }) {
  const [idle, setIdle] = useState(false);
  const [angry, setAngry] = useState(false);
  const clicksRef = useRef(0);
  const clickWindowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleIdle = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 12000);
  }, []);

  useEffect(() => {
    scheduleIdle();
    function onAnyInput(): void {
      setIdle(false);
      scheduleIdle();
    }
    window.addEventListener("mousemove", onAnyInput);
    window.addEventListener("keydown", onAnyInput);
    return () => {
      window.removeEventListener("mousemove", onAnyInput);
      window.removeEventListener("keydown", onAnyInput);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      if (clickWindowTimer.current) clearTimeout(clickWindowTimer.current);
    };
  }, [scheduleIdle]);

  function handleClick(): void {
    if (hidden) return;
    setIdle(false);
    scheduleIdle();
    clicksRef.current += 1;
    if (clickWindowTimer.current) clearTimeout(clickWindowTimer.current);
    clickWindowTimer.current = setTimeout(() => {
      clicksRef.current = 0;
    }, 900);

    if (clicksRef.current >= 5) {
      clicksRef.current = 0;
      setAngry(true);
      setTimeout(() => setAngry(false), 2000);
    }
  }

  const frame: "normal" | "melt" | "angry" = angry ? "angry" : idle ? "melt" : "normal";

  return (
    <div
      className={`relative flex flex-col items-center select-none transition-transform duration-700 ${
        hidden ? "translate-y-20 opacity-0" : "translate-y-0 opacity-100"
      }`}
      style={{ height: 82 }}
    >
      <div onClick={handleClick} className="slime-wrap" title="Klik aku 5x cepat!">
        <div className="slime-frame" style={{ opacity: frame === "normal" ? 1 : 0 }}>
          <SlimeSprite frame="normal" lookAway={passwordFocused} />
        </div>
        <div className="slime-frame" style={{ opacity: frame === "melt" ? 1 : 0 }}>
          <SlimeSprite frame="melt" lookAway={passwordFocused} />
        </div>
        <div className="slime-frame" style={{ opacity: frame === "angry" ? 1 : 0 }}>
          <SlimeSprite frame="angry" lookAway={passwordFocused} />
        </div>
      </div>
    </div>
  );
}

/* ============ MATA KOSMIK & RETAKAN RUANG ============ */
function CosmicEye({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <>
      <div className="space-crack" />

      <div className="cosmic-entity">
        <div className="galaxy-dark-aura" />
        <svg width="250" height="250" viewBox="0 0 24 24" shapeRendering="crispEdges" className="cosmic-eye-svg">
          <path d="M12,2 C18,2 22,6 22,12 C22,18 18,22 12,22 C6,22 2,18 2,12 C2,6 6,2 12,2 Z" fill="#ff53c7" />
          <path d="M12,3 C17,3 21,7 21,12 C21,17 17,21 12,21 C7,21 3,17 3,12 C3,7 7,3 12,3 Z" fill="#ffdf40" />
          <path d="M12,4 C16,4 19,8 19,12 C19,16 16,19 12,19 C8,19 5,16 5,12 C5,8 8,4 12,4 Z" fill="#8a3fd1" />

          <polygon points="12,7 18,12 12,17 6,12" fill="#ffffff" />

          <circle cx="12" cy="12" r="4.5" fill="#0077ff" />
          <circle cx="12" cy="12" r="2.5" fill="#000000" />

          <rect x="10" y="9" width="1.5" height="1.5" fill="#ffffff" />

          <rect x="3" y="4" width="1" height="1" fill="#ffdf40" />
          <rect x="20" y="5" width="1" height="1" fill="#ffdf40" />
          <rect x="4" y="20" width="1" height="1" fill="#40ffff" />
          <rect x="21" y="19" width="1" height="1" fill="#ffdf40" />
        </svg>
      </div>
    </>
  );
}

export default function RegisterPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"siswa" | "guru">("siswa");
  const [organization, setOrganization] = useState("");
  const [grade, setGrade] = useState("");
  const [gender, setGender] = useState<"L" | "P" | "">("");

  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [captchaToken, setCaptchaToken] = useState("");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fireflies, setFireflies] = useState<Firefly[]>(createFireflies);
  const [cosmicActive, setCosmicActive] = useState(false);
  const cosmicTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    window.onTurnstileSuccess = (token: string): void => setCaptchaToken(token);
    return () => {
      window.onTurnstileSuccess = undefined;
      if (cosmicTimer.current) clearTimeout(cosmicTimer.current);
    };
  }, []);

  function handleCatchFirefly(id: number): void {
    const remaining = fireflies.filter((firefly) => firefly.id !== id);
    setFireflies(remaining);

    if (remaining.length === 0) {
      setCosmicActive(true);
      cosmicTimer.current = setTimeout(() => {
        setCosmicActive(false);
        setFireflies(createFireflies());
      }, 12000);
    }
  }

  function flashError(text: string): void {
    setMessage({ text, isError: true });
    setShake(true);
    setTimeout(() => setShake(false), 420);
  }

  function resetCaptcha(): void {
    window.turnstile?.reset();
    setCaptchaToken("");
  }

  function handleTurnstileLoad(): void {
    window.onTurnstileSuccess = (token: string): void => setCaptchaToken(token);
  }

  async function handlePasswordRegister(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setMessage(null);

    if (!captchaToken) {
      return flashError("Selesaikan verifikasi captcha dulu.");
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        captchaToken,
        data: {
          username,
          role,
          organization,
          grade,
          gender: gender || null,
        },
      },
    });
    setLoading(false);
    resetCaptcha();

    if (error) {
      return flashError(error.message);
    }
    setMessage({ text: "Berhasil daftar! Cek email untuk verifikasi, lalu login.", isError: false });
  }

  async function handleGoogleRegister(): Promise<void> {
    setMessage(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/profile` },
    });
    if (error) flashError(error.message);
  }

  async function handleSendOtp(): Promise<void> {
    setMessage(null);
    if (!email) {
      return flashError("Isi email dulu.");
    }
    if (!captchaToken) {
      return flashError("Selesaikan verifikasi captcha dulu.");
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { captchaToken, shouldCreateUser: true },
    });
    setLoading(false);
    resetCaptcha();

    if (error) {
      return flashError(error.message);
    }
    setOtpSent(true);
    setMessage({ text: "Kode OTP terkirim! Cek email kamu.", isError: false });
  }

  async function handleVerifyOtp(): Promise<void> {
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: otpCode, type: "email" });
    setLoading(false);

    if (error) {
      return flashError(error.message);
    }
    router.push("/profile");
  }

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer onLoad={handleTurnstileLoad} />

      <svg width="0" height="0" style={{ position: "absolute", zIndex: -1 }}>
        <filter id="fabricWarp" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" seed="10" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="25" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <CosmicEye active={cosmicActive} />

      <main
        className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-10"
        style={{ background: "radial-gradient(ellipse at 50% 0%, #1f3326 0%, #0f1b13 55%, #0a120d 100%)" }}
      >
        {/* Kunang-Kunang Interaktif */}
        <div className="absolute inset-0 z-0">
          {fireflies.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => handleCatchFirefly(f.id)}
              className="firefly"
              title="Tangkap!"
              style={{
                left: `${f.left}%`,
                top: `${f.top}%`,
                width: `${f.size * 3}px`,
                height: `${f.size * 3}px`,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.duration}s`,
              }}
            />
          ))}
        </div>

        <div className="relative w-full max-w-sm z-10 flex flex-col items-center">
          <SlimeMascot passwordFocused={passwordFocused} hidden={cosmicActive} />

          <div
            className={`quest-board w-full rounded-lg p-7 -mt-1 transition-all duration-1000 ${
              shake ? "board-shake" : ""
            } ${cosmicActive ? "distort-mode" : ""}`}
          >
            <div className="text-center mb-7">
              <p className="text-[10px] tracking-[0.2em] text-[#8fae8a] mb-3">REKRUT PETUALANG</p>
              <h1 className={`${pixelFont.className} text-[15px] leading-relaxed text-[#f1ead9]`}>
                Legends of
                <br />
                Learning
              </h1>
            </div>

            {/* Tab Mode Daftar */}
            <div className="relative flex mb-6 bg-[#0d1710] rounded-md p-1 border border-[#2a3f2a]">
              <div
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded bg-[#e8b84b] transition-transform duration-300 ease-out"
                style={{ transform: mode === "password" ? "translateX(0)" : "translateX(calc(100% + 8px))" }}
              />
              <button
                type="button"
                onClick={() => {
                  setMode("password");
                  setMessage(null);
                }}
                className={`relative flex-1 py-2 text-sm font-medium rounded transition-colors duration-300 ${
                  mode === "password" ? "text-[#1a2a1a]" : "text-[#a9b8ac]"
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("otp");
                  setMessage(null);
                }}
                className={`relative flex-1 py-2 text-sm font-medium rounded transition-colors duration-300 ${
                  mode === "otp" ? "text-[#1a2a1a]" : "text-[#a9b8ac]"
                }`}
              >
                Kode OTP
              </button>
            </div>

            {mode === "password" ? (
              <form onSubmit={handlePasswordRegister} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="quest-input"
                />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  className="quest-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="quest-input"
                />

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "siswa" | "guru")}
                  className="quest-input quest-select"
                >
                  <option value="siswa">Peran: Siswa</option>
                  <option value="guru">Peran: Guru</option>
                </select>

                <input
                  type="text"
                  placeholder="Sekolah / Organisasi (opsional)"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="quest-input"
                />

                {role === "siswa" && (
                  <input
                    type="text"
                    placeholder="Kelas (misal: 5 SD)"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="quest-input"
                  />
                )}

                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "L" | "P" | "")}
                  className="quest-input quest-select"
                >
                  <option value="">Jenis kelamin (opsional)</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>

                <div
                  className="cf-turnstile"
                  data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                  data-callback="onTurnstileSuccess"
                />

                <button type="submit" disabled={loading} className="quest-button">
                  {loading ? "Mencatat gulungan..." : "Daftar"}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="quest-input"
                />

                {!otpSent ? (
                  <>
                    <div
                      className="cf-turnstile"
                      data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                      data-callback="onTurnstileSuccess"
                    />
                    <button onClick={handleSendOtp} disabled={loading} type="button" className="quest-button">
                      {loading ? "Mengirim merpati..." : "Kirim Kode OTP"}
                    </button>
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Masukkan 6 digit kode"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="quest-input text-center tracking-[0.4em]"
                    />
                    <button onClick={handleVerifyOtp} disabled={loading} type="button" className="quest-button">
                      {loading ? "Memverifikasi..." : "Verifikasi & Masuk"}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 my-5">
              <div className="h-px flex-1 bg-[#2a3f2a]" />
              <span className="text-[10px] text-[#6b8068]">atau</span>
              <div className="h-px flex-1 bg-[#2a3f2a]" />
            </div>

            <button onClick={handleGoogleRegister} type="button" className="quest-button-secondary">
              Daftar dengan Google
            </button>

            {message && (
              <p className="text-sm text-center mt-4" style={{ color: message.isError ? "#e2645a" : "#7cb87a" }}>
                {message.text}
              </p>
            )}

            <p className="text-sm text-center mt-5 text-[#8fae8a]">
              Sudah punya akun?{" "}
              <a href="/login" className="text-[#e8b84b] underline underline-offset-2">
                Masuk
              </a>
            </p>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .quest-board {
          background: linear-gradient(180deg, #192a1b 0%, #142216 100%);
          border: 1px solid #3a5238;
          box-shadow: 0 0 0 1px rgba(232, 184, 75, 0.08), 0 0 40px rgba(232, 184, 75, 0.06),
            0 20px 50px rgba(0, 0, 0, 0.5);
          animation: torchGlow 4s ease-in-out infinite;
          position: relative;
        }
        .distort-mode {
          animation: fabricWarpAnim 12s ease-in-out forwards;
        }
        @keyframes fabricWarpAnim {
          0% {
            filter: none;
          }
          30% {
            filter: url(#fabricWarp);
          }
          50% {
            filter: url(#fabricWarp) hue-rotate(30deg) brightness(0.8);
            box-shadow: 0 0 100px rgba(138, 63, 209, 0.8);
          }
          80% {
            filter: url(#fabricWarp);
          }
          100% {
            filter: none;
          }
        }

        @keyframes torchGlow {
          0%,
          100% {
            box-shadow: 0 0 0 1px rgba(232, 184, 75, 0.08), 0 0 40px rgba(232, 184, 75, 0.06),
              0 20px 50px rgba(0, 0, 0, 0.5);
          }
          50% {
            box-shadow: 0 0 0 1px rgba(232, 184, 75, 0.14), 0 0 55px rgba(232, 184, 75, 0.12),
              0 20px 50px rgba(0, 0, 0, 0.5);
          }
        }
        .board-shake {
          animation: shake 0.4s ease;
        }
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-6px);
          }
          40% {
            transform: translateX(5px);
          }
          60% {
            transform: translateX(-4px);
          }
          80% {
            transform: translateX(3px);
          }
        }

        .quest-input {
          width: 100%;
          padding: 11px 12px;
          background: #0d1710;
          border: 1px solid #2a3f2a;
          border-radius: 6px;
          color: #f1ead9;
          font-size: 14px;
          outline: none;
          color-scheme: dark;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .quest-input:focus {
          border-color: #e8b84b;
          box-shadow: 0 0 0 3px rgba(232, 184, 75, 0.15);
        }
        .quest-select option {
          background: #0d1710;
          color: #f1ead9;
        }

        .quest-button {
          width: 100%;
          padding: 11px;
          background: #e8b84b;
          color: #1a2a1a;
          font-weight: 600;
          font-size: 14px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: transform 0.08s ease, background 0.2s ease;
        }
        .quest-button:hover:not(:disabled) {
          background: #f0c766;
        }
        .quest-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .quest-button-secondary {
          width: 100%;
          padding: 11px;
          background: transparent;
          color: #f1ead9;
          font-weight: 500;
          font-size: 14px;
          border: 1px solid #3a5238;
          border-radius: 6px;
          cursor: pointer;
          transition: border-color 0.2s ease;
        }
        .quest-button-secondary:hover {
          border-color: #e8b84b;
        }

        .firefly {
          position: absolute;
          border-radius: 50%;
          background: #e8b84b;
          box-shadow: 0 0 10px 4px rgba(232, 184, 75, 0.8);
          opacity: 0;
          animation: drift linear infinite;
          border: none;
          cursor: crosshair;
          outline: none;
          transition: transform 0.2s;
        }
        .firefly:hover {
          transform: scale(1.5);
          background: #fff;
        }
        @keyframes drift {
          0% {
            opacity: 0;
            transform: translate(0, 0);
          }
          10% {
            opacity: 0.9;
          }
          50% {
            transform: translate(40px, -60px);
          }
          90% {
            opacity: 0.9;
          }
          100% {
            opacity: 0;
            transform: translate(-30px, -120px);
          }
        }

        /* --- Slime --- */
        .slime-wrap {
          position: relative;
          width: 84px;
          height: 84px;
          cursor: pointer;
          z-index: 15;
          animation: slimeBob 2.6s ease-in-out infinite;
        }
        @keyframes slimeBob {
          0%,
          100% {
            transform: translateY(0) scaleY(1);
          }
          50% {
            transform: translateY(-4px) scaleY(0.96);
          }
        }
        .slime-frame {
          position: absolute;
          inset: 0;
          transition: opacity 0.5s ease;
          filter: drop-shadow(0 6px 6px rgba(0, 0, 0, 0.4));
        }

        /* --- Easter Egg: Retakan Ruang & Mata Kosmik --- */
        .space-crack {
          position: fixed;
          top: 0;
          left: 0;
          width: 300px;
          height: 300px;
          z-index: 2;
          pointer-events: none;
          background: radial-gradient(circle at top left, #8a3fd1 0%, transparent 60%);
          clip-path: polygon(0 0, 100% 0, 80% 10%, 40% 40%, 10% 80%, 0 100%);
          animation: crackOpen 12s ease-in-out forwards;
        }
        @keyframes crackOpen {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          10% {
            opacity: 1;
            transform: scale(1);
            box-shadow: inset 0 0 50px #ff53c7;
          }
          90% {
            opacity: 1;
            transform: scale(1);
          }
          100% {
            opacity: 0;
            transform: scale(0.5);
          }
        }

        .cosmic-entity {
          position: fixed;
          top: -300px;
          left: -300px;
          z-index: 5;
          pointer-events: none;
          animation: diagonalFly 12s linear forwards;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .galaxy-dark-aura {
          position: absolute;
          width: 800px;
          height: 800px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0, 0, 0, 1) 15%, rgba(40, 10, 60, 0.8) 40%, transparent 70%);
          animation: auraSpin 10s linear infinite;
        }
        .cosmic-eye-svg {
          position: relative;
          z-index: 6;
          animation: eyePulse 3s ease-in-out infinite;
          filter: drop-shadow(0 0 30px #ff53c7);
        }

        @keyframes diagonalFly {
          0% {
            transform: translate(0, 0) scale(0.5) rotate(-20deg);
          }
          50% {
            transform: translate(60vw, 60vh) scale(1.5) rotate(0deg);
          }
          100% {
            transform: translate(120vw, 120vh) scale(0.5) rotate(20deg);
          }
        }
        @keyframes auraSpin {
          0% {
            transform: rotate(0deg) scale(1);
          }
          50% {
            transform: rotate(180deg) scale(1.1);
          }
          100% {
            transform: rotate(360deg) scale(1);
          }
        }
        @keyframes eyePulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
      `}</style>
    </>
  );
}