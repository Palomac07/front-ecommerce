import * as matchers from '@testing-library/jest-dom/matchers'
import { cleanup } from '@testing-library/react'
import { afterEach, expect, vi } from 'vitest'

// toBeInTheDocument, toBeDisabled, etc.
expect.extend(matchers)

// jsdom no hace layout: scrollIntoView no existe.
Element.prototype.scrollIntoView = () => {}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
