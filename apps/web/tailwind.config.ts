import type { Config } from "tailwindcss"
import sharedConfig from "@europa/tailwind-config/tailwind"

const config: Config = {
  ...sharedConfig,
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
} as unknown as Config

export default config 