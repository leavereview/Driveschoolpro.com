import { ctaPosition } from './signup-capture';

/** Reads the page around a sign-up link or form and names its position. See `ctaPosition`. */
export function ctaPositionOf(el: Element): string {
  const section = el.closest('section');
  return ctaPosition({
    dataCta: el.closest<HTMLElement>('[data-cta]')?.dataset.cta,
    inNav: el.closest('nav') !== null,
    sectionId: section?.id,
    sectionHeading: section?.querySelector('h1, h2')?.textContent,
    inFooter: el.closest('footer') !== null,
    elementId: el.id,
  });
}
