"use client";

import { useSettings } from "@/lib/hooks/useSettings";
import { ProviderType } from "@/lib/services/llm";
import { Eye, EyeOff, Save } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

export default function SettingsPanel({ 
  onClose, settings, updateSettings, updateApiKey, isLoaded 
}: { 
  onClose: () => void,
  settings: any,
  updateSettings: (s: any) => void,
  updateApiKey: (p: ProviderType, k: string) => void,
  isLoaded: boolean
}) {
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [localPrompt, setLocalPrompt] = useState(settings?.systemPrompt || '');
  
  if (!isLoaded) return <div className="p-6 text-neutral-400">Loading settings...</div>;

  const providers: { id: ProviderType; label: string }[] = [
    { id: 'openai', label: 'OpenAI' },
    { id: 'claude', label: 'Claude (Anthropic)' },
    { id: 'mistral', label: 'Mistral' },
    { id: 'openrouter', label: 'OpenRouter' },
  ];

  const handlePromptSave = () => {
    updateSettings({ systemPrompt: localPrompt });
  };

  const toggleKeyVisibility = (p: string) => setShowKeys(prev => ({ ...prev, [p]: !prev[p] }));

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-neutral-200">
      <div className="p-5 border-b border-white/10 font-medium text-lg sticky top-0 bg-neutral-950/80 backdrop-blur z-10 flex justify-between items-center">
        Settings
        <button onClick={onClose} className="text-sm px-3 py-1 rounded-md bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white transition">Close</button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
        {/* Provider Selection */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">Active Model Provider</h3>
          <div className="flex flex-col gap-2">
            {providers.map(p => (
              <label key={p.id} className={clsx("flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors", settings.provider === p.id ? "bg-indigo-500/10 border-indigo-500/50" : "border-white/5 hover:border-white/20 bg-neutral-900/50")}>
                <input 
                  type="radio" 
                  name="provider" 
                  value={p.id} 
                  checked={settings.provider === p.id}
                  onChange={() => updateSettings({ provider: p.id })}
                  className="accent-indigo-500 w-4 h-4"
                />
                <span className="text-sm font-medium">{p.label}</span>
              </label>
            ))}
          </div>
        </section>

        {/* API Keys */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">API Keys</h3>
          <p className="text-xs text-neutral-500 mb-2 leading-relaxed">
            Keys are stored securely in your browser's local memory and are only sent directly to Serverless Edge functions to proxy the request.
          </p>
          
          <div className="space-y-4">
            {providers.map(p => (
              <div key={p.id} className="space-y-1.5 focus-within:text-indigo-400 text-neutral-400 transition-colors">
                <label className="text-xs font-medium pl-1">{p.label} Key</label>
                <div className="relative flex items-center">
                  <input
                    type={showKeys[p.id] ? "text" : "password"}
                    value={settings.apiKeys[p.id] || ''}
                    onChange={(e) => updateApiKey(p.id, e.target.value)}
                    placeholder={`sk-...`}
                    className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button 
                    onClick={() => toggleKeyVisibility(p.id)}
                    className="absolute right-3 text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    {showKeys[p.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* System Prompt Customization */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">Personality (System Prompt)</h3>
          <div className="relative">
            <textarea
              value={localPrompt}
              onChange={(e) => setLocalPrompt(e.target.value)}
              className="w-full h-32 bg-neutral-900 border border-white/10 rounded-lg px-3 py-3 text-sm text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors custom-scrollbar resize-none"
            />
            {localPrompt !== settings.systemPrompt && (
              <button 
                onClick={handlePromptSave}
                className="absolute bottom-3 right-3 bg-indigo-500 text-white px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 hover:bg-indigo-400 transition"
              >
                <Save size={14} /> Update
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
