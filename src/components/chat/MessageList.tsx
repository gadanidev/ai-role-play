"use client";

import { useEffect, useRef } from "react";
import { Message } from "./ChatContainer";
import clsx from "clsx";

export default function MessageList({ messages, isLoading }: { messages: Message[], isLoading: boolean }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 space-y-6">
      {messages.map((msg) => (
        <div 
          key={msg.id} 
          className={clsx(
            "max-w-[85%] md:max-w-[75%] rounded-2xl px-5 py-3 text-[15px] leading-relaxed shadow-sm",
            msg.role === "user" 
              ? "bg-indigo-600 text-white ml-auto rounded-br-sm" 
              : "bg-neutral-800 text-neutral-100 mr-auto rounded-bl-sm border border-white/5"
          )}
        >
          {msg.content}
        </div>
      ))}
      
      {isLoading && (
        <div className="bg-neutral-800 text-neutral-400 mr-auto rounded-2xl rounded-bl-sm px-5 py-4 w-fit border border-white/5 flex items-center gap-1.5">
          <div className="w-2 h-2 bg-neutral-500 rounded-full typing-dot"></div>
          <div className="w-2 h-2 bg-neutral-500 rounded-full typing-dot"></div>
          <div className="w-2 h-2 bg-neutral-500 rounded-full typing-dot"></div>
        </div>
      )}
      
      <div ref={bottomRef} className="h-px" />
    </div>
  );
}
