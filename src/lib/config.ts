/**
 * URL of the GraphQL server that manages "projects".
 *
 * Configurable via the `VITE_GRAPHQL_URL` environment variable (see `.env`).
 * Falls back to the local development server when unset.
 */
export const GRAPHQL_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:8080/projects';
