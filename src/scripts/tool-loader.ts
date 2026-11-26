export async function mountToolWorkspace(categorySlug: string, toolSlug: string, root: HTMLElement): Promise<void> {
  root.innerHTML = '';
  switch (categorySlug) {
    case 'calculators': {
      const { mountCalculatorTool } = await import('./tools/calculators-ui');
      mountCalculatorTool(toolSlug, root);
      return;
    }
    case 'text-tools': {
      const { mountTextTool } = await import('./tools/text-ui');
      mountTextTool(toolSlug, root);
      return;
    }
    case 'developer-tools': {
      const { mountDeveloperTool } = await import('./tools/developer-ui');
      mountDeveloperTool(toolSlug, root);
      return;
    }
    case 'image-tools': {
      const { mountImageTool } = await import('./tools/image-ui');
      mountImageTool(toolSlug, root);
      return;
    }
    case 'pdf-tools': {
      const { mountPdfTool } = await import('./tools/pdf-ui');
      mountPdfTool(toolSlug, root);
      return;
    }
    case 'converters-and-utilities': {
      const { mountConverterTool } = await import('./tools/converters-ui');
      mountConverterTool(toolSlug, root);
      return;
    }
    case 'seo-and-website-tools': {
      const { mountSeoTool } = await import('./tools/seo-ui');
      mountSeoTool(toolSlug, root);
      return;
    }
    case 'web-design-and-css-tools': {
      const { mountWebDesignTool } = await import('./tools/webdesign-ui');
      mountWebDesignTool(toolSlug, root);
      return;
    }
    case 'data-and-security-tools': {
      const { mountSecurityTool } = await import('./tools/security-ui');
      mountSecurityTool(toolSlug, root);
      return;
    }
    case 'productivity-tools': {
      const { mountProductivityTool } = await import('./tools/productivity-ui');
      mountProductivityTool(toolSlug, root);
      return;
    }
  }
}
