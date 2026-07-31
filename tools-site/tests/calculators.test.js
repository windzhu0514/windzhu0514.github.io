import test from "node:test";
import assert from "node:assert/strict";
import { countdownEffects, countdownThemes } from "../src/countdown-options.js";

import {
  calculateAge,
  calculateBmi,
  calculateCompoundInterest,
  calculateCountdownByMode,
  getCountdownDisplayUnits,
  calculateDateDifference,
  calculateLengthConversion,
  calculateMortgagePayment,
  countWords,
  formatPomodoroTime,
  formatJson,
  getNextPomodoroMode,
  getPomodoroDurationSeconds,
  sortJsonValue,
  unescapeJsonText,
  encodeBase64,
  decodeBase64,
  htmlEncode,
  htmlDecode,
  convertTextCase,
  textToUnicode,
  unicodeToText,
  urlEncode,
  urlDecode,
  generatePassword,
  generateUuid,
  formatUuid,
  hashText,
} from "../src/calculators.js";

test("calculateBmi returns rounded bmi and category", () => {
  assert.deepEqual(calculateBmi({ heightCm: 180, weightKg: 75 }), { bmi: 23.15, category: "normal" });
});

test("calculateMortgagePayment returns monthly payment and total interest", () => {
  assert.deepEqual(calculateMortgagePayment({ principal: 300000, annualRate: 6, years: 30 }), {
    monthlyPayment: 1798.65,
    totalPayment: 647515,
    totalInterest: 347515,
  });
});

test("calculateCompoundInterest compounds monthly contributions", () => {
  assert.deepEqual(calculateCompoundInterest({ principal: 1000, monthlyContribution: 100, annualRate: 6, years: 10 }), {
    finalBalance: 18207.33,
    totalContributions: 13000,
    interestEarned: 5207.33,
  });
});

test("calculateDateDifference counts days between dates", () => {
  assert.deepEqual(calculateDateDifference("2026-01-01", "2026-01-31"), { days: 30, weeks: 4, remainingDays: 2 });
});

test("calculateAge returns age at reference date", () => {
  assert.deepEqual(calculateAge("1990-06-15", "2026-06-27"), { years: 36, months: 0, days: 12 });
});

test("countWords returns words, characters, and estimated reading time", () => {
  assert.deepEqual(countWords("Hello world from Tools"), { words: 4, characters: 22, charactersNoSpaces: 19, readingMinutes: 1 });
});

test("formatJson formats valid json and reports invalid json", () => {
  assert.equal(formatJson('{"b":2,"a":1}').formatted, '{\n  "b": 2,\n  "a": 1\n}');
  assert.equal(formatJson("{bad json").ok, false);
});



test("formatJson repairs non-standard escaped ampersands in strings", () => {
  const result = formatJson('{"scene_icon":"https://example.com/a?x=1\\&y=2"}');
  assert.equal(result.ok, true);
  assert.equal(result.formatted, '{\n  "scene_icon": "https://example.com/a?x=1&y=2"\n}');
});
test("sortJsonValue recursively sorts object keys", () => {
  assert.deepEqual(sortJsonValue({ user: { name: "Li", id: 1 }, meta: { version: 2, source: "api" } }), {
    meta: { source: "api", version: 2 },
    user: { id: 1, name: "Li" },
  });
});

test("sortJsonValue keeps array order while sorting objects inside arrays", () => {
  assert.deepEqual(sortJsonValue([{ z: 1, a: 2 }, { b: 3, a: 4 }]), [{ a: 2, z: 1 }, { a: 4, b: 3 }]);
});

test("formatJson can return recursively sorted json", () => {
  assert.equal(formatJson('{"b":2,"a":{"d":4,"c":3}}', { sortKeys: true }).formatted, '{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "b": 2\n}');
});

test("unescapeJsonText unwraps json string literals", () => {
  assert.deepEqual(unescapeJsonText('"{\\"a\\":1}"'), { ok: true, text: '{"a":1}', error: "" });
});

test("unescapeJsonText removes common json escape characters", () => {
  assert.deepEqual(unescapeJsonText('{\\"a\\":\\"张三\\"}'), { ok: true, text: '{"a":"张三"}', error: "" });
});

