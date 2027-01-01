import js from "@eslint/js";
import security from "eslint-plugin-security";
import globals from "globals";

export default [
  { ignores: ["coverage/"] },
  js.configs.recommended,
  security.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // Reports every obj[key], even with fixed keys. Keys from visitors are
      // checked with Object.hasOwn before they are used.
      "security/detect-object-injection": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_|next|req|res" }],
      complexity: ["error", 15],
    },
  },
];
