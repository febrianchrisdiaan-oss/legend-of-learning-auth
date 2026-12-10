// src/app/profile/page.tsx
"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { Press_Start_2P } from "next/font/google";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/client";

const pixelFont = Press_Start_2P({ weight: "400", subsets: ["latin"], display: "swap" });

interface Firefly {
  id: number;
  left: number;
  top: number;
  delay: number;
  duration: number;
  size: number;
}

/* ============ SLIME MASCOT (Sama dengan Halaman Login) ============ */
function SlimeSprite({ frame }: { frame: "normal" | "melt" | "angry" }) {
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

      <g>
        {frame === "angry" ? (
          <>
            <polygon points="7,12 10,14 7,15" fill="#5a1a0f" />
            <polygon points="17,12 14,14 17,15" fill="#5a1a0f" />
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

function SlimeMascot() {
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
    <div className="relative flex flex-col items-center select-none" style={{ height: 82 }}>
      <div onClick={handleClick} className="slime-wrap" title="Klik aku 5x cepat!">
        <div className="slime-frame" style={{ opacity: frame === "normal" ? 1 : 0 }}>
          <SlimeSprite frame="normal" />
        </div>
        <div className="slime-frame" style={{ opacity: frame === "melt" ? 1 : 0 }}>
          <SlimeSprite frame="melt" />
        </div>
        <div className="slime-frame" style={{ opacity: frame === "angry" ? 1 : 0 }}>
          <SlimeSprite frame="angry" />
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shake, setShake] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [fireflies] = useState<Firefly[]>(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: (i * 37) % 90 + 5,
      top: (i * 53) % 90 + 5,
      delay: (i * 17) % 8,
      duration: 10 + ((i * 7) % 10),
      size: 2 + ((i * 3) % 2),
    }))
  );

  // Field yang bisa diedit
  const [fullname, setFullname] = useState("");
  const [organization, setOrganization] = useState("");
  const [grade, setGrade] = useState("");
  const [gender, setGender] = useState<"L" | "P" | "">("");

  useEffect(() => {
    async function loadProfile(): Promise<void> {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error || !data) {
        setMessage({ text: "Gagal memuat gulungan profil.", isError: true });
        setLoading(false);
        return;
      }

      const p = data as Profile;
      setProfile(p);
      setFullname(p.fullname ?? "");
      setOrganization(p.organization ?? "");
      setGrade(p.grade ?? "");
      setGender((p.gender as "L" | "P" | null) ?? "");
      setLoading(false);
    }

    loadProfile();
  }, [router, supabase]);

  function flashError(text: string): void {
    setMessage({ text, isError: true });
    setShake(true);
    setTimeout(() => setShake(false), 420);
  }

  async function handleSave(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from("profiles")
      .update({
        fullname,
        organization,
        grade,
        gender: gender || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    setSaving(false);

    if (error) {
      flashError(error.message);
      return;
    }
    setMessage({ text: "Gulungan profil berhasil disimpan!", isError: false });
  }

  async function handleSignOut(): Promise<void> {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      <main
        className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-10"
        style={{ background: "radial-gradient(ellipse at 50% 0%, #1f3326 0%, #0f1b13 55%, #0a120d 100%)" }}
      >
        {/* Kunang-Kunang Latar Belakang */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          {fireflies.map((f) => (
            <span
              key={f.id}
              className="firefly"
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

        <div className="relative w-full max-w-md z-10 flex flex-col items-center">
          <SlimeMascot />

          <div className={`quest-board w-full rounded-lg p-7 -mt-1 ${shake ? "board-shake" : ""}`}>
            {loading ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-[10px] tracking-[0.2em] text-[#8fae8a]">MEMUAT</p>
                <p className={`${pixelFont.className} text-xs text-[#f1ead9] animate-pulse`}>
                  Membuka Gulungan...
                </p>
              </div>
            ) : !profile ? (
              <div className="py-8 text-center space-y-5">
                <p className="text-sm text-[#e2645a]">{message?.text ?? "Profil tidak ditemukan."}</p>
                <button onClick={handleSignOut} type="button" className="quest-button-secondary">
                  Kembali ke Papan Login
                </button>
              </div>
            ) : (
              <>
                {/* Header Kartu Karakter */}
                <div className="text-center mb-6">
                  <p className="text-[10px] tracking-[0.2em] text-[#8fae8a] mb-3">STATUS PETUALANG</p>
                  <h1 className={`${pixelFont.className} text-[15px] leading-relaxed text-[#f1ead9]`}>
                    Profil Karakter
                  </h1>

                  <div className="mt-4 inline-flex flex-col items-center bg-[#0d1710] border border-[#2a3f2a] rounded-md px-5 py-2.5">
                    <span className="text-[11px] text-[#8fae8a]">Username</span>
                    <span className="text-sm font-semibold text-[#f1ead9] mt-0.5">{profile.username}</span>
                    <span className="mt-2 px-3 py-0.5 rounded text-[11px] font-medium bg-[#e8b84b]/15 text-[#e8b84b] border border-[#e8b84b]/40 capitalize">
                      {profile.role}
                    </span>
                  </div>
                </div>

                {/* Form Edit Profil */}
                <form onSubmit={handleSave} className="space-y-3.5">
                  <div>
                    <label className="block text-xs text-[#8fae8a] mb-1.5">Nama Lengkap</label>
                    <input
                      type="text"
                      value={fullname}
                      onChange={(e) => setFullname(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="quest-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#8fae8a] mb-1.5">Sekolah / Organisasi</label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Nama sekolah atau guild"
                      className="quest-input"
                    />
                  </div>

                  {profile.role === "siswa" && (
                    <div>
                      <label className="block text-xs text-[#8fae8a] mb-1.5">Kelas</label>
                      <input
                        type="text"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="misal: 5 SD"
                        className="quest-input"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-[#8fae8a] mb-1.5">Jenis Kelamin</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as "L" | "P" | "")}
                      className="quest-input quest-select"
                    >
                      <option value="">Belum diisi</option>
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                    </select>
                  </div>

                  <div className="pt-2">
                    <button type="submit" disabled={saving} className="quest-button">
                      {saving ? "Menyimpan gulungan..." : "Simpan Perubahan"}
                    </button>
                  </div>
                </form>

                {message && (
                  <p
                    className="text-sm text-center mt-4"
                    style={{ color: message.isError ? "#e2645a" : "#7cb87a" }}
                  >
                    {message.text}
                  </p>
                )}

                <div className="flex items-center gap-3 my-5">
                  <div className="h-px flex-1 bg-[#2a3f2a]" />
                  <span className="text-[10px] text-[#6b8068]">opsi</span>
                  <div className="h-px flex-1 bg-[#2a3f2a]" />
                </div>

                <button onClick={handleSignOut} type="button" className="quest-button-danger">
                  Keluar dari Quest
                </button>
              </>
            )}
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

        .quest-button-danger {
          width: 100%;
          padding: 11px;
          background: rgba(226, 100, 90, 0.12);
          color: #e2645a;
          font-weight: 600;
          font-size: 14px;
          border: 1px solid rgba(226, 100, 90, 0.45);
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .quest-button-danger:hover {
          background: #e2645a;
          color: #1a2a1a;
          border-color: #e2645a;
        }

        .firefly {
          position: absolute;
          border-radius: 50%;
          background: #e8b84b;
          box-shadow: 0 0 10px 4px rgba(232, 184, 75, 0.8);
          opacity: 0;
          animation: drift linear infinite;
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
      `}</style>
    </>
  );
}