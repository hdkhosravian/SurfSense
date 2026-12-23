import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      "dist/**/*",
      ".next/**",
      ".next-dev/**",
      ".remember/**",
      "next-env.d.ts",
      "node_modules/**",
      "backend/**",
      "docker/**",
      "docs/**",
      ".agents/**",
      ".claude/**",
      ".cursor/**",
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // A leading underscore marks a field that is taken out of an object on purpose.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // New with eslint-plugin-react-hooks 7: rules for code that the React Compiler will optimise. The app does
      // not use the compiler, and 39 places written before these rules break them, so they warn until rewritten.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/static-components": "warn",
    },
  },
];

export default eslintConfig;
