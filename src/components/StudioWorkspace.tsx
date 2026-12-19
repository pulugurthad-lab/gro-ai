"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import type { GenerationResult, NavSection } from "@/lib/types";

const RAZORPAY_TEST_URL =
  process.env.NEXT_PUBLIC_RAZORPAY_TEST_URL || "https://rzp.io";

export function StudioWorkspace() {
  const [section, setSection] = useState<NavSection>("home");
  const [prompt, setPrompt] = useState(
    "Make this couple dance romantically under warm golden lights, 9:16 vertical reel."
  );
  const [durationSec, setDurationSec] = useState<5 | 10 | 15 | 30 | 45 | 60>(15);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [language, setLanguage] = useState("English");
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch("/api/video/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: section === "home" ? "create-video" : section,
          prompt,
          durationSec,
          aspectRatio,
          language,
          consentConfirmed,
        }),
      });
      const data = (await res.json()) as GenerationResult;
      setResult(data);
    } catch {
      setResult({
        status: "error",
        provider: "none",
        message: "Network error while contacting /api/video/generate.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar active={section} onSelect={setSection} />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Active Module: {section.replaceAll("-", " ")}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Turn Your Imagination Into Reality With AI Videos.
          </h1>
          <p className="mt-3 max-w-3xl text-slate-300">
            Upload a photo, describe your imagination, and watch AI bring your
            ideas to life. Create realistic dancing videos, cinematic stories,
            talking avatars and multilingual social media reels in minutes.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSection("create-video")}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Create Your First Video
            </button>
            <button
              type="button"
              onClick={() => setSection("templates")}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Explore AI Templates
            </button>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleGenerate}
            className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="text-lg font-semibold">AI Generation Studio</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white"
              required
            />
            <div className="grid grid-cols-3 gap-3 text-sm">
              <label className="space-y-1">
                <span className="text-slate-400">Duration</span>
                <select
                  value={durationSec}
                  onChange={(e) =>
                    setDurationSec(Number(e.target.value) as 5 | 10 | 15 | 30 | 45 | 60)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
                >
                  {[5, 10, 15, 30, 45, 60].map((d) => (
                    <option key={d} value={d}>
                      {d}s
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Aspect</span>
                <select
                  value={aspectRatio}
                  onChange={(e) =>
                    setAspectRatio(e.target.value as "9:16" | "16:9" | "1:1")
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
                >
                  <option value="9:16">9:16 Reel</option>
                  <option value="16:9">16:9 Landscape</option>
                  <option value="1:1">1:1 Square</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Telugu</option>
                  <option>Tamil</option>
                  <option>Spanish</option>
                </select>
              </label>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={consentConfirmed}
                onChange={(e) => setConsentConfirmed(e.target.checked)}
                className="mt-0.5"
                required
              />
              <span>
                I confirm I have rights and explicit consent from any person in
                uploaded photos/videos.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Generate Video"}
            </button>

            {result && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
                <p className="font-semibold uppercase">Status: {result.status}</p>
                <p className="mt-1">{result.message}</p>
                {result.missingEnvVars && result.missingEnvVars.length > 0 && (
                  <p className="mt-1 text-amber-300">
                    Missing env vars: {result.missingEnvVars.join(", ")}
                  </p>
                )}
              </div>
            )}
          </form>

          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Plans & Fair-Use Billing</h2>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <p className="font-semibold text-white">Free Plan</p>
              <p className="text-xs text-slate-400">
                First 2 successful video generations free · Up to 60s · Standard queue
              </p>
            </div>
            <div className="rounded-lg border border-indigo-500/50 bg-slate-950 p-4">
              <p className="font-semibold text-white">Premium — ₹399/month</p>
              <p className="text-xs text-slate-400">
                Fair-use monthly allowance, priority queue, multilingual voice/subtitles, MP4 & audio exports.
              </p>
              <a
                href={RAZORPAY_TEST_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Pay ₹399 (Razorpay Test Link)
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
