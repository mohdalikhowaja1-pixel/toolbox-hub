/* =========================================================
   MYTOOLX COMMUNITY BACKEND (Hardened Code.gs)
   Preserves the existing 16-column Submissions sheet and
   the public getApproved/getStats/getTopFeatures API.
========================================================= */

const SHEET_NAME = "Submissions";
const LIMIT_DEFAULT = 12;
const LIMIT_MAX = 50;
const PAGE_MAX = 100000;
const COMMENT_MAX = 400;
const SEARCH_MAX = 100;
const DUPLICATE_WINDOW_SECONDS = 600;
const LOCK_WAIT_MS = 10000;

const TOOL_MAP = {
  "wordstorm": { en: "WordStorm", es: "WordStorm", fr: "WordStorm", cat: "Games" },
  "typing-test": { en: "Typing Speed Test", es: "Test de velocidad de escritura", fr: "Test de vitesse de frappe", cat: "Games" },
  "reaction-time-test": { en: "Reaction Time Test", es: "Test de reacción", fr: "Test de temps de réaction", cat: "Games" },
  "word-scramble": { en: "Word Scramble", es: "Palabras desordenadas", fr: "Lettres mélangées", cat: "Games" },
  "math-sprint": { en: "Math Sprint", es: "Math Sprint", fr: "Math Sprint", cat: "Games" },
  "love-calculator": { en: "Love Calculator", es: "Calculadora del amor", fr: "Calculateur d'amour", cat: "Games" },
  "cv-maker": { en: "Live CV Maker", es: "Creador de CV en vivo", fr: "Créateur de CV en direct", cat: "Free Tools" },
  "image-compressor": { en: "Image Compressor", es: "Compresor de imágenes", fr: "Compresseur d'images", cat: "Free Tools" },
  "grammar-checker": { en: "Grammar Checker", es: "Corrector gramatical", fr: "Correcteur grammatical", cat: "Free Tools" },
  "text-suite": { en: "Text & Word Suite", es: "Suite de texto y palabras", fr: "Suite texte et mots", cat: "Free Tools" },
  "prompt-studio": { en: "AI Prompt Studio", es: "Estudio de prompts de IA", fr: "Studio de prompts IA", cat: "Free Tools" },
  "ai-bio-generator": { en: "AI Bio Generator", es: "Generador de biografías con IA", fr: "Générateur de bios IA", cat: "Free Tools" },
  "article-outline": { en: "Article Outline Gen", es: "Generador de esquemas de artículos", fr: "Générateur de plans d'articles", cat: "Free Tools" },
  "text-summarizer": { en: "AI Text Summarizer", es: "Resumidor de texto con IA", fr: "Résumeur de texte IA", cat: "Free Tools" },
  "json-formatter": { en: "JSON Formatter", es: "Formateador JSON", fr: "Formateur JSON", cat: "Free Tools" },
  "base64-tool": { en: "Base64 Tool", es: "Herramienta Base64", fr: "Outil Base64", cat: "Free Tools" },
  "color-converter": { en: "Color Converter", es: "Conversor de colores", fr: "Convertisseur de couleurs", cat: "Free Tools" },
  "qr-code-generator": { en: "QR Code Gen", es: "Generador de QR", fr: "Générateur de QR", cat: "Free Tools" },
  "password-generator": { en: "Password Gen", es: "Generador de contraseñas", fr: "Générateur de mots de passe", cat: "Free Tools" },
  "unit-converter": { en: "Unit Converter", es: "Conversor de unidades", fr: "Convertisseur d'unités", cat: "Free Tools" },
  "sip-calculator": { en: "SIP Calculator", es: "Calculadora SIP", fr: "Calculateur SIP", cat: "Free Tools" },
  "loan-emi": { en: "Loan EMI Calc", es: "Calculadora de cuota de préstamo", fr: "Calculateur de mensualité", cat: "Free Tools" },
  "fee-calculator": { en: "Fee Calculator", es: "Calculadora de comisiones", fr: "Calculateur de frais", cat: "Free Tools" },
  "ats-resume-pack": { en: "ATS Resume Pack", es: "Pack de currículum ATS", fr: "Pack CV ATS", cat: "Premium Products" },
  "excel-bundle": { en: "Excel Bundle", es: "Pack Excel", fr: "Pack Excel", cat: "Premium Products" },
  "freelance-contract-kit": { en: "Contract Kit", es: "Kit de contratos freelance", fr: "Kit de contrats freelance", cat: "Premium Products" },
  "ai-prompt-vault": { en: "AI Prompt Vault", es: "Bóveda de prompts de IA", fr: "Coffre à prompts IA", cat: "Premium Products" }
};

