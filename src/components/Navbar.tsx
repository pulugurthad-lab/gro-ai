"use client";

import type { NavSection } from "@/lib/types";

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "create-video", label: "Create Video" },
  { id: "ai-dance-studio", label: "AI Dance Studio" },
  { id: "photo-animation", label: "Photo Animation" },
  { id: "ai-avatar", label: "AI Avatar" },
  { id: "text-to-video", label: "Text to Video" },
  { id: "image-to-video", label: "Image to Video" },
  { id: "video-translation", label: "Video Translation" },
  { id: "templates", label: "Templates" },
  { id: "my-creations", label: "My Creations" },
  { id: "pricing", label: "Pricing" },
  { id: "account-settings", label: "Account Settings" },
];

export function Navbar({
  active,
  onSelect,
}: {
  active: NavSection;
  onSelect: (section: NavSection) => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onSelect("home")}
          className="text-left"
        >
          <span className="block text-lg font-bold tracking-tight text-white">
            ReelGenius AI
          </span>
          <span className="block text-xs text-slate-400">
            Your Photos. Your Imagination. Your AI Videos.
          </span>
        </button>

        <nav className="flex flex-wrap gap-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                active === item.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
