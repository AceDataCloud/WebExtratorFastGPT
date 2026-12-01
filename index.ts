import { createToolHandler, defineTool, type InputSchemaMetaType, type OutputSchemaMetaType, type SecretSchemaMetaType } from '@fastgpt-plugin/sdk-factory';
import z from 'zod';
import { extract } from './src/client.ts';

const handler = createToolHandler({
  secretSchema: z.object({
    apiKey: z.string().min(1).meta({ title: 'Ace Data Cloud API key', description: 'Application key without Bearer.', isSecret: true } satisfies SecretSchemaMetaType)
  }),
  inputSchema: z.object({
    url: z.string().trim().min(1).meta({ title: 'Public webpage URL', description: 'One public HTTP or HTTPS webpage to extract.', isToolParam: true } satisfies InputSchemaMetaType),
    confirmed: z.boolean().default(false).meta({ title: 'Confirm billable extraction', description: 'Enable after confirming the request can use credits.' } satisfies InputSchemaMetaType)
  }),
  outputSchema: z.object({
    sourceUrl: z.string().meta({ title: 'Source URL' } satisfies OutputSchemaMetaType),
    title: z.string().meta({ title: 'Page title' } satisfies OutputSchemaMetaType),
    description: z.string().meta({ title: 'Page description' } satisfies OutputSchemaMetaType),
    markdown: z.string().meta({ title: 'Page Markdown' } satisfies OutputSchemaMetaType),
    truncated: z.boolean().meta({ title: 'Output was truncated' } satisfies OutputSchemaMetaType),
    traceId: z.string().meta({ title: 'Trace ID' } satisfies OutputSchemaMetaType)
  }),
  handler: async (input, ctx) => extract(input, ctx.secrets?.apiKey ?? '')
});

export default defineTool({
  manifest: {
    pluginId: 'acedataWebExtrator',
    version: '0.1.1',
    name: { en: 'Ace Data Cloud WebExtrator', 'zh-CN': 'Ace Data Cloud 网页提取' },
    description: { en: 'Extract Markdown and page metadata from one confirmed public webpage.', 'zh-CN': '确认后提取一个公开网页的 Markdown 与页面信息。' },
    versionDescription: { en: 'Update bundled Zod to 4.6.6', 'zh-CN': '升级包内 Zod 至 4.6.6' },
    author: 'Ace Data Cloud',
    repoUrl: 'https://github.com/AceDataCloud/WebExtratorFastGPT',
    tutorialUrl: 'https://github.com/AceDataCloud/WebExtratorFastGPT#quick-start',
    tags: ['search'],
    permission: []
  },
  handler
});
