export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // Fail fast to prevent “logged-in once then broken after reopen” token issues.
    // You can still run in mock modes, but auth will not be reliable without a stable secret.
    throw new Error("JWT_SECRET is not set in environment variables (server/.env)." );
  }
  return secret;
};

