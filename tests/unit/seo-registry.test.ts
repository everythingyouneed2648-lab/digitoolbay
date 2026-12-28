import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '../../src/data/blog';
import { CATEGORIES } from '../../src/data/categories';
import { GUIDES } from '../../src/data/guides';
import { TOOLS } from '../../src/data/tools';

describe('DigiToolBay Registry & SEO Guide Integrity', () => {
  it('contains exactly 10 categories and 100 uniquely numbered tools', () => {
    expect(CATEGORIES).toHaveLength(10);
    expect(TOOLS).toHaveLength(100);

    const ids = new Set(TOOLS.map((t) => t.id));
    expect(ids.size).toBe(100);
    for (let i = 1; i <= 100; i++) {
      expect(ids.has(i)).toBe(true);
    }

    const slugs = new Set(TOOLS.map((t) => t.slug));
    expect(slugs.size).toBe(100);
  });

  it('has 10 tools in every category and valid related tool references', () => {
    const validSlugs = new Set(TOOLS.map((t) => t.slug));
    const validCats = new Set(CATEGORIES.map((c) => c.slug));

    for (const cat of CATEGORIES) {
      const catTools = TOOLS.filter((t) => t.categorySlug === cat.slug);
      expect(catTools).toHaveLength(10);
    }

    for (const t of TOOLS) {
      expect(validCats.has(t.categorySlug)).toBe(true);
      expect(t.relatedSlugs.length).toBeGreaterThanOrEqual(2);
      for (const rel of t.relatedSlugs) {
        expect(validSlugs.has(rel)).toBe(true);
        expect(rel).not.toBe(t.slug);
      }
    }
  });

  it('has unique SEO titles and unique SEO meta descriptions across all 100 tools', () => {
    const titles = new Set(TOOLS.map((t) => t.seoTitle));
    const descs = new Set(TOOLS.map((t) => t.seoDescription));
    expect(titles.size).toBe(100);
    expect(descs.size).toBe(100);
  });

  it('provides a complete, unique original guide for every single one of the 100 tools', () => {
    const intros = new Set<string>();
    for (const t of TOOLS) {
      const g = GUIDES[t.slug];
      expect(g, `Missing guide for ${t.slug}`).toBeDefined();
      expect(g.h1.length).toBeGreaterThan(3);
      expect(g.intro.length).toBeGreaterThan(40);
      expect(g.steps.length).toBeGreaterThanOrEqual(2);
      expect(g.faqs.length).toBeGreaterThanOrEqual(2);
      expect(g.workedExample.output.length).toBeGreaterThan(2);
      expect(intros.has(g.intro)).toBe(false);
      intros.add(g.intro);
    }
  });

  it('ships 10 editorial blog guides with valid tool links and unique titles', () => {
    const validSlugs = new Set(TOOLS.map((t) => t.slug));
    const seoTitles = new Set<string>();
    expect(BLOG_POSTS).toHaveLength(10);
    for (const post of BLOG_POSTS) {
      expect(seoTitles.has(post.seoTitle)).toBe(false);
      seoTitles.add(post.seoTitle);
      expect(post.coverImage.startsWith('/images/showcase/')).toBe(true);
      for (const s of post.relatedToolSlugs) {
        expect(validSlugs.has(s)).toBe(true);
      }
    }
  });

  it('contains zero stale 404 or parameterized self-URLs in guide examples', () => {
    for (const [slug, g] of Object.entries(GUIDES)) {
      const joined = JSON.stringify(g);
      expect(joined, `Stale URL in ${slug}`).not.toContain('/blog/client-side-privacy/');
      expect(joined, `Stale URL in ${slug}`).not.toContain('/tools/pdf-merger/');
      expect(joined, `Parameterized digitoolbay.com URL in ${slug}`).not.toMatch(/https:\/\/digitoolbay\.com\/[^"']*\?/);
    }
  });
});
