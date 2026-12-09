"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import whiteLogoSadaya from "../../../public/img/whitelogosadaya.png"
import orangeLogoSadaya from "../../../public/img/orangeLogoSadaya.png"

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push("/admin");
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Login gagal");
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-[#E8820C] p-12 text-white lg:flex">
        <Image
          src={whiteLogoSadaya}
          alt="Logo Sadaya"
          className="h-auto w-48 object-contain"
          priority
        />
        <div>
          <p className="text-3xl font-semibold leading-snug">
            Kelola hasil cetak
            <br />
            tanpa ribet.
          </p>
          <p className="mt-3 max-w-xs text-sm text-white/80">
            Panel khusus admin untuk menambah dan merapikan foto galeri website
            Sadaya Digital Printing.
          </p>
        </div>
        <p className="text-xs text-white/70">Digital Printing &amp; Advertising</p>
      </aside>

      <section className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <Image
            src={orangeLogoSadaya}
            alt="Logo Sadaya"
            className="h-auto w-48 object-contain lg:hidden"
            priority
          />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight lg:mt-0">
            Masuk ke panel admin
          </h1>
          <p className="mt-1.5 text-sm text-[#7A6F65]">
            Masukkan password untuk mengelola galeri.
          </p>

          <label htmlFor="password" className="mt-8 block text-xs font-medium text-[#5C5148]">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              placeholder="Masukkan password..."
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              autoComplete="current-password"
              className="w-full rounded-md border border-[#E2D4C1] bg-white py-2.5 pl-3 pr-16 text-sm outline-none transition focus:border-[#E8820C] focus:ring-2 focus:ring-[#E8820C]/20"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-[#7A6F65] hover:text-[#1F1A17]"
            >
              {show ? "Sembunyi" : "Tampil"}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-md bg-[#FCEBE9] px-3 py-2 text-xs font-medium text-[#A32B20]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-md bg-[#E8820C] py-2.5 text-sm font-semibold text-white transition hover:bg-[#C96F06] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memeriksa..." : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
}