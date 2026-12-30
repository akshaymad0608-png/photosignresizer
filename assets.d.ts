/** Vite's `?url` imports resolve to the emitted file's address. */
declare module '*?url' {
  const url: string;
  export default url;
}
