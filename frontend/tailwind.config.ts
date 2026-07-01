import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { 
    extend: {
      colors: {
        brand: {
          DEFAULT: '#7c3aed',
          hover: '#6d28d9'
        }
      }
    } 
  },
  plugins: [],
};
export default config;
