<script lang="ts">
  interface Props {
    isStreaming: boolean;
    onSend: (text: string) => void;
    onStop: () => void;
  }

  let { isStreaming, onSend, onStop }: Props = $props();

  let textarea: HTMLTextAreaElement;
  let value = $state('');

  function autoResize() {
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const text = value.trim();
    if (!text || isStreaming) return;
    value = '';
    if (textarea) {
      textarea.style.height = 'auto';
    }
    onSend(text);
  }
</script>

<div class="border-t border-zinc-800 bg-zinc-900 px-4 py-3">
  <div
    class="flex items-end gap-3 rounded-2xl border border-zinc-700 bg-zinc-800 px-4 py-3 shadow-lg transition focus-within:border-indigo-500/60 focus-within:ring-1 focus-within:ring-indigo-500/30"
  >
    <textarea
      bind:this={textarea}
      bind:value
      oninput={autoResize}
      onkeydown={handleKeydown}
      placeholder="Message your AI… (Shift+Enter for new line)"
      rows={1}
      disabled={isStreaming}
      class="flex-1 resize-none bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none disabled:opacity-60"
      style="max-height: 200px; overflow-y: auto;"
    ></textarea>

    <div class="flex shrink-0 items-center gap-2">
      {#if isStreaming}
        <button
          onclick={onStop}
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/20 text-red-400 transition hover:bg-red-500/30 hover:text-red-300"
          title="Stop generation"
        >
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
      {:else}
        <button
          onclick={submit}
          disabled={!value.trim()}
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          title="Send (Enter)"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      {/if}
    </div>
  </div>

  <p class="mt-2 text-center text-[11px] text-zinc-600">
    AI can make mistakes. Verify important information.
  </p>
</div>
