
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        "surface": "#fbf8ff",
        "surface-dim": "#dbd9e3",
        "surface-bright": "#fbf8ff",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f5f2fd",
        "surface-container": "#efecf7",
        "surface-container-high": "#e9e7f1",
        "surface-container-highest": "#e4e1eb",
        "on-surface": "#1b1b22",
        "on-surface-variant": "#454653",
        "inverse-surface": "#303037",
        "inverse-on-surface": "#f2effa",
        "outline": "#767685",
        "outline-variant": "#c6c5d6",
        "surface-tint": "#1a1a1a",
        "primary": "#1a1a1a",
        "on-primary": "#ffffff",
        "primary-container": "#333333",
        "on-primary-container": "#ffffff",
        "inverse-primary": "#999999",
        "secondary": "#575a8a",
        "on-secondary": "#ffffff",
        "secondary-container": "#c5c8fe",
        "on-secondary-container": "#4f5281",
        "tertiary": "#8e4e00",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#b26300",
        "on-tertiary-container": "#0c0300",
        "error": "#ba1a1a",
        "on-error": "#ffffff",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",
        "primary-fixed": "#e5e5e5",
        "primary-fixed-dim": "#cccccc",
        "on-primary-fixed": "#1a1a1a",
        "on-primary-fixed-variant": "#444444",
        "secondary-fixed": "#e0e0ff",
        "secondary-fixed-dim": "#c0c2f8",
        "on-secondary-fixed": "#131642",
        "on-secondary-fixed-variant": "#404370",
        "tertiary-fixed": "#ffdcc1",
        "tertiary-fixed-dim": "#ffb779",
        "on-tertiary-fixed": "#2e1500",
        "on-tertiary-fixed-variant": "#6c3a00",
        "background": "#fbf8ff",
        "on-background": "#1b1b22",
        "surface-variant": "#e4e1eb"
      },
      borderRadius: {
        "sm": "0.25rem",
        "DEFAULT": "0.5rem",
        "md": "0.75rem",
        "lg": "1rem",
        "xl": "1.5rem",
        "full": "9999px"
      },
      spacing: {
        "unit": "4px",
        "xs": "0.5rem",
        "sm": "1rem",
        "md": "1.5rem",
        "lg": "2rem",
        "xl": "4rem",
        "gutter": "1.5rem",
        "container-max": "1280px"
      },
      fontFamily: {
        "display-lg": ["Plus Jakarta Sans"],
        "headline-sm": ["Plus Jakarta Sans"],
        "headline-md": ["Plus Jakarta Sans"],
        "body-lg": ["Inter"],
        "label-caps": ["Inter"],
        "body-base": ["Inter"]
      },
      fontSize: {
        "display-lg": ["48px", { "lineHeight": "1.1", "letterSpacing": "-0.03em", "fontWeight": "700" }],
        "headline-sm": ["24px", { "lineHeight": "1.3", "letterSpacing": "-0.01em", "fontWeight": "600" }],
        "headline-md": ["32px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "body-lg": ["18px", { "lineHeight": "1.6", "letterSpacing": "0", "fontWeight": "400" }],
        "label-caps": ["12px", { "lineHeight": "1", "letterSpacing": "0.05em", "fontWeight": "700" }],
        "body-base": ["16px", { "lineHeight": "1.6", "letterSpacing": "0", "fontWeight": "400" }]
      }
    },
  },
  plugins: [],
}
export default config;
