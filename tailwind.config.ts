import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#102A43",
          green: "#20A675",
          pale: "#EAF7F1"
        }
      }
    }
  },
  plugins: []
};

export default config;