const SUGGESTION_CATEGORIES = [
  "New Tool Ideas",
  "New Game Ideas",
  "Existing Tool Improvements",
  "Website Improvements"
];

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || "");
    if (action === "getApproved") return getApprovedReviews({ parameter: params });
    if (action === "getStats") return getStats();
    if (action === "getTopFeatures") return getTopFeatures();
    return handleResponse({ status: "error", message: "Unknown action." });
  } catch (err) {
    console.error("Community GET failed: " + String(err && err.message || err));
    return handleResponse({ status: "error", message: "Unable to process request." });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || typeof e.postData.contents !== "string") {
      return handleResponse({ status: "error", message: "Invalid request." });
    }
    if (e.postData.contents.length > 12000) {
      return handleResponse({ status: "error", message: "Submission is too large." });
    }
    const data = JSON.parse(e.postData.contents);
    return handleSubmission(data);
  } catch (err) {
    console.error("Community POST failed: " + String(err && err.message || err));
    return handleResponse({ status: "error", message: "Invalid submission or temporary server issue." });
  }
}

function handleResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Required submissions sheet was not found.");
  return sheet;
}

function cleanText_(value, maxLength, fieldName, required) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error("Invalid " + fieldName + ".");
  }
  const cleaned = String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (required && !cleaned) throw new Error("Missing " + fieldName + ".");
  if (cleaned.length > maxLength) throw new Error(fieldName + " is too long.");
  return cleaned;
}

function safeSheetText_(value) {
  const text = String(value === undefined || value === null ? "" : value);
  // Force untrusted strings to be stored as text, not spreadsheet formulas.
  return /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
}

function parseSubmission_(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid submission.");
  }

  const formType = cleanText_(data.formType, 20, "form type", true);
  if (formType !== "review" && formType !== "suggestion") {
    throw new Error("Unsupported form type.");
  }

  const commentText = cleanText_(data.commentText, COMMENT_MAX, "comment", true);
  const authorName = cleanText_(data.authorName, 40, "author name", false) || "Anonymous";
  const country = cleanText_(data.country, 40, "country", false);
  const rawLanguage = cleanText_(data.language || "en", 2, "language", false).toLowerCase();
  const language = ["en", "es", "fr"].indexOf(rawLanguage) >= 0 ? rawLanguage : "en";

  let toolId = "";
  let pageName = "MyToolX";
  let pageCategory = "Suggestions";
  let suggestionCategory = "";
  let suggestionTitle = "";
  let starRating = "";
  let recommendation = "Yes";
  let pageUrl = "";

  if (formType === "suggestion") {
    suggestionCategory = cleanText_(data.suggestionCategory, 50, "suggestion category", true);
    if (SUGGESTION_CATEGORIES.indexOf(suggestionCategory) < 0) {
      throw new Error("Unsupported suggestion category.");
    }
    suggestionTitle = cleanText_(data.suggestionTitle, 120, "suggestion title", true);
  } else {
    toolId = cleanText_(data.targetPageId, 80, "tool", true);
    if (!Object.prototype.hasOwnProperty.call(TOOL_MAP, toolId)) {
      throw new Error("Unsupported tool.");
    }
    pageName = TOOL_MAP[toolId][language] || TOOL_MAP[toolId].en;
    pageCategory = TOOL_MAP[toolId].cat;
    const ratingNumber = Number(data.starRating);
    if (!Number.isInteger(ratingNumber) || ratingNumber < 1 || ratingNumber > 5) {
      throw new Error("Rating must be between 1 and 5.");
    }
    starRating = ratingNumber;
    recommendation = cleanText_(data.recommendation || "Yes", 20, "recommendation", false) || "Yes";
    if (["Yes", "No", "Maybe"].indexOf(recommendation) < 0) recommendation = "Yes";
    // Never trust a visitor-supplied URL. Build it from the allow-listed tool ID.
    pageUrl = toolId + ".html";
  }

  return {
    formType: formType,
    toolId: toolId,
    pageName: pageName,
    pageCategory: pageCategory,
    suggestionCategory: suggestionCategory,
    suggestionTitle: suggestionTitle,
    starRating: starRating,
    commentText: commentText,
    recommendation: recommendation,
    language: language,
    pageUrl: pageUrl,
    authorName: authorName,
    country: country
  };
}

