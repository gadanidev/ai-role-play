import { useState, useEffect } from 'react';
import { ProviderType } from '../services/llm';

export interface ChatSettings {
  provider: ProviderType;
  apiKeys: Record<ProviderType, string>;
  systemPrompt: string;
}

const DEFAULT_SETTINGS: ChatSettings = {
  provider: 'openai',
  apiKeys: {
    openai: '',
    claude: '',
    openrouter: '',
    mistral: '',
  },
  systemPrompt: "You are a helpful, human-like AI assistant. You speak casually, empathetically, and precisely. Stay in character at all times, never mentioning that you are an AI unless explicitly asked.",
};

export function useSettings() {
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai-companion-settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const updateSettings = (newSettings: Partial<ChatSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('ai-companion-settings', JSON.stringify(updated));
  };

  const updateApiKey = (provider: ProviderType, key: string) => {
    const updated = {
      ...settings,
      apiKeys: {
        ...settings.apiKeys,
        [provider]: key
      }
    };
    setSettings(updated);
    localStorage.setItem('ai-companion-settings', JSON.stringify(updated));
  };

  return { settings, updateSettings, updateApiKey, isLoaded };
}
