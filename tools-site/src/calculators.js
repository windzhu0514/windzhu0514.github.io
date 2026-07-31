const round = (value, digits = 2) => Number.parseFloat(Number(value).toFixed(digits));

function assertPositive(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${name} must be a positive number`);
  }
  return number;
}

export function calculateBmi({ heightCm, weightKg }) {
  const height = assertPositive(heightCm, "heightCm") / 100;
  const weight = assertPositive(weightKg, "weightKg");
  const bmi = round(weight / (height * height), 2);
  let category = "normal";
  if (bmi < 18.5) category = "underweight";
  if (bmi >= 25) category = "overweight";
  if (bmi >= 30) category = "obese";
  return { bmi, category };
}

export function calculateMortgagePayment({ principal, annualRate, years }) {
  const amount = assertPositive(principal, "principal");
  const months = assertPositive(years, "years") * 12;
  const monthlyRate = Number(annualRate) / 100 / 12;
  const monthlyPayment = monthlyRate === 0 ? amount / months : amount * (monthlyRate * (1 + monthlyRate) ** months) / ((1 + monthlyRate) ** months - 1);
  const totalPayment = monthlyPayment * months;
  return {
    monthlyPayment: round(monthlyPayment, 2),
    totalPayment: round(totalPayment, 0),
    totalInterest: round(totalPayment - amount, 0),
  };
}

export function calculateCompoundInterest({ principal, monthlyContribution = 0, annualRate, years }) {
  let balance = Number(principal);
  const contribution = Number(monthlyContribution);
  const months = assertPositive(years, "years") * 12;
  const monthlyRate = Number(annualRate) / 100 / 12;
  if (!Number.isFinite(balance) || balance < 0 || !Number.isFinite(contribution) || contribution < 0) {
    throw new Error("principal and monthlyContribution must be non-negative numbers");
  }
  for (let i = 0; i < months; i += 1) {
    balance = balance * (1 + monthlyRate) + contribution;
  }
  const totalContributions = Number(principal) + contribution * months;
  return {
    finalBalance: round(balance, 2),
    totalContributions: round(totalContributions, 2),
    interestEarned: round(balance - totalContributions, 2),
  };
}

const dateFromIso = (iso) => {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid date");
  return date;
};

export function calculateDateDifference(startIso, endIso) {
  const start = dateFromIso(startIso);
  const end = dateFromIso(endIso);
  const days = Math.abs(Math.round((end - start) / 86400000));
  return { days, weeks: Math.floor(days / 7), remainingDays: days % 7 };
}

export function calculateCountdown(targetIso, now = new Date()) {
  const target = new Date(targetIso);
  if (Number.isNaN(target.getTime())) throw new Error("Invalid target date");
  const totalSeconds = Math.max(0, Math.floor((target - now) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}


export function calculateCountdownByMode({ mode, targetDateTime, minutes = 0, seconds = 0, now = new Date() }) {
  let totalSeconds;
  if (mode === "datetime") {
    totalSeconds = calculateCountdown(targetDateTime, now).days * 86400 + calculateCountdown(targetDateTime, now).hours * 3600 + calculateCountdown(targetDateTime, now).minutes * 60 + calculateCountdown(targetDateTime, now).seconds;
  } else if (mode === "minutes") {
    const value = Number(minutes);
    if (!Number.isFinite(value) || value < 0) throw new Error("minutes must be a non-negative number");
    totalSeconds = Math.floor(value * 60);
  } else if (mode === "seconds") {
    const value = Number(seconds);
    if (!Number.isFinite(value) || value < 0) throw new Error("seconds must be a non-negative number");
    totalSeconds = Math.floor(value);
  } else {
    throw new Error("Unsupported countdown mode");
  }
  totalSeconds = Math.max(0, totalSeconds);
  return {
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    ended: totalSeconds === 0,
  };
}
export function getCountdownDisplayUnits(mode) {
  if (mode === "minutes") return ["minutes", "seconds"];
  if (mode === "seconds") return ["seconds"];
  if (mode === "datetime") return ["hours", "minutes", "seconds"];
  throw new Error("Unsupported countdown mode");
}
export function calculateAge(birthIso, referenceIso = new Date().toISOString().slice(0, 10)) {
  const birth = dateFromIso(birthIso);
  const reference = dateFromIso(referenceIso);
  if (birth > reference) throw new Error("Birth date cannot be in the future");
  let years = reference.getUTCFullYear() - birth.getUTCFullYear();
  let months = reference.getUTCMonth() - birth.getUTCMonth();
  let days = reference.getUTCDate() - birth.getUTCDate();
  if (days < 0) {
    months -= 1;
    const previousMonth = new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), 0));
    days += previousMonth.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export function countWords(text) {
  const source = String(text ?? "");
  const words = source.trim() ? source.trim().split(/\s+/u).length : 0;
  const characters = source.length;
  const charactersNoSpaces = source.replace(/\s/gu, "").length;
  return { words, characters, charactersNoSpaces, readingMinutes: Math.max(1, Math.ceil(words / 220)) };
}

export function sortJsonValue(value) {
  if (Array.isArray(value)) return value.map((item) => sortJsonValue(item));
  if (value && typeof value === "object") {
    return Object.keys(value).sort((a, b) => a.localeCompare(b)).reduce((sorted, key) => {
      sorted[key] = sortJsonValue(value[key]);
      return sorted;
    }, {});
  }
  return value;
}

export function repairInvalidJsonEscapes(text) {
  return String(text ?? "").replace(/\\(?!["\\/bfnrtu])/g, "");
}

export function parseJsonText(text) {
  try {
    return { ok: true, value: JSON.parse(text), repaired: false, error: "" };
  } catch (firstError) {
    const repaired = repairInvalidJsonEscapes(text);
    if (repaired === text) return { ok: false, value: null, repaired: false, error: firstError.message };
    try {
      return { ok: true, value: JSON.parse(repaired), repaired: true, error: "" };
    } catch {
      return { ok: false, value: null, repaired: false, error: firstError.message };
    }
  }
}

export function formatJson(text, options = {}) {
  const parsed = parseJsonText(text);
  if (!parsed.ok) return { ok: false, formatted: "", error: parsed.error };
  const value = options.sortKeys ? sortJsonValue(parsed.value) : parsed.value;
  return { ok: true, formatted: JSON.stringify(value, null, 2), error: "", repaired: parsed.repaired };
}


export function unescapeJsonText(text) {
  const source = String(text ?? "");
  try {
    const parsed = JSON.parse(source);
    if (typeof parsed === "string") return { ok: true, text: parsed, error: "" };
  } catch {}

  const unescaped = source
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)))
    .replace(/\\(["\\/bfnrt])/g, (_, char) => ({ '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" })[char]);

  return unescaped === source
    ? { ok: false, text: source, error: "No JSON escape sequences found" }
    : { ok: true, text: unescaped, error: "" };
}
const lengthToMeters = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  inch: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mile: 1609.344,
};

export function calculateLengthConversion({ value, from, to }) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) throw new Error("value must be a number");
  if (!lengthToMeters[from] || !lengthToMeters[to]) throw new Error("Unsupported length unit");
  const converted = amount * lengthToMeters[from] / lengthToMeters[to];
  return { value: round(converted, 6), label: `${amount} ${from} = ${round(converted, 6)} ${to}` };
}





export function formatPomodoroTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function getNextPomodoroMode(currentMode, completedFocusSessions = 0) {
  if (currentMode !== "focus") return "focus";
  return completedFocusSessions > 0 && completedFocusSessions % 4 === 0 ? "long" : "short";
}

export function getPomodoroDurationSeconds(mode, settings = {}) {
  const fallback = { focus: 25, short: 5, long: 15 };
  const minutes = Number(settings[mode] ?? fallback[mode]);
  if (!Number.isFinite(minutes) || minutes <= 0) throw new Error("Pomodoro duration must be a positive number");
  return Math.round(minutes * 60);
}


export function encodeBase64(text) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

export function decodeBase64(text) {
  try {
    const binary = atob(String(text ?? "").trim());
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return { ok: true, text: new TextDecoder().decode(bytes), error: "" };
  } catch (error) {
    return { ok: false, text: "", error: error.message };
  }
}

export function htmlEncode(text) {
  return String(text ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

export function htmlDecode(text) {
  return String(text ?? "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function wordsFromText(text) {
  return String(text ?? "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

export function convertTextCase(text, mode) {
  const source = String(text ?? "");
  const words = wordsFromText(source);
  const capitalize = (word) => word ? word[0].toUpperCase() + word.slice(1) : "";
  if (mode === "upper") return source.toUpperCase();
  if (mode === "lower") return source.toLowerCase();
  if (mode === "snake") return words.join("_");
  if (mode === "kebab") return words.join("-");
  if (mode === "pascal") return words.map(capitalize).join("");
  if (mode === "camel") return words.map((word, index) => index === 0 ? word : capitalize(word)).join("");
  if (mode === "title") return words.map(capitalize).join(" ");
  throw new Error("Unsupported text case mode");
}

export function textToUnicode(text) {
  return Array.from(String(text ?? "")).map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`).join("");
}