function submissionSignature_(record) {
  // JSON encoding avoids ambiguous signatures when a field contains a separator.
  const fields = [
    record.formType, record.toolId, record.suggestionCategory,
    record.suggestionTitle, record.starRating, record.commentText,
    record.recommendation, record.authorName, record.country, record.language
  ];
  return JSON.stringify(fields.map(function(value) {
    return safeSheetText_(value).trim().toLowerCase();
  }));
}

function hasRecentSheetDuplicate_(sheet, parsed, nowMs) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;

  // Read only the most recent 500 submissions to keep each request bounded.
  const firstRow = Math.max(2, lastRow - 499);
  const rows = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, 16).getValues();
  const targetSignature = submissionSignature_(parsed);
  const windowMs = DUPLICATE_WINDOW_SECONDS * 1000;

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    const submittedAt = new Date(row[1]).getTime();
    if (!Number.isFinite(submittedAt) || nowMs - submittedAt < 0 || nowMs - submittedAt > windowMs) {
      continue;
    }
    const existing = {
      formType: row[2],
      toolId: row[3],
      suggestionCategory: row[6],
      suggestionTitle: row[7],
      starRating: row[8],
      commentText: row[9],
      recommendation: row[10],
      language: row[11],
      authorName: row[14],
      country: row[15]
    };
    if (submissionSignature_(existing) === targetSignature) return true;
  }
  return false;
}

function handleSubmission(data) {
  const parsed = parseSubmission_(data);
  const signatureSource = submissionSignature_(parsed);
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    signatureSource,
    Utilities.Charset.UTF_8
  );
  const duplicateKey = "community_submission_" +
    Utilities.base64EncodeWebSafe(digest).replace(/=+$/g, "");

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LOCK_WAIT_MS)) {
    return handleResponse({ status: "error", message: "Please try again shortly." });
  }

  try {
    const sheet = getSheet_();
    const now = Date.now();

    // The sheet is the durable duplicate check; cache is only an additional fast check.
    if (hasRecentSheetDuplicate_(sheet, parsed, now)) {
      return handleResponse({ status: "error", message: "This submission was already received. Please wait before submitting it again." });
    }

    const cache = CacheService.getScriptCache();
    if (cache.get(duplicateKey)) {
      return handleResponse({ status: "error", message: "This submission was already received. Please wait before submitting it again." });
    }

    const row = [
      "MTX-COMM-" + Utilities.getUuid().split("-")[0].toUpperCase(),
      new Date(now).toISOString(),
      parsed.formType,
      parsed.toolId,
      parsed.pageName,
      parsed.pageCategory,
      parsed.suggestionCategory,
      parsed.suggestionTitle,
      parsed.starRating,
      parsed.commentText,
      parsed.recommendation,
      parsed.language,
      parsed.pageUrl,
      "Pending",
      parsed.authorName,
      parsed.country
    ].map(safeSheetText_);

    sheet.getRange(sheet.getLastRow() + 1, 1, 1, 16).setValues([row]);
    cache.put(duplicateKey, "1", DUPLICATE_WINDOW_SECONDS);
    return handleResponse({ status: "success", message: "Submitted for moderation." });
  } finally {
    lock.releaseLock();
  }
}

function readSubmissionRows_() {
  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, 16).getValues();
}

