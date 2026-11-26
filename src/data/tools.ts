import { CALCULATOR_TOOLS } from './tools/calculators';
import { TEXT_TOOLS } from './tools/text';
import { DEVELOPER_TOOLS } from './tools/developer';
import { IMAGE_TOOLS } from './tools/image';
import { PDF_TOOLS } from './tools/pdf';
import { CONVERTER_TOOLS } from './tools/converters';
import { SEO_TOOLS } from './tools/seo';
import { WEBDESIGN_TOOLS } from './tools/webdesign';
import { SECURITY_TOOLS } from './tools/security';
import { PRODUCTIVITY_TOOLS } from './tools/productivity';
import type { ToolDefinition } from './tools/types';

export type { ToolDefinition } from './tools/types';

export const TOOLS: ToolDefinition[] = [
  ...CALCULATOR_TOOLS,
  ...TEXT_TOOLS,
  ...DEVELOPER_TOOLS,
  ...IMAGE_TOOLS,
  ...PDF_TOOLS,
  ...CONVERTER_TOOLS,
  ...SEO_TOOLS,
  ...WEBDESIGN_TOOLS,
  ...SECURITY_TOOLS,
  ...PRODUCTIVITY_TOOLS,
];

export const TOOL_MAP: Record<string, ToolDefinition> = Object.fromEntries(
  TOOLS.map((t) => [t.slug, t])
);

export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return TOOLS.filter((t) => t.categorySlug === categorySlug);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  const seen = new Set<string>([tool.slug]);
  const list: ToolDefinition[] = [];
  for (const slug of tool.relatedSlugs) {
    const found = TOOL_MAP[slug];
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      list.push(found);
    }
  }
  return list;
}
