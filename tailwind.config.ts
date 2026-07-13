import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // "Kitenge clinical" palette
        ink: "#0B2B26", // deep evergreen ink — headings, body text
        surface: "#F7FBF9", // cool mint-white page background
        mint: {
          DEFAULT: "#E3F2EC", // pale mint tint — cards, section fills
          deep: "#CDE7DC",
        },
        afya: {
          50: "#EDF9F5",
          100: "#D5F0E6",
          200: "#A9E0CE",
          300: "#73C9AF",
          400: "#3FAC8E",
          500: "#178F72",
          600: "#0C7B63", // primary
          700: "#095F4D",
          800: "#08493C",
          900: "#06362D",
        },
        sun: {
          DEFAULT: "#F3B02C", // gold — ratings, highlights
          soft: "#FBE8C2",
        },
        alert: {
          DEFAULT: "#C8102E", // Kenyan flag red — emergency / SOS ONLY
          soft: "#FBE3E7",
        },
      },
      fontFamily: {
        display: ["Sora", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["'Public Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "14px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,43,38,0.06), 0 4px 16px rgba(11,43,38,0.06)",
        lift: "0 2px 4px rgba(11,43,38,0.08), 0 12px 32px rgba(11,43,38,0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
