const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
const backendUrl =
  configuredBackendUrl ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8080"
    : undefined);

if (!backendUrl) {
  throw new Error(
    "NEXT_PUBLIC_BACKEND_URL must be configured for production deployments.",
  );
}

export const BACKEND_URL = backendUrl.replace(/\/+$/, "");
