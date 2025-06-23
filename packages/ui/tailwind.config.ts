import type { Config } from "tailwindcss"
import sharedConfig from "@europa/tailwind-config/tailwind"

const config: Config = {
  ...sharedConfig,
  content: [
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ]
} as unknown as Config

export default config 