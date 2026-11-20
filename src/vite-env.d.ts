/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Design de l'app : corvel (d'origine), editorial, nuit, suisse, doux ou plan. */
  readonly VITE_THEME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
