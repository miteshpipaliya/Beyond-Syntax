import parser from "@typescript-eslint/parser";
export default [
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parser },
    rules: {
      "no-debugger": "error",
      "no-duplicate-imports": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-binary-expression": "error",
    },
  },
];