function boundedInteger_(value, fallback, min, max) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function getApprovedReviews(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  let approved = readSubmissionRows_().filter(function(row) {
    return String(row[13]).trim() === "Approved";
  });

  const filter = cleanText_(params.filter || "all", 40, "filter", false) || "all";
  const sort = cleanText_(params.sort || "newest", 20, "sort", false) || "newest";
  const search = cleanText_(params.search || "", SEARCH_MAX, "search", false).toLowerCase();
  const page = boundedInteger_(params.page, 1, 1, PAGE_MAX);
  const limit = boundedInteger_(params.limit, LIMIT_DEFAULT, 1, LIMIT_MAX);

  if (["all", "Suggestions", "Games", "Free Tools", "Premium Products"].indexOf(filter) < 0) {
    return handleResponse({ status: "error", message: "Invalid filter." });
  }
  if (["newest", "oldest", "highest", "lowest"].indexOf(sort) < 0) {
    return handleResponse({ status: "error", message: "Invalid sort option." });
  }

  if (filter !== "all") {
    if (filter === "Suggestions") {
      approved = approved.filter(function(row) { return row[2] === "suggestion"; });
    } else {
      approved = approved.filter(function(row) { return row[5] === filter && row[2] !== "suggestion"; });
    }
  }

  if (search) {
    approved = approved.filter(function(row) {
      return String(row[9] || "").toLowerCase().indexOf(search) >= 0 ||
        String(row[4] || "").toLowerCase().indexOf(search) >= 0;
    });
  }

  if (sort === "newest") approved.sort(function(a, b) { return new Date(b[1]).getTime() - new Date(a[1]).getTime(); });
  if (sort === "oldest") approved.sort(function(a, b) { return new Date(a[1]).getTime() - new Date(b[1]).getTime(); });
  if (sort === "highest") approved.sort(function(a, b) { return Number(b[8] || 0) - Number(a[8] || 0); });
  if (sort === "lowest") approved.sort(function(a, b) { return Number(a[8] || 0) - Number(b[8] || 0); });

  const total = approved.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = approved.slice(start, start + limit).map(function(row) {
    return {
      id: String(row[0] || ""),
      timestamp: row[1],
      formType: String(row[2] || ""),
      targetPageId: String(row[3] || ""),
      pageName: String(row[4] || "MyToolX"),
      pageCategory: String(row[5] || ""),
      suggestionCategory: String(row[6] || ""),
      suggestionTitle: String(row[7] || ""),
      starRating: row[8],
      commentText: String(row[9] || ""),
      recommendation: String(row[10] || ""),
      pageUrl: String(row[12] || ""),
      authorName: String(row[14] || "Anonymous"),
      country: String(row[15] || "")
    };
  });

  return handleResponse({ status: "success", data: data, total: total, page: page, totalPages: totalPages });
}

function getStats() {
  const rows = readSubmissionRows_();
  const approved = rows.filter(function(row) { return String(row[13]).trim() === "Approved"; });
  const reviews = approved.filter(function(row) { return row[2] !== "suggestion"; });
  const suggestions = approved.filter(function(row) { return row[2] === "suggestion"; });
  let totalRating = 0;
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const uniqueTools = {};

  reviews.forEach(function(row) {
    const value = Number(row[8]);
    const stars = Number.isInteger(value) && value >= 1 && value <= 5 ? value : 5;
    totalRating += stars;
    distribution[stars]++;
    if (row[3]) uniqueTools[String(row[3])] = true;
  });

  const average = reviews.length ? (totalRating / reviews.length).toFixed(1) : "0.0";
  const percentages = {};
  Object.keys(distribution).forEach(function(star) {
    percentages[star] = reviews.length ? Math.round(distribution[star] / reviews.length * 100) : 0;
  });

  return handleResponse({
    status: "success",
    stats: {
      totalReviews: reviews.length,
      avgRating: average,
      totalSuggestions: suggestions.length,
      toolsRated: Object.keys(uniqueTools).length,
      distribution: percentages
    }
  });
}

function getTopFeatures() {
  const reviews = readSubmissionRows_().filter(function(row) {
    return String(row[13]).trim() === "Approved" && row[2] !== "suggestion" &&
      Object.prototype.hasOwnProperty.call(TOOL_MAP, String(row[3] || ""));
  });

  const map = {};
  reviews.forEach(function(row) {
    const id = String(row[3]);
    if (!map[id]) {
      map[id] = {
        id: id,
        name: TOOL_MAP[id].en,
        url: id + ".html",
        count: 0,
        totalScore: 0
      };
    }
    const rating = Number(row[8]);
    map[id].count++;
    map[id].totalScore += Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : 5;
  });

  const ranked = Object.keys(map).map(function(id) {
    const item = map[id];
    return {
      id: item.id,
      name: item.name,
      url: item.url,
      count: item.count,
      avg: (item.totalScore / item.count).toFixed(1)
    };
  }).sort(function(a, b) {
    return Number(b.avg) - Number(a.avg) || b.count - a.count;
  }).slice(0, 3);

  return handleResponse({ status: "success", data: ranked });
}
