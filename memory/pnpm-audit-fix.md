---
name: pnpm audit fix behavior
description: How pnpm audit --fix can affect workspace configuration and transitive dependency versions.
---

In this workspace, `pnpm audit --fix` may reserialize `pnpm-workspace.yaml`, changing key order and removing existing comments while adding vulnerability overrides. It can also select a newer major version when an override uses a lower-bound range.

**Why:** The workspace YAML contains important minimum-release-age and platform-override documentation, and broad rewrites obscure the actual security fix. A lower-bound override can also break the compatibility expected by a parent package.

**How to apply:** Inspect the full diff after `pnpm audit --fix`. Preserve existing comments and configuration, and prefer exact patched versions that stay within the affected dependency's major version. Reinstall, inspect resolved versions, run the audit, and typecheck.