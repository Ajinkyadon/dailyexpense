"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const EMOJI_PICKS = ["🍔","🚗","🛍️","🎬","💡","🏥","📚","💰","📈","🏦","🛒","📦","✈️","🎮","🐶","🏠","💇","⚽","🎁","🍕","☕","🚿","💊","🎓","🔧","📱","👕","🍺","🎵","💼"];
const COLOR_PICKS = ["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4","#FFEAA7","#DDA0DD","#98D8C8","#55EFC4","#74B9FF","#FD79A8","#FDCB6E","#B2BEC3","#E17055","#00B894","#6C5CE7","#0984E3","#00CEC9","#D63031","#FDCB6E","#2D3436"];

export function NewCategoryModal({ onClose, onCreated }: { onClose: () => void; onCreated: (c: Category) => void }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📦");
  const [color, setColor] = useState("#6C5CE7");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Enter a category name");
    setSaving(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, icon, color }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }
      const created = await res.json();
      toast.success("Category created!");
      onCreated(created);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to create");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white rounded-t-3xl max-w-md mx-auto pb-8 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>
        <div className="px-4 pb-2 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">New Category</h2>
          <button onClick={onClose} className="text-gray-400 text-xl leading-none">×</button>
        </div>

        {/* Preview */}
        <div className="flex justify-center py-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ backgroundColor: `${color}30` }}>
            {icon}
          </div>
        </div>

        {/* Name */}
        <div className="px-4 mb-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name"
            maxLength={20}
            className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none border-2 border-transparent focus:border-indigo-300 transition-colors"
          />
        </div>

        {/* Emoji picker */}
        <div className="px-4 mb-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Icon</p>
          <div className="flex flex-wrap gap-2">
            {EMOJI_PICKS.map((e) => (
              <button
                key={e}
                onClick={() => setIcon(e)}
                className={cn(
                  "w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all",
                  icon === e ? "bg-indigo-100 ring-2 ring-indigo-400" : "bg-gray-50"
                )}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Color picker */}
        <div className="px-4 mb-5">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Color</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_PICKS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn(
                  "w-8 h-8 rounded-full transition-all",
                  color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : ""
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="px-4">
          <button
            onClick={handleCreate}
            disabled={saving || !name.trim()}
            className="w-full py-3.5 rounded-2xl font-bold text-white bg-indigo-600 transition-all active:scale-95 disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Category"}
          </button>
        </div>
      </div>
    </>
  );
}
