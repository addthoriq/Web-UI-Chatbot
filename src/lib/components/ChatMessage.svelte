<script lang="ts">
  import { marked } from 'marked';
  import hljs from 'highlight.js';
  import 'highlight.js/styles/github-dark.css';
  import type { Message } from '$lib/stores/chat';

  interface Props {
    message: Message;
  }

  let { message }: Props = $props();

  marked.setOptions({
    breaks: true,
    gfm: true
  });

  // Custom renderer for syntax highlighting
  const renderer = new marked.Renderer();
  renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
    const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
    const highlighted = hljs.highlight(text, { language }).value;
    return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
  };
  marked.use({ renderer });

  let rendered = $derived(
    message.role === 'assistant' ? (marked(message.content) as string) : message.content
  );

  function copyCode(e: MouseEvent) {
    const btn = e.currentTarget as HTMLElement;
    const pre = btn.closest('.code-block-wrapper')?.querySelector('pre');
    if (pre) {
      navigator.clipboard.writeText(pre.innerText);
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = 'Copy'), 2000);
    }
  }
</script>

<div
  class="msg-enter flex w-full gap-3 px-4 py-3 {message.role === 'user'
    ? 'justify-end'
    : 'justify-start'}"
>
  {#if message.role === 'assistant'}
    <!-- Bot avatar -->
    <div
      class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold text-white shadow"
    >
      AI
    </div>
  {/if}

  <div class="flex max-w-[80%] flex-col gap-1 {message.role === 'user' ? 'items-end' : 'items-start'}">
    <div
      class="{message.role === 'user'
        ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5'
        : 'bg-zinc-800 text-zinc-100 rounded-2xl rounded-tl-sm px-4 py-2.5'} text-sm shadow-sm"
    >
      {#if message.role === 'user'}
        <p class="whitespace-pre-wrap leading-relaxed">{message.content}</p>
      {:else}
        <div class="prose text-sm">
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html rendered}
          {#if message.streaming && message.content}
            <span class="cursor-blink"></span>
          {/if}
        </div>

        {#if message.streaming && !message.content}
          <!-- Typing indicator -->
          <div class="flex items-center gap-1 py-1">
            <span class="h-2 w-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:0ms]"></span>
            <span class="h-2 w-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:150ms]"></span>
            <span class="h-2 w-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:300ms]"></span>
          </div>
        {/if}
      {/if}
    </div>

    {#if message.role === 'assistant' && !message.streaming && message.content}
      <button
        onclick={() => navigator.clipboard.writeText(message.content)}
        class="px-2 py-0.5 text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors rounded"
        title="Copy message"
      >
        Copy
      </button>
    {/if}
  </div>

  {#if message.role === 'user'}
    <!-- User avatar -->
    <div
      class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-xs font-semibold text-zinc-200 shadow"
    >
      You
    </div>
  {/if}
</div>
