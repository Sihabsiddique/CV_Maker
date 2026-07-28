/// <reference types="vitest/globals" />

// jest-dom matchers (toBeInTheDocument, ...) augment vitest's Assertion
// interface via the import in tests/utilities/setup.ts. This reference keeps
// those global types available to `tsc --noEmit` without touching the
// production tsconfig.json.
import '@testing-library/jest-dom/vitest';
