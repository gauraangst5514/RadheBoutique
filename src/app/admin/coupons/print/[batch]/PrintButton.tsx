"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="min-h-12 cursor-pointer rounded-full border-0 bg-pink px-6 font-bold text-white">
      Print
    </button>
  );
}
