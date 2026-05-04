import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211c",
        moss: "#355b3f",
        coral: "#d56854",
        gold: "#e0aa3e",
        cloud: "#f7f5ef"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(23, 33, 28, 0.11)"
      }
    }
  },
  plugins: []
};

export default config;