test("text encoding helpers transform common inputs", () => {
  assert.equal(encodeBase64("中文"), "5Lit5paH");
  assert.deepEqual(decodeBase64("5Lit5paH"), { ok: true, text: "中文", error: "" });
  assert.equal(htmlEncode('<a title="x">&</a>'), '&lt;a title=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(htmlDecode('&lt;a&gt;&amp;&lt;/a&gt;'), '<a>&</a>');
  assert.equal(urlEncode("a b/中文"), "a%20b%2F%E4%B8%AD%E6%96%87");
  assert.deepEqual(urlDecode("a%20b%2F%E4%B8%AD%E6%96%87"), { ok: true, text: "a b/中文", error: "" });
});

test("text case and unicode helpers transform text", () => {
  assert.equal(convertTextCase("hello world_test", "camel"), "helloWorldTest");
  assert.equal(convertTextCase("helloWorldTest", "snake"), "hello_world_test");
  assert.equal(convertTextCase("hello world", "pascal"), "HelloWorld");
  assert.equal(textToUnicode("中A"), "\\u4e2d\\u0041");
  assert.equal(unicodeToText("\\u4e2d\\u0041"), "中A");
});

test("password and uuid generators support deterministic inputs", async () => {
  assert.equal(generatePassword({ length: 4, lower: true, upper: false, numbers: false, symbols: false, random: () => 0 }), "aaaa");
  assert.equal(await generateUuid([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), "00010203-0405-4607-8809-0a0b0c0d0e0f");
  assert.equal(await generateUuid({ version: "v3", namespace: "dns", name: "www.example.com" }), "5df41881-3aed-3515-88a7-2f4a814cf09e");
  assert.equal(await generateUuid({ version: "v5", namespace: "dns", name: "www.example.com" }), "2ed6657d-e927-568b-95e1-2665a8aea6a2");
  assert.equal(await generateUuid({ version: "v1", timestamp100ns: 0n, bytes: [0, 1, 2, 3, 4, 5, 6, 7] }), "00000000-0000-1000-8001-030304050607");
  assert.equal(await generateUuid({ version: "v6", timestamp100ns: 0x123456789abcdefn, bytes: [0, 1, 2, 3, 4, 5, 6, 7] }), "12345678-9abc-6def-8001-030304050607");
  assert.equal(await generateUuid({ version: "v7", unixMs: 0x0123456789abn, bytes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] }), "01234567-89ab-7607-8809-0a0b0c0d0e0f");
  assert.equal(await generateUuid({ version: "v8", bytes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] }), "00010203-0405-8607-8809-0a0b0c0d0e0f");
  assert.equal(formatUuid("00010203-0405-4607-8809-0a0b0c0d0e0f", "normal"), "00010203-0405-4607-8809-0a0b0c0d0e0f");
  assert.equal(formatUuid("00010203-0405-4607-8809-0a0b0c0d0e0f", "upper"), "00010203-0405-4607-8809-0A0B0C0D0E0F");
  assert.equal(formatUuid("00010203-0405-4607-8809-0a0b0c0d0e0f", "compact"), "000102030405460788090a0b0c0d0e0f");
  assert.equal(formatUuid("00010203-0405-4607-8809-0a0b0c0d0e0f", "compactUpper"), "000102030405460788090A0B0C0D0E0F");
});

test("hashText generates common text digests", async () => {
  assert.equal(await hashText("abc", "MD5"), "900150983cd24fb0d6963f7d28e17f72");
  assert.equal(await hashText("abc", "SHA-224"), "23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7");
  assert.equal(await hashText("abc", "SHA-256"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(await hashText("abc", "SHA3-256"), "3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532");
  await assert.rejects(() => hashText("abc", "RIPEMD160"), /Unsupported/);
});
test("calculateLengthConversion converts between common units", () => {
  assert.deepEqual(calculateLengthConversion({ value: 1, from: "mile", to: "km" }), { value: 1.609344, label: "1 mile = 1.609344 km" });
});

test("calculateCountdownByMode supports datetime mode", () => {
  assert.deepEqual(calculateCountdownByMode({ mode: "datetime", targetDateTime: "2026-06-27T12:00", now: new Date("2026-06-27T11:58:30") }), {
    totalSeconds: 90,
    days: 0,
    hours: 0,
    minutes: 1,
    seconds: 30,
    ended: false,
  });
});

test("calculateCountdownByMode supports minutes mode", () => {
  assert.deepEqual(calculateCountdownByMode({ mode: "minutes", minutes: 3, now: new Date("2026-06-27T11:58:30") }), {
    totalSeconds: 180,
    days: 0,
    hours: 0,
    minutes: 3,
    seconds: 0,
    ended: false,
  });
});

test("calculateCountdownByMode marks ended countdown", () => {
  assert.deepEqual(calculateCountdownByMode({ mode: "seconds", seconds: 0 }), {
    totalSeconds: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ended: true,
  });
});

test("getCountdownDisplayUnits matches the selected countdown mode", () => {
  assert.deepEqual(getCountdownDisplayUnits("datetime"), ["hours", "minutes", "seconds"]);
  assert.deepEqual(getCountdownDisplayUnits("minutes"), ["minutes", "seconds"]);
  assert.deepEqual(getCountdownDisplayUnits("seconds"), ["seconds"]);
});
test("formatPomodoroTime displays minutes and seconds", () => {
  assert.equal(formatPomodoroTime(1500), "25:00");
  assert.equal(formatPomodoroTime(65), "01:05");
  assert.equal(formatPomodoroTime(-1), "00:00");
});

test("getNextPomodoroMode sends every fourth focus session to long break", () => {
  assert.equal(getNextPomodoroMode("short", 1), "focus");
  assert.equal(getNextPomodoroMode("long", 4), "focus");
  assert.equal(getNextPomodoroMode("focus", 1), "short");
  assert.equal(getNextPomodoroMode("focus", 4), "long");
});

test("getPomodoroDurationSeconds validates custom durations", () => {
  assert.equal(getPomodoroDurationSeconds("focus", { focus: 25 }), 1500);
  assert.equal(getPomodoroDurationSeconds("short", { short: 5 }), 300);
  assert.equal(getPomodoroDurationSeconds("long", { long: 15 }), 900);
  assert.throws(() => getPomodoroDurationSeconds("focus", { focus: 0 }), /positive/);
});




test("countdown visual options include expanded themes and finish effects", () => {
  assert.deepEqual(countdownThemes.map((item) => item.id), ["midnight", "celebration", "focus", "sunrise", "neon", "gala", "sakura", "aurora", "ocean", "candy", "matrix", "frost"]);
  assert.deepEqual(countdownEffects.map((item) => item.id), ["pulse", "confetti", "spotlight", "bounce", "ripple", "fireworks", "glitch", "dissolve", "heartbeat", "shake"]);
  assert.equal(countdownThemes.every((item) => item.label.zh && item.label.en), true);
  assert.equal(countdownEffects.every((item) => item.label.zh && item.label.en), true);
});











