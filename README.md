<div align="center">

<h1>🖥️ Patrolon Admin</h1>

<h3>Your infrastructure. Always on patrol.</h3>

<p><b>Pair, connect and configure your monitoring from one clean page.</b></p>

<p>
  <a href="https://github.com/patrolon/patrolon-admin/actions/workflows/ci.yml"><img src="https://github.com/patrolon/patrolon-admin/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/badge/license-AGPL_3.0_or_later-3DD6A3?style=for-the-badge" alt="license AGPL 3.0 or later">
  <img src="https://img.shields.io/badge/React-19.3-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19.3">
  <img src="https://img.shields.io/badge/TypeScript-7.1-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 7.1">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8">
</p>

<p>
  <a href="https://patrolon.dev/docs"><img src="https://img.shields.io/badge/📖_Read_the_documentation-patrolon.dev%2Fdocs-3DD6A3?style=for-the-badge&labelColor=0d1117" height="48" alt="Read the documentation at patrolon.dev/docs"></a>
</p>

<p>
  <a href="https://github.com/patrolon/patrolon-core">🧠 Core</a> ·
  <b>🖥️ Admin</b> ·
  <a href="https://github.com/patrolon/patrolon-agent-linux">🐧 Agent</a> ·
  <a href="https://github.com/patrolon/patrolon-dockerproxy">🚧 Docker proxy</a> ·
  <a href="https://github.com/patrolon/patrolon-protocol">📜 Protocol</a>
</p>

</div>

The administration page of [Patrolon](https://github.com/patrolon), a self
hosted server monitoring system. It pairs phones and agents, shows who is
connected, and configures notification channels, integrations and API keys.

It is not a monitoring dashboard (that is the mobile app) and it never talks to
the database: everything goes through the Patrolon Core API.

## 📸 Screenshots

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/login.png" width="420" alt="Sign in"><br><sub><b>Sign in</b></sub></td>
<td align="center" width="50%"><img src="docs/images/pairing.png" width="420" alt="Pairing a phone"><br><sub><b>Pairing a phone</b></sub></td>
</tr>
</table>

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/devices.png" width="280" alt="Devices"><br><sub><b>Devices</b></sub></td>
<td align="center" width="33%"><img src="docs/images/integrations.png" width="280" alt="Integrations"><br><sub><b>Integrations</b></sub></td>
<td align="center" width="33%"><img src="docs/images/channels.png" width="280" alt="Channels"><br><sub><b>Channels</b></sub></td>
</tr>
</table>

The screenshots show made up data.

## ✨ Features

| Feature | What you get |
|---|---|
| 📲 **Pairing** | A QR code and single use code for phones, a code for agents, with a countdown |
| 🟢 **Devices** | Live connections, revoking phones and removing agents |
| 🔋 **Integrations** | NUT (UPS) servers, read only, with status and the units found |
| 🔔 **Channels** | ntfy, webhook, Telegram and Native Push, with a test message |
| 🧩 **Apps** | The app catalog of the mobile app, ordered by drag and drop, with icons you upload or take from selfh.st/icons |
| 🗝️ **API keys** | For your own scripts; a key is shown once |
| 🌍 **Comfort** | English and Turkish, light and dark theme |

## 🔑 Safe first sign in

```mermaid
flowchart LR
    token["First setup<br/>admin token"] --> password["Set a password<br/>12 to 128 characters"]
    password --> closed["Token is refused"]
```

## 🖼️ App icons

Icons offered in the Apps section come from [selfh.st/icons](https://selfh.st/icons),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They are
resized to at most 128x128 before being saved. Logos may be trademarks of their
owners. The browser downloads them from `cdn.jsdelivr.net`, which therefore sees
your IP address and the icons requested; turn this off under Settings.

## 📖 Documentation

Setup, configuration and everyday use live on the website.

| Guide | Inside |
|---|---|
| **[Admin page](https://patrolon.dev/docs/en/install/admin.html)** | Setup, sections, TLS |
| **[First setup](https://patrolon.dev/docs/en/scenarios/first-setup.html)** | Sign in, password and recovery |
| **[Pairing](https://patrolon.dev/docs/en/scenarios/pairing.html)** | Pairing and revoking phones |
| **[Environment variables](https://patrolon.dev/docs/en/install/env.html#admin)** | Every setting |

## 🛡️ Security promise

* A password is required right after the first sign in, and the setup token stops working.
* Only a short lived access token is kept in the browser session; signing out revokes it.
* Stored secrets are never read back.
* Notification content sent through `ntfy.sh` is readable there. Use your own ntfy server if that matters.

The full picture, limits included, is on the **[security page](https://patrolon.dev/docs/en/security.html)**.

<details>
<summary>🔏 <b>Verify the image</b></summary>
<br>

Image: `ghcr.io/patrolon/patrolon-admin`. Release images carry an SBOM and build provenance and are signed with [cosign](https://docs.sigstore.dev/cosign/system_config/installation/) (keyless).

```sh
cosign verify ghcr.io/patrolon/patrolon-admin:0.0.3 \
  --certificate-identity-regexp '^https://github\.com/patrolon/patrolon-admin/\.github/workflows/ci\.yml@refs/(heads/main|tags/v.+)$' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

</details>

## 🧪 Development

`bun run dev` starts it. More in the **[development guide](https://patrolon.dev/docs/en/development.html)**.

## 🏷️ Releasing

Merge a pull request. When it changes what is shipped (`feat`, `fix`, `perf`,
`refactor`, `revert` or a dependency update), CI releases the next patch version
of the image and tags it.

## ⚖️ License

[GNU Affero General Public License v3.0 or later](LICENSE).

Copyright (C) 2026 Orkun KARAKUŞ

The "Patrolon" name and logo belong to Orkun KARAKUŞ. Derived products must use a different name and logo.

<div align="center">
<br>
<sub>🛡️ Patrolon by <a href="https://orkunkarakus.com">Orkun KARAKUŞ</a></sub>
</div>

## 👨‍💻 Author

<div align="center">

<a href="https://orkunkarakus.com">
  <img src="docs/images/author.svg" width="100%" alt="Designed and built by Orkun KARAKUŞ">
</a>

<p>
  <a href="https://orkunkarakus.com"><img src="https://img.shields.io/badge/🌍_orkunkarakus.com-3DD6A3?style=for-the-badge" alt="orkunkarakus.com"></a>
</p>

</div>
