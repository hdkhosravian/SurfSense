import assert from "node:assert/strict"
import { test } from "node:test"

import { tlsMode } from "./tls-mode.ts"

test("with neither a domain nor TLS asked for, Caddy serves plain HTTP", () => {
  assert.deepEqual(tlsMode({}), { caddyfile: "Caddyfile", env: {} })
})

test("a public domain gets its own certificate, and the domain is all Caddy needs", () => {
  assert.deepEqual(tlsMode({ LENZ_DOMAIN: "lenz.example.com" }), {
    caddyfile: "Caddyfile.domain",
    env: { LENZ_DOMAIN: "lenz.example.com" },
  })
})

test("on a LAN, Caddy's own certificates cover each allowed host, and HTTP redirects to the published port", () => {
  const mode = tlsMode({
    LENZ_TLS: "internal",
    LENZ_ALLOWED_HOSTS: "lenz.lan, 192.168.1.20",
    LENZ_HTTPS_PORT: "4943",
  })
  assert.deepEqual(mode, {
    caddyfile: "Caddyfile.lan",
    env: {
      LENZ_TLS_SITES: "https://lenz.lan, https://192.168.1.20",
      LENZ_HTTPS_PORT: "4943",
    },
  })
})

test("LAN HTTPS without allowed hosts is refused: Caddy cannot know which names to certify", () => {
  assert.throws(() => tlsMode({ LENZ_TLS: "internal" }), /LENZ_ALLOWED_HOSTS/)
})

test("an unknown TLS mode is refused rather than ignored", () => {
  assert.throws(() => tlsMode({ LENZ_TLS: "acme" }), /LENZ_TLS/)
})

test("a domain wins over LAN TLS: one certificate authority per instance", () => {
  const mode = tlsMode({ LENZ_DOMAIN: "lenz.example.com", LENZ_TLS: "internal" })
  assert.equal(mode.caddyfile, "Caddyfile.domain")
})
