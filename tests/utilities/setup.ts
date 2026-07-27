/**
 * Global Vitest setup. Registers @testing-library/jest-dom matchers
 * (toBeInTheDocument, toHaveTextContent, ...) and auto-cleans the DOM
 * between tests so component renders never leak across cases.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
