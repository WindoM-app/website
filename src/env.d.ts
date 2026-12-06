/** Build-time env the site reads. Set in the CI build or the shell; see src/lib/site.ts. */
interface ImportMeta {
  readonly env?: { readonly VITE_API_URL?: string };
}
