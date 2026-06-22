<script lang="ts">
  import ModelSelector from './ModelSelector.svelte';

  interface Props {
    model: string;
    onModelSelect: (model: string) => void;
    onNewChat: () => void;
    messageCount: number;
  }

  let { model, onModelSelect, onNewChat, messageCount }: Props = $props();
</script>

<aside class="flex w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900">
  <!-- Brand -->
  <div class="flex items-center gap-3 border-b border-zinc-800 px-5 py-4">
    <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow">
      <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
      </svg>
    </div>
    <div>
      <h1 class="text-sm font-semibold text-zinc-100">Ollama Chat</h1>
      <p class="text-[11px] text-zinc-500">Local AI · Private</p>
    </div>
  </div>

  <!-- New Chat Button -->
  <div class="px-3 pt-4">
    <button
      onclick={onNewChat}
      class="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-transparent px-3 py-2.5 text-sm text-zinc-400 transition hover:border-indigo-500/50 hover:bg-indigo-500/5 hover:text-indigo-300"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
      New Chat
    </button>
  </div>

  <!-- Chat info -->
  {#if messageCount > 0}
    <div class="mx-3 mt-3 rounded-xl bg-zinc-800/60 px-3 py-2.5">
      <p class="text-xs font-medium text-zinc-400">Current session</p>
      <p class="text-sm font-semibold text-zinc-200 mt-0.5">{messageCount} message{messageCount !== 1 ? 's' : ''}</p>
    </div>
  {/if}

  <div class="flex-1"></div>

  <!-- Model Selector at bottom -->
  <div class="border-t border-zinc-800 px-3 py-4 space-y-2">
    <p class="px-1 text-[11px] font-medium uppercase tracking-wider text-zinc-600">Model</p>
    <ModelSelector {model} onSelect={onModelSelect} />
    <p class="px-1 text-[11px] text-zinc-600">
      via <span class="font-mono text-zinc-500">localhost:11434</span>
    </p>
  </div>
</aside>
