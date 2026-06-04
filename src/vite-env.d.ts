/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL of the GraphQL server used for all project CRUD operations. */
  readonly VITE_GRAPHQL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
