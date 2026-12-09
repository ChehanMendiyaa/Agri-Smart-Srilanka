import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", ".next-e2e/**", "node_modules/**", "data-pipeline/.venv/**"] },
  ...nextVitals,
  {
    rules: {
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default config;