export function unicodeToText(text) {
  return String(text ?? "").replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)));
}

export function urlEncode(text) {
  return encodeURIComponent(String(text ?? ""));
}

export function urlDecode(text) {
  try {
    return { ok: true, text: decodeURIComponent(String(text ?? "")), error: "" };
  } catch (error) {
    return { ok: false, text: "", error: error.message };
  }
}

export function generatePassword(options = {}) {
  const length = Math.max(4, Math.min(128, Math.floor(Number(options.length) || 16)));
  const sets = [];
  if (options.lower !== false) sets.push("abcdefghijklmnopqrstuvwxyz");
  if (options.upper !== false) sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if (options.numbers !== false) sets.push("0123456789");
  if (options.symbols !== false) sets.push("!@#$%^&*()-_=+[]{};:,.?/");
  const alphabet = sets.join("") || "abcdefghijklmnopqrstuvwxyz0123456789";
  const random = options.random || Math.random;
  let password = "";
  for (let i = 0; i < length; i += 1) {
    password += alphabet[Math.min(alphabet.length - 1, Math.floor(random() * alphabet.length))];
  }
  return password;
}

const UUID_NAMESPACES = {
  dns: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  url: "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
  oid: "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  x500: "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
};

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function uuidBytesToString(values) {
  const hex = Array.from(values.slice(0, 16), (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

function setUuidVersionAndVariant(values, version) {
  values[6] = (values[6] & 0x0f) | (version << 4);
  values[8] = (values[8] & 0x3f) | 0x80;
  return values;
}

function parseUuidBytes(value) {
  const source = UUID_NAMESPACES[String(value || "dns").toLowerCase()] || String(value || "");
  const hex = source.replace(/-/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hex)) throw new Error("Invalid UUID namespace");
  return Uint8Array.from(hex.match(/../g), (part) => Number.parseInt(part, 16));
}

function writeBigEndian(bytes, offset, value, length) {
  let remaining = BigInt(value);
  for (let index = length - 1; index >= 0; index -= 1) {
    bytes[offset + index] = Number(remaining & 0xffn);
    remaining >>= 8n;
  }
}

function gregorianTimestamp(date = new Date()) {
  return BigInt(date.getTime() + 12219292800000) * 10000n;
}

function uuidTimeParts(options = {}) {
  const timestamp = BigInt(options.timestamp100ns ?? gregorianTimestamp(options.date));
  const seed = options.bytes ? Uint8Array.from(options.bytes) : randomBytes(8);
  const clockSeq = ((seed[0] << 8) | seed[1]) & 0x3fff;
  const node = seed.slice(2, 8);
  node[0] |= 0x01;
  return { timestamp, clockSeq, node };
}

function generateUuidV1(options = {}) {
  const { timestamp, clockSeq, node } = uuidTimeParts(options);
  const values = new Uint8Array(16);
  writeBigEndian(values, 0, timestamp & 0xffffffffn, 4);
  writeBigEndian(values, 4, (timestamp >> 32n) & 0xffffn, 2);
  writeBigEndian(values, 6, (timestamp >> 48n) & 0x0fffn, 2);
  values[6] = (values[6] & 0x0f) | 0x10;
  values[8] = ((clockSeq >> 8) & 0x3f) | 0x80;
  values[9] = clockSeq & 0xff;
  values.set(node, 10);
  return uuidBytesToString(values);
}

function generateUuidV6(options = {}) {
  const { timestamp, clockSeq, node } = uuidTimeParts(options);
  const values = new Uint8Array(16);
  writeBigEndian(values, 0, timestamp >> 28n, 4);
  writeBigEndian(values, 4, (timestamp >> 12n) & 0xffffn, 2);
  writeBigEndian(values, 6, timestamp & 0x0fffn, 2);
  values[6] = (values[6] & 0x0f) | 0x60;
  values[8] = ((clockSeq >> 8) & 0x3f) | 0x80;
  values[9] = clockSeq & 0xff;
  values.set(node, 10);
  return uuidBytesToString(values);
}

function generateUuidV7(options = {}) {
  const values = options.bytes ? Uint8Array.from(options.bytes) : randomBytes(16);
  if (values.length < 16) throw new Error("UUID requires 16 bytes");
  writeBigEndian(values, 0, BigInt(options.unixMs ?? Date.now()), 6);
  return uuidBytesToString(setUuidVersionAndVariant(values, 7));
}

async function generateNameUuid(options, version) {
  const namespace = parseUuidBytes(options.namespace || "dns");
  const name = utf8Bytes(options.name || "");
  const source = new Uint8Array(namespace.length + name.length);
  source.set(namespace);
  source.set(name, namespace.length);
  const digest = version === 3
    ? md5Digest(source)
    : new Uint8Array(await crypto.subtle.digest("SHA-1", source));
  const values = digest.slice(0, 16);
  return uuidBytesToString(setUuidVersionAndVariant(values, version));
}

export async function generateUuid(input = {}) {
  const options = Array.isArray(input) || ArrayBuffer.isView(input) ? { version: "v4", bytes: input } : input;
  const version = String(options.version || "v4").toLowerCase();
  if (version === "v1") return generateUuidV1(options);
  if (version === "v3") return generateNameUuid(options, 3);
  if (version === "v4") {
    const values = options.bytes ? Uint8Array.from(options.bytes) : randomBytes(16);
    if (values.length < 16) throw new Error("UUID requires 16 random bytes");
    return uuidBytesToString(setUuidVersionAndVariant(values, 4));
  }
  if (version === "v5") return generateNameUuid(options, 5);
  if (version === "v6") return generateUuidV6(options);
  if (version === "v7") return generateUuidV7(options);
  if (version === "v8") {
    const values = options.bytes ? Uint8Array.from(options.bytes) : randomBytes(16);
    if (values.length < 16) throw new Error("UUID requires 16 bytes");
    return uuidBytesToString(setUuidVersionAndVariant(values, 8));
  }
  throw new Error("Unsupported UUID version");
}

export function formatUuid(uuid, format = "normal") {
  const value = String(uuid ?? "");
  if (format === "normal") return value.toLowerCase();
  if (format === "upper") return value.toUpperCase();
  if (format === "compact") return value.replace(/-/g, "").toLowerCase();
  if (format === "compactUpper") return value.replace(/-/g, "").toUpperCase();
  throw new Error("Unsupported UUID format");
}

const utf8Bytes = (text) => new TextEncoder().encode(String(text ?? ""));
const hexBytes = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const rotl32 = (value, shift) => (value << shift) | (value >>> (32 - shift));
const rotr32 = (value, shift) => (value >>> shift) | (value << (32 - shift));

function md5Digest(sourceBytes) {
  const source = Uint8Array.from(sourceBytes);
  const bitLength = BigInt(source.length) * 8n;
  const totalLength = Math.ceil((source.length + 9) / 64) * 64;
  const bytes = new Uint8Array(totalLength);
  bytes.set(source);
  bytes[source.length] = 0x80;
  for (let i = 0; i < 8; i += 1) bytes[totalLength - 8 + i] = Number((bitLength >> BigInt(8 * i)) & 0xffn);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  const shifts = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const constants = Array.from({ length: 64 }, (_, index) => Math.floor(Math.abs(Math.sin(index + 1)) * 2 ** 32) >>> 0);

  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = Array.from({ length: 16 }, (_, index) => {
      const i = offset + index * 4;
      return (bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) | (bytes[i + 3] << 24)) >>> 0;
    });
    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;
    for (let i = 0; i < 64; i += 1) {
      let f;
      let g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const next = d;
      d = c;
      c = b;
      b = (b + rotl32((a + f + constants[i] + words[g]) >>> 0, shifts[i])) >>> 0;
      a = next;
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }

  const out = new Uint8Array(16);
  [a0, b0, c0, d0].forEach((word, index) => {
    out[index * 4] = word & 0xff;
    out[index * 4 + 1] = (word >>> 8) & 0xff;
    out[index * 4 + 2] = (word >>> 16) & 0xff;
    out[index * 4 + 3] = (word >>> 24) & 0xff;
  });
  return out;
}

export function md5Hash(text) {
  return hexBytes(md5Digest(utf8Bytes(text)));
}

function sha2Hash(text, variant) {
  const source = utf8Bytes(text);
  const bitLength = BigInt(source.length) * 8n;
  const totalLength = Math.ceil((source.length + 9) / 64) * 64;
  const bytes = new Uint8Array(totalLength);
  bytes.set(source);
  bytes[source.length] = 0x80;
  for (let i = 0; i < 8; i += 1) bytes[totalLength - 1 - i] = Number((bitLength >> BigInt(8 * i)) & 0xffn);
  const constants = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  let hash = variant === "SHA-224"
    ? [0xc1059ed8, 0x367cd507, 0x3070dd17, 0xf70e5939, 0xffc00b31, 0x68581511, 0x64f98fa7, 0xbefa4fa4]
    : [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = new Array(64).fill(0);
    for (let i = 0; i < 16; i += 1) {
      const j = offset + i * 4;
      words[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = (rotr32(words[i - 15], 7) ^ rotr32(words[i - 15], 18) ^ (words[i - 15] >>> 3)) >>> 0;
      const s1 = (rotr32(words[i - 2], 17) ^ rotr32(words[i - 2], 19) ^ (words[i - 2] >>> 10)) >>> 0;
      words[i] = (words[i - 16] + s0 + words[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i += 1) {
      const S1 = (rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + S1 + ch + constants[i] + words[i]) >>> 0;
      const S0 = (rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0; d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    hash = hash.map((value, index) => (value + [a, b, c, d, e, f, g, h][index]) >>> 0);
  }
  return hash.slice(0, variant === "SHA-224" ? 7 : 8).map((word) => word.toString(16).padStart(8, "0")).join("");
}

export function sha224Hash(text) {
  return sha2Hash(text, "SHA-224");
}

const MASK_64 = (1n << 64n) - 1n;
const rotl64 = (value, shift) => shift === 0 ? value & MASK_64 : ((value << BigInt(shift)) | (value >> BigInt(64 - shift))) & MASK_64;

export function sha3_256Hash(text) {
  const rate = 136;
  const source = utf8Bytes(text);
  const paddedLength = Math.ceil((source.length + 1) / rate) * rate;
  const bytes = new Uint8Array(paddedLength || rate);
  bytes.set(source);
  bytes[source.length] = 0x06;
  bytes[bytes.length - 1] |= 0x80;
  const state = new Array(25).fill(0n);
  const rotations = [0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14];
  const roundConstants = [0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n, 0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n, 0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an, 0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an, 0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n];
  const permute = () => {
    for (const rc of roundConstants) {
      const c = new Array(5);
      const d = new Array(5);
      for (let x = 0; x < 5; x += 1) c[x] = state[x] ^ state[x + 5] ^ state[x + 10] ^ state[x + 15] ^ state[x + 20];
      for (let x = 0; x < 5; x += 1) d[x] = c[(x + 4) % 5] ^ rotl64(c[(x + 1) % 5], 1);
      for (let x = 0; x < 5; x += 1) for (let y = 0; y < 5; y += 1) state[x + 5 * y] = (state[x + 5 * y] ^ d[x]) & MASK_64;
      const b = new Array(25);
      for (let x = 0; x < 5; x += 1) for (let y = 0; y < 5; y += 1) b[y + 5 * ((2 * x + 3 * y) % 5)] = rotl64(state[x + 5 * y], rotations[x + 5 * y]);
      for (let x = 0; x < 5; x += 1) for (let y = 0; y < 5; y += 1) state[x + 5 * y] = (b[x + 5 * y] ^ ((~b[((x + 1) % 5) + 5 * y]) & b[((x + 2) % 5) + 5 * y])) & MASK_64;
      state[0] = (state[0] ^ rc) & MASK_64;
    }
  };
  for (let offset = 0; offset < bytes.length; offset += rate) {
    for (let i = 0; i < rate / 8; i += 1) {
      let lane = 0n;
      for (let j = 0; j < 8; j += 1) lane |= BigInt(bytes[offset + i * 8 + j]) << BigInt(8 * j);
      state[i] ^= lane;
    }
    permute();
  }
  const out = new Uint8Array(32);
  for (let i = 0; i < out.length; i += 1) out[i] = Number((state[Math.floor(i / 8)] >> BigInt(8 * (i % 8))) & 0xffn);
  return hexBytes(out);
}

export async function hashText(text, algorithm = "SHA-256") {
  if (algorithm === "MD5") return md5Hash(text);
  if (algorithm === "SHA-224") return sha224Hash(text);
  if (algorithm === "SHA3-256") return sha3_256Hash(text);
  const allowed = new Set(["SHA-1", "SHA-256", "SHA-384", "SHA-512"]);
  if (!allowed.has(algorithm)) throw new Error("Unsupported hash algorithm");
  const digest = await crypto.subtle.digest(algorithm, utf8Bytes(text));
  return hexBytes(new Uint8Array(digest));
}



