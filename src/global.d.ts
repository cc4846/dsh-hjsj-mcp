/**
 * Injected by tsdown's `define` at build time from package.json#version.
 * See tsdown.config.ts.
 */
declare const __PKG_VERSION__: string

/**
 * Injected by tsdown's `define` at build time from package.json#name.
 * The client bundle registers itself under this id and the profile addresses
 * the plugin by it, so a rename must go through the build, never a literal.
 */
declare const __PKG_NAME__: string
