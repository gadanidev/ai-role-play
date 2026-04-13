"use client";

import { useState } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import SettingsPanel from "../settings/SettingsPanel";
import { Settings as SettingsIcon, X } from "lucide-react";
import { useSettings } from "@/lib/hooks/useSettings";

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "assistant", content: "Hi! I am your AI companion. I remember our conversations and learn over time. How can I help you today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { settings, updateSettings, updateApiKey, isLoaded } = useSettings();

  const sendMessage = async (content: string) => {
    if (!settings.apiKeys[settings.provider]) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: `Please enter your ${settings.provider} API Key in the Settings panel to start chatting.`
      }]);
      setIsSettingsOpen(true);
      return;
    }

    const newMessage: Message = { id: Date.now().toString(), role: "user", content };
    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true);

    try {
      // Proxy to backend
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: content, 
          history: messages.slice(-10),
          settings // Sending all api keys and current provider silently
        })
      });

      if (!res.ok) throw new Error("Failed to fetch response");
      const data = await res.json();

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: data.reply
      }]);

      // Fire and forget learning loop
      fetch("/api/learn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userInput: content, 
          assistantReply: data.reply,
          settings 
        })
      });

    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "Oops! Something went wrong while getting my reply."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full h-full relative">
      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 h-full w-full relative z-0 transition-all duration-300">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-neutral-900/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-sm">
              AI
            </div>
            <h1 className="font-semibold text-lg tracking-tight">AI Companion</h1>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            {isSettingsOpen ? <X size={20} /> : <SettingsIcon size={20} />}
          </button>
        </header>

        {/* Message List */}
        <div className="flex-1 overflow-hidden relative">
          <MessageList messages={messages} isLoading={isLoading} />
        </div>

        {/* Message Input */}
        <div className="p-4 bg-neutral-900/80 backdrop-blur-md border-t border-white/10">
          <MessageInput onSend={sendMessage} disabled={isLoading} />
        </div>
      </div>

      {/* Settings Overlay / Sidebar */}
      {isSettingsOpen && (
        <div className="absolute inset-y-0 right-0 w-[400px] max-w-full border-l border-white/10 bg-neutral-950/95 backdrop-blur-xl z-20 shadow-2xl flex flex-col transition-all">
          <SettingsPanel 
            onClose={() => setIsSettingsOpen(false)} 
            settings={settings}
            updateSettings={updateSettings}
            updateApiKey={updateApiKey}
            isLoaded={isLoaded}
          />
        </div>
      )}
    </div>
  );
}
