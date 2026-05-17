/**
 * Theme configuration — visual identity tokens for domain conversion.
 *
 * "Editorial SaaS" — Swiss & High-Contrast + Jewel & Luxury
 * Deep Navy primary (#0A2540) with Terracotta accent (#C27853).
 *
 * IMPORTANT: If you change values here, you MUST manually update the
 * corresponding CSS variables in `src/index.css` to match (and vice-versa).
 */
export const themeConfig = {
  colors: {
    primary: "209 72% 14%",              // #0A2540 deep navy — domain brand color
    primaryForeground: "0 0% 100%",      // text on primary backgrounds (white)
    secondary: "84 13% 90%",             // #E8EAE3 warm sage — page section backgrounds
    secondaryForeground: "209 72% 14%",  // text on secondary backgrounds (dark)
    accent: "18 49% 54%",                // #C27853 terracotta — CTA buttons, links
    accentForeground: "0 0% 100%",       // text on accent backgrounds
  },

  fonts: {
    heading: "'Outfit', sans-serif",     // crisp geometric headings
    body: "'Manrope', sans-serif",       // technical, readable body text
  },

  borderRadius: "0.5rem",               // global rounding — sharp/corporate
} as const;
