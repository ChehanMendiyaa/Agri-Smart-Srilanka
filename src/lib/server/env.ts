import "server-only";

const PLACEHOLDER_SECRETS = new Set([
  "replace_with_a_random_secret_at_least_32_characters",
  "agrismart_secure_jwt_token_sl_2026",
  "changeme",
]);

function isValidSecret(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length >= 32 && !PLACEHOLDER_SECRETS.has(trimmed);
}

/**
 * Fails fast on server startup in production if required configuration or secrets are missing.
 */
export function validateProductionEnv(): void {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PHASE === "phase-production-build"
  ) {
    return;
  }

  const errors: string[] = [];

  if (!process.env.MONGODB_URI?.trim()) {
    errors.push("MONGODB_URI must be set in production.");
  }

  if (!isValidSecret(process.env.JWT_SECRET)) {
    errors.push(
      "JWT_SECRET must be set to a non-placeholder secret of at least 32 characters in production."
    );
  }

  if (!isValidSecret(process.env.N8N_WEBHOOK_SECRET)) {
    errors.push(
      "N8N_WEBHOOK_SECRET must be set to a non-placeholder secret of at least 32 characters in production."
    );
  }

  if (errors.length > 0) {
    throw new Error(`Invalid production environment configuration:\n- ${errors.join("\n- ")}`);
  }
}

export function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
