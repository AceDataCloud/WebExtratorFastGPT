const endpoint = 'https://api.acedata.cloud/webextrator/extract';
const markdownLimit = 20000;
export type ExtractInput = { url: string; confirmed: boolean };
export type ExtractOutput = { sourceUrl: string; title: string; description: string; markdown: string; truncated: boolean; traceId: string };

function webUrl(value: unknown): URL | undefined {
  if (typeof value !== 'string' || value.length > 4096 || !/^https?:\/\/[^\s\\]+$/i.test(value)) return;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (url.username || url.password || !host.includes('.') || /^\d+(?:\.\d+)+$/.test(host) || /\.(localhost|local|internal|test)$/.test(host)) return;
    return url;
  } catch {
    return;
  }
}

export async function extract(input: ExtractInput, apiKey: string): Promise<ExtractOutput> {
  const key = apiKey.trim();
  if (!key || /^Bearer\s/i.test(key)) throw new Error('Enter the application API key without the Bearer prefix.');
  const url = webUrl(input.url.trim());
  if (!url) throw new Error('Enter one public HTTP or HTTPS webpage URL without credentials.');
  if (!input.confirmed) throw new Error('Confirm the billable extraction before running this tool.');

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url.href, async: false, enable_llm: false, wait_until: 'domcontentloaded', timeout: 15 }),
      redirect: 'error',
      signal: AbortSignal.timeout(45000)
    });
  } catch {
    throw new Error('Could not confirm extraction. Check the original request record.');
  }
  if (!response.ok) throw new Error(`Ace Data Cloud HTTP ${response.status}. Check the URL, access and request history.`);

  let result: { success?: unknown; data?: { url?: unknown; title?: unknown; description?: unknown; markdown?: unknown }; trace_id?: unknown } | null;
  try { result = await response.json(); } catch { throw new Error('Ace Data Cloud returned invalid JSON.'); }
  const page = result?.data;
  const source = webUrl(page?.url);
  if (result?.success !== true || !source || typeof page?.markdown !== 'string' || !page.markdown.trim()) {
    throw new Error('Ace Data Cloud did not return usable webpage content.');
  }
  return {
    sourceUrl: source.href,
    title: typeof page.title === 'string' ? page.title.slice(0, 512) : '',
    description: typeof page.description === 'string' ? page.description.slice(0, 2048) : '',
    markdown: page.markdown.slice(0, markdownLimit),
    truncated: page.markdown.length > markdownLimit,
    traceId: typeof result.trace_id === 'string' ? result.trace_id : response.headers.get('x-trace-id') ?? ''
  };
}
