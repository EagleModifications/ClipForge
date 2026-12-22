# ClipForge

A local-first game clipping desktop app starter built with Tauri 2, React, TSX and TypeScript.

## Requirements

- Windows 10/11
- Node.js LTS and npm
- Rust stable toolchain
- Microsoft C++ Build Tools (Visual Studio Build Tools)
- WebView2 Runtime

Install Tauri prerequisites: https://v2.tauri.app/start/prerequisites/

## Run in development

```bash
npm install
npm run tauri dev
```

Frontend-only preview:

```bash
npm run dev
```

## Build Windows installers

```bash
npm run tauri build
```

Installers are generated under:

`src-tauri/target/release/bundle/`

The project includes a ClipForge Windows icon at `src-tauri/icons/icon.ico`, required by the Windows resource build.

## Configure in-app updates

This project uses Tauri's official updater plugin.

1. Create a GitHub repository for this project.
2. Generate an updater signing key:

   ```bash
   npm run tauri signer generate -- -w ~/.tauri/clipforge.key
   ```

   Keep the private key and its password secret. Never commit them.

3. Put the generated public key into `plugins.updater.pubkey` in `src-tauri/tauri.conf.json`.
4. Replace the example GitHub endpoint with your repository's release endpoint.
5. In PowerShell, set the private key before building:

   ```powershell
   $env:TAURI_SIGNING_PRIVATE_KEY="C:\path\to\clipforge.key"
   $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD="YOUR_KEY_PASSWORD"
   npm run tauri build
   ```

6. Publish the generated installer/update artifacts and a `latest.json` manifest to the configured endpoint. The updater checks this manifest, verifies the signature, downloads and installs the update, then relaunches the app.

For the exact manifest format and release workflow, follow:
https://v2.tauri.app/plugin/updater/

**Important:** Do not publish a production installer with the placeholder public key or endpoint. The updater will not work until signing and hosting are configured. Tauri updater artifacts must be signed.

## Current prototype scope

Implemented:
- Dashboard, clip library, recording settings and app settings UI
- Local preference and sample-library persistence in browser storage
- Update check on launch and manual update check
- In-app update prompt, signed update installation and relaunch wiring
- Windows NSIS/MSI bundling configuration

Not implemented yet:
- Actual game/window capture
- Replay buffer and video encoding
- Global hotkey registration
- Real file-system clip browsing and media playback
- Windows startup registration
- Native audio device selection

The current "Start capture preview" and "Save test clip" buttons are UI demonstrations, not real recording controls. The sample clip list is not actual footage. Next step is a native capture/encoder service, with local files written to the user's selected directory.

## Privacy

The prototype does not upload clips. The update checker contacts the configured update endpoint only.


## UI alignment update

The desktop shell now follows Clippy's visual system: compact charcoal navigation,
flat panels, purple primary actions, matching typography scale, focus states and
reduced-motion behavior. ClipForge's own pages, settings model and updater remain
intact; Clippy's capture backend was not copied because it is a separate Rust
application/backend with different commands and data models.

**Important:** the current ClipForge Home capture controls and sample clip creation
are still UI/demo behavior. This UI refresh does not add a native replay-buffer,
global-hotkey, audio-capture or background-daemon implementation.
