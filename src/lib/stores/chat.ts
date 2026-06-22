import { writable } from 'svelte/store';
import type { ChatMessage } from '$lib/api/ollama';

export interface Message extends ChatMessage {
  id: string;
  streaming?: boolean;
}

function createChatStore() {
  const { subscribe, set, update } = writable<{
    messages: Message[];
    model: string;
    isStreaming: boolean;
    error: string | null;
  }>({
    messages: [],
    model: '',
    isStreaming: false,
    error: null
  });

  return {
    subscribe,
    setModel: (model: string) => update((s) => ({ ...s, model })),
    setError: (error: string | null) => update((s) => ({ ...s, error })),
    setStreaming: (isStreaming: boolean) => update((s) => ({ ...s, isStreaming })),
    addUserMessage: (content: string): string => {
      const id = crypto.randomUUID();
      update((s) => ({
        ...s,
        messages: [...s.messages, { id, role: 'user', content }]
      }));
      return id;
    },
    addAssistantPlaceholder: (): string => {
      const id = crypto.randomUUID();
      update((s) => ({
        ...s,
        messages: [
          ...s.messages,
          { id, role: 'assistant', content: '', streaming: true }
        ]
      }));
      return id;
    },
    appendToken: (id: string, token: string) => {
      update((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === id ? { ...m, content: m.content + token } : m
        )
      }));
    },
    finalizeMessage: (id: string) => {
      update((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === id ? { ...m, streaming: false } : m
        )
      }));
    },
    removeMessage: (id: string) => {
      update((s) => ({
        ...s,
        messages: s.messages.filter((m) => m.id !== id)
      }));
    },
    clearChat: () =>
      update((s) => ({ ...s, messages: [], error: null, isStreaming: false }))
  };
}

export const chatStore = createChatStore();
