import { createDevvitTest } from '@devvit/test/server/vitest';

/**
 * Initializes a test environment for the server. This is a great place
 * to put Devvit settings so you don't need to mock them per file.
 */
export const test = createDevvitTest();
