/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  /** "docker" in the Docker image's build; read it as IN_CONTAINER. */
  readonly VITE_LENZ_RUNTIME?: "docker"
  /** lenz_local/VERSION, in the Docker image's build. */
  readonly VITE_LENZ_VERSION?: string
}

declare module "*.wasm?data-url" {
  const url: string
  export default url
}
