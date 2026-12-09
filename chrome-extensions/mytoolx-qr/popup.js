/* MyToolX QR extension. All QR work is performed locally in this popup. */
"use strict";

const $ = (id) => document.getElementById(id);
const textInput = $("qrText");
const preview = $("qrPreview");
const downloadButton = $("downloadQr");
const copyButton = $("copyQr");
const status = $("generateStatus");
const toast = $("toast");
let previewDataUrl = "";
let toastTimer;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function showPanel(which) {
  const generate = which === "generate";
  $("generatePanel").classList.toggle("hidden", !generate);
  $("scanPanel").classList.toggle("hidden", generate);
  $("generateTab").classList.toggle("active", generate);
  $("scanTab").classList.toggle("active", !generate);
  $("generateTab").setAttribute("aria-selected", String(generate));
  $("scanTab").setAttribute("aria-selected", String(!generate));
}

$("generateTab").addEventListener("click", () => showPanel("generate"));
$("scanTab").addEventListener("click", () => showPanel("scan"));

function makeQrData(text, size) {
  const holder = document.createElement("div");
  new QRCode(holder, {
    text,
    width: size,
    height: size,
    colorDark: "#111827",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M
  });
  const sourceCanvas = holder.querySelector("canvas");
  if (!sourceCanvas) throw new Error("The QR image could not be generated. Try shorter text.");

  // Add the QR standard's clear quiet zone so phone cameras and image decoders
  // can reliably locate the finder patterns, including in downloaded PNGs.
  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = size;
  outputCanvas.height = size;
  const outputContext = outputCanvas.getContext("2d");
  outputContext.fillStyle = "#ffffff";
  outputContext.fillRect(0, 0, size, size);
  outputContext.imageSmoothingEnabled = false;
  const margin = Math.round(size * 0.12);
  outputContext.drawImage(sourceCanvas, margin, margin, size - margin * 2, size - margin * 2);
  return outputCanvas.toDataURL("image/png");
}

function renderQr() {
  const value = textInput.value.trim();
  previewDataUrl = "";
  downloadButton.disabled = true;
  copyButton.disabled = true;

  if (!value) {
    preview.className = "preview empty";
    preview.replaceChildren();
    const icon = document.createElement("span");
    icon.className = "placeholder-icon";
    icon.textContent = "▦";
    const label = document.createElement("span");
    label.textContent = "Your QR code will appear here";
    preview.append(icon, label);
    setStatus("Your content is processed locally. Nothing is uploaded.");
    return;
  }

  try {
    previewDataUrl = makeQrData(value, 220);
    const image = document.createElement("img");
    image.alt = "Generated QR code";
    image.src = previewDataUrl;
    preview.className = "preview";
    preview.replaceChildren(image);
    downloadButton.disabled = false;
    copyButton.disabled = false;
    setStatus("QR code ready. It contains exactly the text you entered.");
  } catch (error) {
    preview.className = "preview empty";
    preview.textContent = "Unable to generate this QR code.";
    setStatus(error.message || "Could not generate this QR code.", true);
  }
}

textInput.addEventListener("input", renderQr);
$("clearText").addEventListener("click", () => {
  textInput.value = "";
  renderQr();
  textInput.focus();
});

$("currentPage").addEventListener("click", async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url || !/^https?:\/\//i.test(tab.url)) {
      setStatus("This browser page does not expose a normal website URL. Open a regular webpage and try again.", true);
      return;
    }
    textInput.value = tab.url;
    renderQr();
    setStatus("Current webpage URL added. Check it before sharing.");
  } catch {
    setStatus("Chrome could not read this tab. Close and reopen the extension, then try again.", true);
  }
});

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

downloadButton.addEventListener("click", () => {
  const value = textInput.value.trim();
  if (!value) return;
  try {
    const image = makeQrData(value, 1000);
    downloadDataUrl(image, "mytoolx-qr-code.png");
    notify("QR image downloaded.");
  } catch (error) {
    setStatus(error.message || "Could not create the download.", true);
  }
});

copyButton.addEventListener("click", async () => {
  if (!previewDataUrl) return;
  try {
    const response = await fetch(previewDataUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    notify("QR image copied.");
  } catch {
    notify("Image copying is not available here. Use Download PNG instead.");
  }
});

function setScanStatus(message, isError = false) {
  $("scanStatus").textContent = message;
  $("scanStatus").classList.toggle("error", isError);
}

function isWebUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("This image could not be opened. Try a PNG or JPG image."));
    };
    image.src = objectUrl;
  });
}

async function scanFile(file) {
  const supportedTypes = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp"];
  const supportedExtensions = ["png", "jpg", "jpeg", "gif", "webp", "bmp"];
  const extension = file && file.name ? file.name.toLowerCase().split(".").pop() : "";
  if (!file || (!supportedTypes.includes(file.type) && !supportedExtensions.includes(extension))) {
    setScanStatus("Please choose a PNG, JPG, GIF, WebP or BMP image.", true);
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    setScanStatus("This image is larger than 15 MB. Please choose a smaller image.", true);
    return;
  }
  setScanStatus("Scanning image on this device…");
  $("scanResult").classList.add("hidden");
  $("openDecoded").classList.add("hidden");

  try {
    const image = await loadImage(file);
    if (image.naturalWidth * image.naturalHeight > 40000000) {
      setScanStatus("This image has too many pixels to scan safely. Please resize it and try again.", true);
      return;
    }
    const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height);
    const result = jsQR(pixels.data, width, height, { inversionAttempts: "attemptBoth" });

    if (!result || !result.data) {
      setScanStatus("No readable QR code was found. Try a clearer, well-lit image.", true);
      return;
    }

    // qrcodejs marks UTF-8 payloads with a BOM; omit that transport marker from the displayed text.
    const decodedText = result.data.charCodeAt(0) === 0xFEFF ? result.data.slice(1) : result.data;
    $("decodedText").value = decodedText;
    $("scanResult").classList.remove("hidden");
    if (isWebUrl(decodedText)) $("openDecoded").classList.remove("hidden");
    setScanStatus("QR code decoded successfully. Review the result before opening any link.");
  } catch (error) {
    setScanStatus(error.message || "The image could not be scanned.", true);
  }
}

$("imageFile").addEventListener("change", (event) => {
  const file = event.target.files && event.target.files[0];
  if (file) scanFile(file);
  event.target.value = "";
});

$("copyDecoded").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("decodedText").value);
    notify("Decoded content copied.");
  } catch {
    $("decodedText").focus();
    $("decodedText").select();
    notify("Select the decoded content and copy it.");
  }
});

$("openDecoded").addEventListener("click", () => {
  const value = $("decodedText").value.trim();
  if (isWebUrl(value)) chrome.tabs.create({ url: value });
});

const dropZone = $("dropZone");
for (const eventName of ["dragenter", "dragover"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
  });
}
dropZone.addEventListener("drop", (event) => {
  const file = event.dataTransfer && event.dataTransfer.files[0];
  if (file) scanFile(file);
});

renderQr();
