import { afterEach, describe, expect, it, vi } from 'vitest';

let requestExpandedModeMock: ReturnType<typeof vi.fn>;

vi.mock('@devvit/web/client', () => {
  requestExpandedModeMock = vi.fn();

  return {
    // used by the "Open Puller" button
    requestExpandedMode: requestExpandedModeMock,
  };
});

afterEach(() => {
  requestExpandedModeMock?.mockReset();
});

describe('Splash', () => {
  it('clicking the open button requests expanded mode', async () => {
    document.body.innerHTML = '<div id="root"></div>';

    // `src/splash.tsx` renders immediately on import (createRoot(...).render(...))
    await import('./splash');

    // Let React commit the initial render.
    await new Promise((r) => setTimeout(r, 0));

    const openButton = Array.from(document.querySelectorAll('button')).find(
      (button) => /open puller/i.test(button.textContent ?? '')
    );
    expect(openButton).toBeTruthy();

    openButton!.click();

    expect(requestExpandedModeMock).toHaveBeenCalledTimes(1);
  });
});
