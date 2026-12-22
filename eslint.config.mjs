import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: [
      "dist/**/*",
      ".next/**",
      ".next-dev/**",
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
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
