import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#005ea2",
        base: "#1b1b1b",
      },
    },
  },
  plugins: [],
};
export default config;
