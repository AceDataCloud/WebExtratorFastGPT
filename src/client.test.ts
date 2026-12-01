import { afterEach, expect, test, vi } from 'vitest';
import { extract } from './client.js';

const input = { url: 'https://example.com/public/article?p=2', confirmed: true };
afterEach(() => vi.unstubAllGlobals());

test('makes one synchronous extraction and returns bounded Markdown and source fields', async () => {
  const mock = vi.fn().mockResolvedValue(Response.json({ success: true, trace_id: 'trace-fixture', data: {
    url: input.url, title: 'Public article', description: 'A fixture.', markdown: 'x'.repeat(20001)
  } }));
  vi.stubGlobal('fetch', mock);
  const result = await extract(input, 'fixture-key');
  expect(result).toMatchObject({ sourceUrl: input.url, title: 'Public article', truncated: true, traceId: 'trace-fixture' });
  expect(result.markdown).toHaveLength(20000);
  expect(mock).toHaveBeenCalledTimes(1);
  const [url, options] = mock.mock.calls[0]!;
  expect(url).toBe('https://api.acedata.cloud/webextrator/extract');
  expect(options.redirect).toBe('error');
  expect(options.headers.Authorization).toBe('Bearer fixture-key');
  expect(JSON.parse(options.body)).toEqual({ url: input.url, async: false, enable_llm: false, wait_until: 'domcontentloaded', timeout: 15 });
});

test('requires confirmation and a public webpage before dispatch', async () => {
  const mock = vi.fn();
  vi.stubGlobal('fetch', mock);
  await expect(extract({ ...input, confirmed: false }, 'fixture-key')).rejects.toThrow('Confirm');
  await expect(extract({ ...input, url: 'https://localhost/' }, 'fixture-key')).rejects.toThrow('public HTTP');
  await expect(extract({ ...input, url: 'https://user:pass@example.com/' }, 'fixture-key')).rejects.toThrow('without credentials');
  expect(mock).not.toHaveBeenCalled();
});

test('rejects unusable results and does not repeat HTTP errors', async () => {
  const mock = vi.fn().mockResolvedValueOnce(Response.json({ success: true, data: { url: input.url, markdown: '' } }))
    .mockResolvedValueOnce(Response.json({ error: 'private diagnostics' }, { status: 403 }));
  vi.stubGlobal('fetch', mock);
  await expect(extract(input, 'fixture-key')).rejects.toThrow('usable webpage');
  await expect(extract(input, 'fixture-key')).rejects.toThrow('Ace Data Cloud HTTP 403');
  expect(mock).toHaveBeenCalledTimes(2);
});
