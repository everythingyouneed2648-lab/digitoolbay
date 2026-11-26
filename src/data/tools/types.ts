export interface ToolDefinition {
  id: number;
  slug: string;
  name: string;
  categorySlug: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  synonyms: string[];
  relatedSlugs: string[];
  featured?: boolean;
  popular?: boolean;
  recent?: boolean;
  processingNote: string;
}
