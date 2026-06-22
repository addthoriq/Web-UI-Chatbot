<script lang="ts">
  import { getModels } from '$lib/api/ollama';

  interface Props {
    model: string;
    onSelect: (model: string) => void;
  }

  let { model, onSelect }: Props = $props();

  let models = $state<string[]>([]);
  let loading = $state(true);
  let error = $state('');
  let open = $state(false);

  async function fetchModels() {
    loading = true;
    error = '';
    try {
      models = await getModels();
      if (models.length > 0 && !model) {
        onSelect(models[0]);
      }
    } catch {
      error = 'Could not reach Ollama';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    fetchModels();
  });

  function select(m: string) {
    onSelect(m);
    open = false;
  }

  function displayName(m: string) {
    return m.replace(/:latest$/, '');
  }
</script>

<div class="relative w-full">
  <button
    onclick={() => (open = !open)}
    class="flex w-full items-center justify-between gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-750"
  >
    <div class="flex items-center gap-2 min-w-0">
      <div class="h-2 w-2 shrink-0 rounded-full {loading ? 'bg-yellow-400 animate-pulse' : error ? 'bg-red-400' : 'bg-green-400'}"></div>
      <span class="truncate font-medium">
        {#if loading}
          Loading models…
        {:else if error}
          {error}
        {:else if model}
          {displayName(model)}
        {:else}
          Select model
        {/if}
      </span>
    </div>
    <svg
      class="h-4 w-4 shrink-0 text-zinc-500 transition-transform {open ? 'rotate-180' : ''}"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
    >
      <path stroke-linecap="round" stroke-linejoin="round" d="m19 9-7 7-7-7" />
    </svg>
  </button>

  {#if open && !loading && !error}
    <div
      class="absolute bottom-full left-0 right-0 mb-1 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-850 shadow-xl z-50"
      style="background: #18181b;"
    >
      <div class="max-h-60 overflow-y-auto p-1">
        {#if models.length === 0}
          <p class="px-3 py-2 text-xs text-zinc-500">No models found. Pull one via <code>ollama pull &lt;model&gt;</code>.</p>
        {:else}
          {#each models as m}
            <button
              onclick={() => select(m)}
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition {m === model
                ? 'bg-indigo-600/20 text-indigo-300'
                : 'text-zinc-300 hover:bg-zinc-800'}"
            >
              {#if m === model}
                <svg class="h-3.5 w-3.5 shrink-0 text-indigo-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                </svg>
              {:else}
                <span class="w-3.5"></span>
              {/if}
              <span class="truncate">{displayName(m)}</span>
            </button>
          {/each}
        {/if}
      </div>
      <div class="border-t border-zinc-800 p-1">
        <button
          onclick={fetchModels}
          class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-300"
        >
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Refresh models
        </button>
      </div>
    </div>
  {/if}
</div>

<!-- Click-outside to close -->
{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="fixed inset-0 z-40" onclick={() => (open = false)}></div>
{/if}
