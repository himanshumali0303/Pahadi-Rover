import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  globalIgnores(["dist", "public"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    rules: {
      // ESLint's core no-unused-vars does not treat JSX identifiers as usage;
      // this is the rule that bridges that gap.
      "react/jsx-uses-vars": "error",
      // `lucideIcon(...)` is a factory that returns a component, and each page
      // re-exports its `metadata` object as `META` — both are invisible to the
      // rule's static component detection but are safe for fast refresh.
      "react-refresh/only-export-components": [
        "error",
        {
          allowConstantExport: true,
          allowCompoundComponents: true,
          extraHOCs: ["lucideIcon"],
          allowExportNames: ["META"],
        },
      ],
    },
    settings: { react: { version: "detect" } },
  },
  {
    files: ["vite.config.js"],
    languageOptions: {
      globals: globals.node,
      sourceType: "module",
    },
  },
]);

export default eslintConfig;
