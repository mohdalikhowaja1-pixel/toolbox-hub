# MyToolX QR Code Generator & Scanner

A compact Chrome Manifest V3 extension for generating, customizing, sharing and scanning QR codes from a single-screen popup.

## Interface

- Compact 400 × 530 px popup designed to fit without scrolling.
- MyToolX indigo/violet brand header and Generate / Scan Image mode switcher.
- Single-line text or URL input with Current Page and Clear actions.
- Live QR preview with a small centre brand badge and high error correction.
- Download PNG, Copy QR image, Share Code and Customize Color actions.
- Scan mode supports PNG, JPG, GIF, WebP and BMP image files, including drag and drop.
- Toast feedback and reduced-motion support.

## Privacy and permissions

- QR generation and image decoding run locally in the extension popup.
- No account, analytics, tracking, backend, or remote scripts are used.
- The `activeTab` permission is used only after the user opens the extension, to read the current tab URL when they press **Current Page**.
- QR text, selected images and decoded contents are not transmitted or stored by the extension.
- Decoded links are never opened automatically. The user must choose **Open link**.
- Share Code uses the browser's native share sheet when available and otherwise copies the QR content text.

## Local testing

1. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this `mytoolx-qr` directory, the one containing `manifest.json`.
5. Test generation, current-page capture, PNG download, image copy, share fallback, color customization, image scanning, decoded text copy, and manual link opening.

## Included libraries and licences

- `qrcode.js`: QR generation library, MIT licence. See `LICENSE-qrcodejs.txt`.
- `jsQR.js`: QR image decoding library, Apache License 2.0. See `LICENSE-jsQR.txt`.

The corresponding licence notices are retained in this folder.

## Current status

Version 0.2.0 is a redesigned development build. Automated QA and manual testing in current stable Chrome and Edge must pass before release. The Chrome Web Store privacy disclosure and listing assets also require final review. No production website changes, merge, deployment or store submission are authorized by this development update.
