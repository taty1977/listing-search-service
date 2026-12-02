import axe from 'axe-core';
import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    axe: typeof axe;
  }
}

test('search and listing detail pages have no WCAG A/AA violations', async ({ page }) => {
  for (const route of ['/', '/listings/MLS_A/1002']) {
    await page.goto(route);
    await page.addScriptTag({ content: axe.source });

    const violations = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      });

      return violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        targets: violation.nodes.map((node) => node.target),
      }));
    });

    expect(violations, `${route} accessibility violations:\n${JSON.stringify(violations, null, 2)}`).toEqual([]);
  }
});
