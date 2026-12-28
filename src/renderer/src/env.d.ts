/// <reference types="vite/client" />

import type { SundazeApi } from "@shared/types"

declare global {
  interface Window {
    sundaze: SundazeApi
  }
}

export {}
