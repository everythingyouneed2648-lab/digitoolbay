import { CALCULATOR_GUIDES } from './guides/calculators';
import { TEXT_GUIDES } from './guides/text';
import { DEVELOPER_GUIDES } from './guides/developer';
import { IMAGE_GUIDES } from './guides/image';
import { PDF_GUIDES } from './guides/pdf';
import { CONVERTER_GUIDES } from './guides/converters';
import { SEO_GUIDES } from './guides/seo';
import { WEBDESIGN_GUIDES } from './guides/webdesign';
import { SECURITY_GUIDES } from './guides/security';
import { PRODUCTIVITY_GUIDES } from './guides/productivity';
import type { ToolGuide } from './guides/types';

export type { ToolGuide, GuideFaq } from './guides/types';

export const GUIDES: Record<string, ToolGuide> = {
  ...CALCULATOR_GUIDES,
  ...TEXT_GUIDES,
  ...DEVELOPER_GUIDES,
  ...IMAGE_GUIDES,
  ...PDF_GUIDES,
  ...CONVERTER_GUIDES,
  ...SEO_GUIDES,
  ...WEBDESIGN_GUIDES,
  ...SECURITY_GUIDES,
  ...PRODUCTIVITY_GUIDES,
};
