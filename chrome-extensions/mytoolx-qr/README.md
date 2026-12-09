# MyToolX QR Code Generator & Scanner

A Chrome Manifest V3 extension for generating QR codes from text or the active webpage and decoding QR codes from local image files.

## Privacy

- QR generation and image decoding run locally in the extension popup.
- No account, analytics, tracking, backend, or remote scripts are used.
- The `activeTab` permission is used only after the user opens the extension, to read the current tab URL when they press **Use current page**.
- Uploaded images and decoded contents are not transmitted.
- Decoded links are never opened automatically. The user must choose **Open link**.

## Local testing

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this `mytoolx-qr` directory.
5. Test generation, current-page capture, PNG download, image copy, image scanning, decoded text copy, and manual link opening.

## Included libraries and licences

- `qrcode.js`: QR generation library, MIT licence. See `LICENSE-qrcodejs.txt`.
- `jsQR.js`: QR image decoding library, Apache License 2.0. See `LICENSE-jsQR.txt`.

The corresponding licence notices are retained in this folder.

## Current status

Development build. Not yet approved for Chrome Web Store submission. Icons, full automated tests, browser compatibility checks, accessibility review, and final privacy/store listing review remain before release.
