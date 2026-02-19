/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#0dccf2",
                "background-light": "#f5f8f8",
                "background-dark": "#101f22",
                "glass-border": "rgba(255, 255, 255, 0.1)",
                "glass-surface": "rgba(255, 255, 255, 0.05)",
            },
            fontFamily: {
                display: ["Space Grotesk", "sans-serif"],
            },
            animation: {
                "fade-in-up": "fadeInUp 0.3s ease-out",
            },
            keyframes: {
                fadeInUp: {
                    "0%": { opacity: "0", transform: "translateY(10px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
            },
        },
    },
    plugins: [],
}
