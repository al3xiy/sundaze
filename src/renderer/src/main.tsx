import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { App } from "./App"
import { initializeSettings } from "@/stores/useSettingsStore"
import "./index.css"

// Apply the saved (or rotated) theme before the first React paint.
initializeSettings()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
