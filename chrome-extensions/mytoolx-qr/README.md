# MyToolX QR Code Generator & Scanner

A free Chrome Manifest V3 extension for creating, customizing, sharing and scanning QR codes in a compact popup. The extension is free permanently, with no subscription, paid tier, in-extension advertising or usage tracking.

## Interface and features

- Compact popup with the MyToolX indigo/violet brand header and Generate / Scan Image mode switcher.
- Enter text or a URL, or choose Current Page to insert the active tab URL after invoking the extension.
- Live QR preview with a centre brand badge and high error correction.
- Download PNG, Copy QR image, Share Code and Customize Color actions.
- Scan PNG, JPG, GIF, WebP and BMP images, including drag and drop.
- Copy decoded text and manually choose whether to open a decoded website link.
- Toast feedback and reduced-motion support.

## Privacy and permissions

- QR generation, image decoding and QR content processing run locally in the extension.
- No account, extension analytics, telemetry, backend upload or remote scripts are used.
- The activeTab permission is used only after the user invokes the extension. It reads the active tab URL only when the user chooses Current Page.
- QR text, selected images and decoded content are not uploaded to MyToolX servers or stored by the extension.
- Share Code may pass the entered text or URL to the browser or device's native sharing interface only after the user chooses that action. The user selects the recipient or destination.
- Decoded links are never opened automatically. The user must choose Open link.
- The extension does not collect browsing history or track extension usage.
- See the MyToolX Privacy Policy at https://mytoolx.org/privacy.html and Terms of Service at https://mytoolx.org/terms.html.

## Local testing

1. Open chrome://extensions in Chrome or edge://extensions in Edge.
2. Enable Developer mode.
3. Select Load unpacked.
4. Choose this mytoolx-qr directory, the one containing manifest.json.
5. Test generation, current-page capture, PNG download, image copy, native share/copy fallback, color customization, image scanning, decoded text copy, and manual link opening.

## Included libraries and licences

- qrcode.js: QR generation library, MIT licence. See LICENSE-qrcodejs.txt.
- jsQR.js: QR image decoding library, Apache License 2.0. See LICENSE-jsQR.txt.

The corresponding licence notices are retained in this folder.

## Current release status

Version 2.0.0. The latest automated QA workflow passed after the logo alignment update. Manual testing in the user's installed stable Chrome, final store asset review, and the Chrome Web Store publisher's privacy declarations and submission remain required. No Chrome Web Store submission or publication has yet occurred.
