<script>
  import { processUrlInput } from './lib/urls.js';

  let theme = $state(
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  );
  let input = $state('');
  let debouncedRegex = $state('');
  let copied = $state(false);

  const parsed = $derived(processUrlInput(input));
  const urls = $derived(parsed.urls);
  const errors = $derived(parsed.errors);
  const nextRegex = $derived(parsed.regex);

  $effect(() => {
    const targetRegex = nextRegex;

    if (urls.length === 0) {
      debouncedRegex = '';
      return;
    }

    const timer = setTimeout(() => {
      debouncedRegex = targetRegex;
    }, 300);

    return () => clearTimeout(timer);
  });

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }

  /**
   * Auto-size a textarea vertically to fit its content.
   * @param {HTMLTextAreaElement} node
   */
  function autosize(node) {
    const resize = () => {
      node.style.height = 'auto';
      node.style.height = `${node.scrollHeight}px`;
    };

    resize();
    node.addEventListener('input', resize);

    return {
      destroy() {
        node.removeEventListener('input', resize);
      },
    };
  }

  async function copyRegex() {
    if (!debouncedRegex) {
      return;
    }

    try {
      await navigator.clipboard.writeText(debouncedRegex);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 1500);
    } catch {
      copied = false;
    }
  }
</script>

<main class="stack">
  <div class="toolbar">
    <button
      type="button"
      class="theme-toggle"
      aria-label={theme === 'dark'
        ? 'Switch to light mode'
        : 'Switch to dark mode'}
      onclick={toggleTheme}
    >
      {#if theme === 'dark'}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      {:else}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      {/if}
    </button>
  </div>

  <textarea
    class="url-input"
    rows="3"
    placeholder="Enter one URL per line..."
    aria-label="URLs to convert"
    bind:value={input}
    use:autosize></textarea>

  {#if errors.length > 0}
    <div class="error-box" role="alert">
      <ul>
        {#each errors as err, idx (idx)}
          <li>
            <strong>{err.url}</strong>
            <em>{err.message}</em>
          </li>
        {/each}
      </ul>
    </div>
  {/if}

  <div class="output-box">
    <div class="output-text mono" aria-live="polite">
      {debouncedRegex}
    </div>
    {#if debouncedRegex}
      <button type="button" class="copy-button" onclick={copyRegex}>
        {copied ? 'Copied!' : 'Copy'}
      </button>
    {/if}
  </div>
</main>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
    padding: 0.75rem;
  }

  .toolbar {
    display: flex;
    justify-content: flex-end;
  }

  .theme-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 0.375rem;
  }

  .theme-toggle:hover {
    background-color: var(--hover-bg);
  }

  .url-input {
    width: 100%;
    min-height: 4.5rem;
    padding: 0.5rem 0.75rem;
    resize: none;
    background-color: var(--surface);
    border: 1px solid var(--border);
    border-radius: 0.375rem;
  }

  .url-input::placeholder {
    color: var(--muted);
  }

  .error-box {
    padding: 0.75rem;
    color: var(--error-fg);
    background-color: var(--error-bg);
    border-radius: 0.375rem;
  }

  .error-box ul {
    padding-left: 1.25rem;
    margin: 0;
  }

  .output-box {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
    justify-content: space-between;
    min-height: 2.75rem;
    padding: 0.75rem;
    color: var(--output-fg);
    background-color: var(--output-bg);
    border-radius: 0.375rem;
  }

  .output-text {
    flex: 1;
    overflow-wrap: anywhere;
  }

  .copy-button {
    flex-shrink: 0;
    padding: 0.25rem 0.625rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--output-fg);
    cursor: pointer;
    background-color: var(--copy-bg);
    border: 1px solid rgb(255 255 255 / 35%);
    border-radius: 0.25rem;
  }

  .copy-button:hover {
    background-color: var(--copy-bg-hover);
  }
</style>
