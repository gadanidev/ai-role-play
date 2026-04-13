"use client";

import { useState } from "react";
import { SendHorizontal } from "lucide-react";

export default function MessageInput({ onSend, disabled }: { onSend: (content: string) => void, disabled: boolean }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput("");
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-end w-full">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        placeholder="Type a message..."
        className="w-full max-h-32 min-h-[56px] resize-none bg-neutral-800/80 border border-neutral-700/50 rounded-2xl px-4 py-4 pr-14 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-100 placeholder:text-neutral-500 transition-all custom-scrollbar overflow-y-auto shadow-inner"
        rows={1}
      />
      <button
        type="submit"
        disabled={!input.trim() || disabled}
        className="absolute right-2 bottom-2 p-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <SendHorizontal size={18} />
      </button>
    </form>
  );
}
