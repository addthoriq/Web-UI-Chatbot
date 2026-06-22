<script lang="ts">
  import { tick } from 'svelte';
  import ChatMessage from './ChatMessage.svelte';
  import type { Message } from '$lib/stores/chat';

  interface Props {
    messages: Message[];
  }

  let { messages }: Props = $props();

  let viewport: HTMLDivElement;

  async function scrollToBottom() {
    await tick();
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
    }
  }

  $effect(() => {
    // react to message list length or last message content change
    if (messages.length > 0) {
      scrollToBottom();
    }
  });
</script>

<div
  bind:this={viewport}
  class="flex flex-1 flex-col overflow-y-auto"
>
  {#if messages.length === 0}
    <div class="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg">
        <svg class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
        </svg>
      </div>
      <div>
        <h2 class="text-lg font-semibold text-zinc-200">Start a conversation</h2>
        <p class="mt-1 text-sm text-zinc-500">Ask anything — your local AI is ready.</p>
      </div>
      <div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {#each ['Explain quantum entanglement simply', 'Write a Python web scraper', 'What is the best way to learn Svelte?', 'Summarize the history of the internet'] as suggestion}
          <button
            class="rounded-xl border border-zinc-700 bg-zinc-800/60 px-4 py-3 text-left text-sm text-zinc-400 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
            onclick={() => {
              const event = new CustomEvent('suggestion', { detail: suggestion, bubbles: true });
              viewport.dispatchEvent(event);
            }}
          >
            {suggestion}
          </button>
        {/each}
      </div>
    </div>
  {:else}
    <div class="flex flex-col py-4">
      {#each messages as message (message.id)}
        <ChatMessage {message} />
      {/each}
      <!-- bottom padding so last message isn't hidden behind input bar -->
      <div class="h-4"></div>
    </div>
  {/if}
</div>
