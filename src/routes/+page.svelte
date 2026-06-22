<script lang="ts">
  import { chatStore } from '$lib/stores/chat';
  import { streamChat } from '$lib/api/ollama';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import ChatWindow from '$lib/components/ChatWindow.svelte';
  import InputBar from '$lib/components/InputBar.svelte';

  let state = $derived($chatStore);
  let abortController: AbortController | null = null;
  let sidebarOpen = $state(true);

  async function handleSend(text: string) {
    if (!state.model) {
      chatStore.setError('Please select a model first.');
      return;
    }

    chatStore.setError(null);
    chatStore.addUserMessage(text);
    chatStore.setStreaming(true);

    const assistantId = chatStore.addAssistantPlaceholder();
    abortController = new AbortController();

    try {
      const history = state.messages
        .filter((m) => !m.streaming)
        .map(({ role, content }) => ({ role, content }));

      await streamChat(
        state.model,
        history,
        (token) => chatStore.appendToken(assistantId, token),
        abortController.signal
      );
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        // user stopped — keep partial response
      } else {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        chatStore.removeMessage(assistantId);
        chatStore.setError(
          msg.includes('fetch') || msg.includes('Failed')
            ? 'Could not reach Ollama. Make sure it is running at localhost:11434 and OLLAMA_ORIGINS=* is set.'
            : msg
        );
      }
    } finally {
      chatStore.finalizeMessage(assistantId);
      chatStore.setStreaming(false);
      abortController = null;
    }
  }

  function handleStop() {
    abortController?.abort();
  }

  function handleNewChat() {
    abortController?.abort();
    chatStore.clearChat();
  }

  function handleModelSelect(model: string) {
    chatStore.setModel(model);
  }

  function handleSuggestion(e: Event) {
    const text = (e as CustomEvent<string>).detail;
    handleSend(text);
  }
</script>

<div class="flex h-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100">
  <!-- Mobile sidebar toggle -->
  <button
    class="fixed left-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800 text-zinc-400 shadow transition hover:bg-zinc-700 hover:text-zinc-200 md:hidden"
    onclick={() => (sidebarOpen = !sidebarOpen)}
    title="Toggle sidebar"
  >
    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      {#if sidebarOpen}
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
      {:else}
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
      {/if}
    </svg>
  </button>

  <!-- Sidebar -->
  <div class="{sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 transition-transform md:relative md:translate-x-0 md:flex">
    <Sidebar
      model={state.model}
      onModelSelect={handleModelSelect}
      onNewChat={handleNewChat}
      messageCount={state.messages.filter((m) => !m.streaming || m.content).length}
    />
  </div>

  <!-- Mobile sidebar backdrop -->
  {#if sidebarOpen}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="fixed inset-0 z-30 bg-black/50 md:hidden"
      onclick={() => (sidebarOpen = false)}
    ></div>
  {/if}

  <!-- Main chat area -->
  <main class="flex flex-1 flex-col overflow-hidden">
    <!-- Header bar -->
    <div class="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-6 py-3 backdrop-blur md:px-6">
      <div class="ml-10 md:ml-0">
        {#if state.model}
          <span class="rounded-lg bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400">
            {state.model.replace(/:latest$/, '')}
          </span>
        {:else}
          <span class="text-xs text-zinc-600">No model selected</span>
        {/if}
      </div>
      {#if state.isStreaming}
        <div class="flex items-center gap-2 text-xs text-indigo-400">
          <span class="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
          Generating…
        </div>
      {/if}
    </div>

    <!-- Error banner -->
    {#if state.error}
      <div class="flex items-center gap-3 border-b border-red-900/50 bg-red-950/40 px-6 py-3">
        <svg class="h-4 w-4 shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <p class="flex-1 text-sm text-red-300">{state.error}</p>
        <button
          onclick={() => chatStore.setError(null)}
          aria-label="Dismiss error"
          class="text-red-500 hover:text-red-300 transition"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    {/if}

    <!-- Chat window -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="flex flex-1 overflow-hidden" onsuggestion={handleSuggestion}>
      <ChatWindow messages={state.messages} />
    </div>

    <!-- Input bar -->
    <InputBar
      isStreaming={state.isStreaming}
      onSend={handleSend}
      onStop={handleStop}
    />
  </main>
</div>
