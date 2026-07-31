import {
  calculateAge,
  calculateBmi,
  calculateCompoundInterest,
  calculateCountdown,
  calculateCountdownByMode,
  getCountdownDisplayUnits,
  calculateDateDifference,
  calculateLengthConversion,
  calculateMortgagePayment,
  countWords,
  formatPomodoroTime,
  formatJson,
  parseJsonText,
  getNextPomodoroMode,
  getPomodoroDurationSeconds,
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
} from "./calculators.js";
import { categories, siteCopy, tools } from "./tools-data.js";
import { countdownEffects, countdownThemes } from "./countdown-options.js";

const $ = (selector, root = document) => root.querySelector(selector);
const root = $("#app");
const storedLang = localStorage.getItem("lang");
let lang = storedLang || (navigator.language.startsWith("zh") ? "zh" : "en");

const t = (copy) => copy?.[lang] ?? copy?.en ?? "";
const currentTool = () => tools.find((tool) => normalizePath(location.pathname) === normalizePath(tool.path));
const normalizePath = (path) => path.replace(/index\.html$/, "").replace(/\/+$/, "/");
const money = (value) => new Intl.NumberFormat(lang === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 2 }).format(value);

function icon(name) {
  const paths = {
    activity: "M4 12h4l2-7 4 14 2-7h4",
    home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
    trending: "M3 17l6-6 4 4 8-8M15 7h6v6",
    calendar: "M7 3v4M17 3v4M4 9h16M5 5h14v16H5z",
    timer: "M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
    cake: "M4 21h16v-8H4zM7 13V9m5 4V9m5 4V9M6 9h12",
    text: "M4 6h16M8 6v12M16 6v12M6 18h4M14 18h4",
    code: "M8 9 4 12l4 3M16 9l4 3-4 3M13 5l-2 14",
    ruler: "M4 19 19 4l3 3L7 22zM9 18l-3-3M12 15l-2-2M15 12l-3-3",
    image: "M4 5h16v14H4zM8 14l2-2 3 3 2-2 3 4M8 9h.01",
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.activity}" /></svg>`;
}

function shell(content) {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  const tool = currentTool();
  document.title = tool ? `${t(tool.names)} - ${t(siteCopy.brand)}` : `${t(siteCopy.brand)} - ${t(siteCopy.tagline)}`;
  $("meta[name='description']")?.setAttribute("content", tool ? t(tool.descriptions) : t(siteCopy.tagline));
  root.innerHTML = `
    <header class="topbar">
      <a class="brand" href="/" aria-label="${t(siteCopy.brand)}"><img class="brand-icon" src="/images/brand/yidu-favicon-dark.png" alt="" aria-hidden="true"><span class="brand-wordmark">${lang === "zh" ? "日常工具" : "Everyday Tools"}</span></a>
      <nav class="nav">
        <a href="/">${lang === "zh" ? "首页" : "Home"}</a>
        <a href="/#tools">${lang === "zh" ? "工具" : "Tools"}</a>
        <a href="/time/countdown-timer/">${lang === "zh" ? "倒计时" : "Countdown"}</a>
        <a href="/time/pomodoro-timer/">${lang === "zh" ? "番茄钟" : "Pomodoro"}</a>
      </nav>
      <button class="lang-toggle" type="button" id="langToggle">${lang === "zh" ? "English" : "中文"}</button>
    </header>
    ${content}
    <footer class="footer">
      <p>${t(siteCopy.footer)}</p>
      <p>${new Date().getFullYear()} · ${t(siteCopy.brand)}</p>
    </footer>
  `;
  $("#langToggle").addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem("lang", lang);
    render();
  });
}

function toolCard(tool) {
  const isExternal = tool.external || tool.path.startsWith("http");
  const extraAttrs = isExternal ? ` target="_blank" rel="noopener noreferrer"` : "";
  const externalBadge = isExternal ? `<span class="external-badge" title="${lang === "zh" ? "外部链接" : "External link"}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" /></svg></span>` : "";
  return `<a class="tool-card" href="${tool.path}"${extraAttrs} data-tool-card data-name="${`${tool.names.en} ${tool.names.zh} ${tool.keywords.join(" ")}`.toLowerCase()}">
    <span class="tool-icon">${icon(tool.icon)}</span>
    <strong>${t(tool.names)}${externalBadge}</strong>
    <span>${t(tool.descriptions)}</span>
  </a>`;
}

function poemSequence() {
  return `<div class="home-poem-sequence">
    <div class="home-poem-column home-poem-title">定风波·莫听穿林打叶声</div>
    <div class="home-poem-column home-poem-author">苏轼　宋</div>
    <div class="home-poem-preface">
      <span>三月七日　沙湖道中遇雨</span>
      <span>雨具先去　同行皆狼狈</span>
      <span>余独不觉　已而遂晴　故作此词</span>
    </div>
    <div class="home-poem-stanza">
      <span>莫听穿林打叶声</span><span>何妨吟啸且徐行</span><span>竹杖芒鞋轻胜马</span><span class="home-poem-short">谁怕</span><span>一蓑烟雨任平生</span>
    </div>
    <div class="home-poem-stanza">
      <span>料峭春风吹酒醒</span><span class="home-poem-short">微冷</span><span>山头斜照却相迎</span><span>回首向来萧瑟处</span><span class="home-poem-short">归去</span><span>也无风雨也无晴</span>
    </div>
  </div>`;
}

function poemBackground() {
  return `<div class="home-poem-background" aria-hidden="true">
    <div class="home-poem-lane">
      <div class="home-poem-track">${poemSequence()}${poemSequence()}</div>
    </div>
  </div>`;
}

function renderHome() {
  shell(`
    <main class="home-main">
      ${poemBackground()}
      <section class="hero">
        <div class="hero-copy">
          <h1>${lang === "zh" ? "一个打开即用的双语日常工具箱" : "A bilingual tool desk for everyday calculations"}</h1>
          <p>${t(siteCopy.tagline)}</p>
          <div class="search-wrap"><input id="toolSearch" type="search" placeholder="${t(siteCopy.search)}" autocomplete="off"></div>
          <div class="hero-actions"><a class="primary" href="#tools">${lang === "zh" ? "浏览工具" : "Browse tools"}</a><span>${t(siteCopy.heroHint)}</span></div>
        </div>
        <div class="hero-panel" aria-label="tool preview">
          <div class="mini-toolbar"><span></span><span></span><span></span></div>
          <div class="preview-row"><b>BMI</b><strong>23.15</strong></div>
          <div class="preview-row"><b>JSON</b><strong>{ }</strong></div>
          <div class="preview-row"><b>${lang === "zh" ? "倒计时" : "Timer"}</b><strong>12:48</strong></div>
        </div>
      </section>
      <div class="ad-slot">${t(siteCopy.ad)}</div>
      <section class="section" id="tools">
        <div class="section-heading"><h2>${lang === "zh" ? "工具分类" : "Tool categories"}</h2></div>
        ${categories.map((category) => `<div class="category-block"><h3>${t(category.names)}</h3><div class="tool-grid">${tools.filter((tool) => tool.category === category.id).map(toolCard).join("")}</div></div>`).join("")}
        <p class="empty" id="emptySearch" hidden>${t(siteCopy.noResult)}</p>
      </section>
    </main>
  `);
  const input = $("#toolSearch");
  input.addEventListener("input", () => {
    const query = input.value.toLowerCase().trim();
    let shown = 0;
    document.querySelectorAll("[data-tool-card]").forEach((card) => {
      const match = card.dataset.name.includes(query);
      card.hidden = !match;
      if (match) shown += 1;
    });
    $("#emptySearch").hidden = shown > 0;
  });
}

function field(label, id, type = "number", value = "", attrs = "") {
  return `<label><span>${label}</span><input id="${id}" type="${type}" value="${value}" ${attrs}></label>`;
}

function toolLayout(tool, formHtml, extra = "", submitLabel = t(siteCopy.calculate)) {
  return `
    <main class="tool-page">
      <section class="tool-head"><span class="tool-icon large">${icon(tool.icon)}</span><div class="tool-title"><h1>${t(tool.names)}</h1><p>${t(tool.descriptions)}</p></div></section>
      <div class="ad-slot">${t(siteCopy.ad)}</div>
      <section class="tool-shell">
        <form class="tool-form" id="toolForm">${formHtml}<button class="primary" type="submit">${submitLabel}</button></form>
        <output class="result-box" id="result"><span>${t(siteCopy.result)}</span><strong>-</strong></output>
        ${extra}
      </section>
      <section class="section"><div class="info-section"><h2>${t(siteCopy.faq)}</h2><p>${t(siteCopy.faqIntro)}</p><p>${t(siteCopy.faqTip)}</p></div></section>
      <section class="section"><h2>${t(siteCopy.related)}</h2><div class="tool-grid">${tools.filter((item) => item.id !== tool.id).slice(0, 3).map(toolCard).join("")}</div></section>
    </main>`;
}

function setResult(html) {
  $("#result").innerHTML = `<span>${t(siteCopy.result)}</span>${html}`;
}

function renderExternalTool(tool, url) {
  shell(`
    <main class="tool-page">
      <section class="tool-head"><span class="tool-icon large">${icon(tool.icon)}</span><div class="tool-title"><h1>${t(tool.names)}</h1><p>${t(tool.descriptions)}</p></div></section>
      <div class="ad-slot">${t(siteCopy.ad)}</div>
      <section class="tool-shell">
        <div class="result-box">
          <span>${lang === "zh" ? "外部工具" : "External tool"}</span>
          <strong>${new URL(url).hostname}</strong>
          <p>${lang === "zh" ? "点击按钮在新窗口打开。" : "Open it in a new window."}</p>
          <a class="primary" href="${url}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? "打开工具" : "Open tool"}</a>
        </div>
      </section>
      <section class="section"><h2>${t(siteCopy.related)}</h2><div class="tool-grid">${tools.filter((item) => item.id !== tool.id).slice(0, 3).map(toolCard).join("")}</div></section>
    </main>`);
}

function renderCountdownPresenter(tool) {
  const copy = {
    title: lang === "zh" ? "展示标题" : "Display title",
    subtitle: lang === "zh" ? "副标题" : "Subtitle",
    mode: lang === "zh" ? "倒计时方式" : "Countdown mode",
    theme: lang === "zh" ? "界面主题" : "Theme",
    effect: lang === "zh" ? "结束效果" : "Finish effect",
    message: lang === "zh" ? "结束文字" : "Finish message",
    target: lang === "zh" ? "目标时间" : "Target time",
    minutes: lang === "zh" ? "分钟数" : "Minutes",
    seconds: lang === "zh" ? "秒数" : "Seconds",
    start: lang === "zh" ? "开始展示" : "Start show",
    reset: lang === "zh" ? "重置" : "Reset",
    fullscreen: lang === "zh" ? "全屏" : "Fullscreen",
    finished: lang === "zh" ? "时间到" : "Time is up",
    digitEffect: lang === "zh" ? "数字动效" : "Digit motion",
    digitEffects: [
      { id: "none", label: lang === "zh" ? "关闭" : "Off" },
      { id: "pop", label: lang === "zh" ? "弹跳" : "Pop" },
      { id: "flip", label: lang === "zh" ? "翻转" : "Flip" },
      { id: "slide", label: lang === "zh" ? "滑入" : "Slide" },
      { id: "flash", label: lang === "zh" ? "闪烁" : "Flash" },
    ],
  };
    const localDateTimeValue = (date) => {
    const offsetMs = date.getTimezoneOffset() * 60 * 1000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
  };
  const defaultTarget = localDateTimeValue(new Date(Date.now() + 10 * 60 * 1000));
  shell(`
    <main class="countdown-page">
      <section class="countdown-config">
        <h1>${t(tool.names)}</h1>
        <p>${lang === "zh" ? "为个人计划、年会开场、抽奖互动或现场大屏准备一个可定制的倒计时。" : "Create a customizable countdown for personal plans, annual parties, live sessions, or big-screen moments."}</p>
        <form class="countdown-form" id="countdownForm">
          <label><span>${copy.title}</span><input id="showTitle" type="text" value="${lang === "zh" ? "年会即将开始" : "The show starts soon"}"></label>
          <label><span>${copy.subtitle}</span><input id="showSubtitle" type="text" value="${lang === "zh" ? "请准备好掌声与惊喜" : "Get ready for the moment"}"></label>
          <label><span>${copy.mode}</span><select id="countdownMode"><option value="datetime">${copy.target}</option><option value="minutes">${copy.minutes}</option><option value="seconds">${copy.seconds}</option></select></label>
          <label data-mode-field="datetime"><span>${copy.target}</span><input id="targetDateTime" type="datetime-local" value="${defaultTarget}"></label>
          <label data-mode-field="minutes" hidden><span>${copy.minutes}</span><input id="durationMinutes" type="number" min="0" step="1" value="10"></label>
          <label data-mode-field="seconds" hidden><span>${copy.seconds}</span><input id="durationSeconds" type="number" min="0" step="1" value="60"></label>
          <label><span>${copy.theme}</span><select id="countdownTheme">${countdownThemes.map((item) => `<option value="${item.id}">${item.label[lang]}</option>`).join("")}</select></label>
          <label><span>${copy.effect}</span><select id="finishEffect">${countdownEffects.map((item) => `<option value="${item.id}">${item.label[lang]}</option>`).join("")}</select></label>
          <label class="full"><span>${copy.message}</span><input id="finishMessageText" type="text" value="${lang === "zh" ? "精彩开始！" : "Here we go!"}"></label>
          <label data-mode-field="seconds" hidden><span>${copy.digitEffect}</span><select id="digitEffect">${copy.digitEffects.map((item) => `<option value="${item.id}" ${item.id === "pop" ? "selected" : ""}>${item.label}</option>`).join("")}</select></label>
          <div class="countdown-actions"><button class="primary" type="submit">${copy.start}</button><button type="button" id="resetCountdown">${copy.reset}</button><button type="button" id="fullscreenCountdown">${copy.fullscreen}</button></div>
        </form>
      </section>
      <section class="countdown-stage theme-midnight" id="countdownStage" aria-live="polite">
        <div class="stage-glow"></div>
        <h2 id="stageTitle">${lang === "zh" ? "年会即将开始" : "The show starts soon"}</h2>
        <p class="stage-subtitle" id="stageSubtitle">${lang === "zh" ? "请准备好掌声与惊喜" : "Get ready for the moment"}</p>
        <div class="countdown-digits" id="countdownDigits"></div>
        <p class="finish-message" id="finishMessagePreview" hidden>${lang === "zh" ? "精彩开始！" : "Here we go!"}</p>
      </section>
    </main>
  `);

  const form = $("#countdownForm");
  const stage = $("#countdownStage");
  const mode = $("#countdownMode");
  let endAt = null;
  const syncModeFields = () => document.querySelectorAll("[data-mode-field]").forEach((item) => {
    item.hidden = item.dataset.modeField !== mode.value;
  });
  const getInitialSeconds = () => calculateCountdownByMode({
    mode: mode.value,
    targetDateTime: $("#targetDateTime").value,
    minutes: $("#durationMinutes").value,
    seconds: $("#durationSeconds").value,
  }).totalSeconds;
  const renderStage = (remaining) => {
    const title = $("#showTitle").value.trim() || (lang === "zh" ? "倒计时" : "Countdown");
    const subtitle = $("#showSubtitle").value.trim();
    const message = $("#finishMessageText").value.trim() || copy.finished;
    stage.className = `countdown-stage theme-${$("#countdownTheme").value}`;
    stage.dataset.ended = remaining.ended ? "true" : "false";
    stage.dataset.effect = remaining.ended ? $("#finishEffect").value : "";
    $("#stageTitle").textContent = remaining.ended ? copy.finished : title;
    $("#stageSubtitle").textContent = subtitle;
    $("#finishMessagePreview").textContent = message;
    $("#finishMessagePreview").hidden = !remaining.ended;
    const displayUnits = getCountdownDisplayUnits(mode.value);
    const values = { hours: remaining.hours + remaining.days * 24, minutes: remaining.minutes, seconds: remaining.seconds };
    stage.style.setProperty("--countdown-columns", displayUnits.length);
    const prevDigitVals = stage._digitVals || {};
    stage._digitVals = {};
    $("#countdownDigits").innerHTML = displayUnits.map((unit, index) => {
      const val = String(values[unit]).padStart(2, "0");
      stage._digitVals[unit] = val;
      const digitEffect = mode.value === "seconds" ? $("#digitEffect").value : "none";
      const isChangedDigit = prevDigitVals[unit] !== undefined && prevDigitVals[unit] !== val;
      const digitMotion = isChangedDigit && digitEffect !== "none" ? ` digit-${digitEffect}` : "";
      const separator = index < displayUnits.length - 1 ? '<span class="digit-separator">:</span>' : "";
      return `<span class="digit-group" data-digit="${val}"><span class="digit-text${digitMotion}">${val}</span></span>${separator}`;
    }).join("");
  };
  const tick = () => {
    const totalSeconds = endAt ? Math.max(0, Math.ceil((endAt - Date.now()) / 1000)) : getInitialSeconds();
    renderStage({
      totalSeconds,
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
      ended: totalSeconds === 0,
    });
    if (totalSeconds === 0) clearInterval(window.countdownTimer);
  };
  mode.addEventListener("change", () => { syncModeFields(); endAt = null; tick(); });
  form.addEventListener("input", () => { if (!endAt) tick(); });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    endAt = Date.now() + getInitialSeconds() * 1000;
    clearInterval(window.countdownTimer);
    tick();
    window.countdownTimer = setInterval(tick, 250);
  });
  $("#resetCountdown").addEventListener("click", () => { endAt = null; clearInterval(window.countdownTimer); tick(); });
  $("#fullscreenCountdown").addEventListener("click", () => { if (stage.requestFullscreen) stage.requestFullscreen(); });
  let effectPreviewTimer = null;
  const previewEffect = () => {
    if (endAt) return;
    clearTimeout(effectPreviewTimer);
    stage.dataset.effect = $("#finishEffect").value;
    stage.dataset.ended = "true";
    $("#finishMessagePreview").hidden = false;
    $("#finishMessagePreview").textContent = $("#finishMessageText").value.trim() || copy.finished;
    effectPreviewTimer = setTimeout(() => {
      if (!endAt) { stage.dataset.effect = ""; stage.dataset.ended = "false"; $("#finishMessagePreview").hidden = true; }
    }, 2500);
  };
  $("#finishEffect").addEventListener("change", previewEffect);
  syncModeFields();
  tick();
}
function renderPomodoroTimer(tool) {
  const copy = {
    intro: lang === "zh" ? "用清晰的专注、短休和长休节奏，把今天的重要任务稳稳推进。" : "Move important work forward with a clear rhythm of focus sessions and restorative breaks.",
    focus: lang === "zh" ? "专注" : "Focus",
    short: lang === "zh" ? "短休" : "Short break",
    long: lang === "zh" ? "长休" : "Long break",
    task: lang === "zh" ? "当前任务" : "Current task",
    taskPlaceholder: lang === "zh" ? "例如：整理需求、写方案、复盘数据" : "E.g. plan the draft, review metrics, write notes",
    start: lang === "zh" ? "开始" : "Start",
    pause: lang === "zh" ? "暂停" : "Pause",
    resume: lang === "zh" ? "继续" : "Resume",
    reset: lang === "zh" ? "重置" : "Reset",
    skip: lang === "zh" ? "跳过" : "Skip",
    settings: lang === "zh" ? "节奏设置" : "Rhythm settings",
    ambience: lang === "zh" ? "专注氛围" : "Focus ambience",
    focusMinutes: lang === "zh" ? "专注分钟" : "Focus minutes",
    shortMinutes: lang === "zh" ? "短休分钟" : "Short break minutes",
    longMinutes: lang === "zh" ? "长休分钟" : "Long break minutes",
    autoNext: lang === "zh" ? "时间到后自动进入下一段" : "Auto-start the next segment",
    sound: lang === "zh" ? "时间到播放提示音" : "Play a tone when time is up",
    notify: lang === "zh" ? "时间到发送系统提醒" : "Send a system alert when time is up",
    enableNotify: lang === "zh" ? "开启提醒" : "Enable alerts",
    notifyReady: lang === "zh" ? "提醒已开启" : "Alerts are on",
    notifyDenied: lang === "zh" ? "提醒未开启，可在浏览器设置中调整" : "Alerts are not enabled. You can change this in browser settings.",
    notifyUnavailable: lang === "zh" ? "当前环境不支持系统提醒" : "System alerts are not available here",
    sessions: lang === "zh" ? "已完成专注" : "Focus sessions",
    next: lang === "zh" ? "下一段" : "Next",
    ready: lang === "zh" ? "准备开始一段安静的专注。" : "Ready for a calm focus session.",
    running: lang === "zh" ? "正在计时" : "Timer running",
    paused: lang === "zh" ? "已暂停" : "Paused",
    focusDone: lang === "zh" ? "专注完成" : "Focus complete",
    breakDone: lang === "zh" ? "休息结束" : "Break complete",
  };
  const modeMeta = {
    focus: { label: copy.focus, hint: lang === "zh" ? "沉浸处理一件事" : "Work on one thing" },
    short: { label: copy.short, hint: lang === "zh" ? "起身、喝水、放松" : "Stand up and reset" },
    long: { label: copy.long, hint: lang === "zh" ? "给大脑一次完整恢复" : "Give your mind a fuller reset" },
  };
  const ambienceOptions = [
    { id: "paper", label: lang === "zh" ? "纸白" : "Paper" },
    { id: "morning", label: lang === "zh" ? "晨光" : "Morning" },
    { id: "night", label: lang === "zh" ? "夜读" : "Night study" },
    { id: "jade", label: lang === "zh" ? "青玉" : "Jade" },
  ];

  shell(`
    <main class="pomodoro-page">
      <section class="tool-head"><span class="tool-icon large">${icon(tool.icon)}</span><div class="tool-title"><h1>${t(tool.names)}</h1><p>${copy.intro}</p></div></section>
      <section class="pomodoro-workspace">
        <section class="pomodoro-card pomodoro-timer-card" id="pomodoroTimerCard" data-mode="focus" data-ambience="paper">
<div class="pomodoro-mode-tabs" role="tablist" aria-label="Pomodoro mode">
            ${Object.entries(modeMeta).map(([id, item]) => `<button type="button" data-pomodoro-mode="${id}"><strong>${item.label}</strong><span>${item.hint}</span></button>`).join("")}
          </div>
          <label class="pomodoro-task"><span>${copy.task}</span><input id="pomodoroTask" type="text" placeholder="${copy.taskPlaceholder}" autocomplete="off"></label>
          <div class="pomodoro-display" aria-live="polite">
            <span id="pomodoroModeLabel">${copy.focus}</span>
            <strong id="pomodoroTime">25:00</strong>
            <p id="pomodoroStatus">${copy.ready}</p>
          </div>
          <div class="pomodoro-progress" aria-hidden="true"><span id="pomodoroProgress"></span></div>
          <div class="pomodoro-actions">
            <button class="primary" type="button" id="pomodoroStart">${copy.start}</button>
            <button type="button" id="pomodoroReset">${copy.reset}</button>
            <button type="button" id="pomodoroSkip">${copy.skip}</button>
          </div>
        </section>
        <aside class="pomodoro-card pomodoro-settings">
          <h2>${copy.settings}</h2>
          <label><span>${copy.ambience}</span><select id="pomodoroAmbience">${ambienceOptions.map((item) => `<option value="${item.id}">${item.label}</option>`).join("")}</select></label>
          <div class="pomodoro-setting-grid">
            <label><span>${copy.focusMinutes}</span><input id="pomodoroFocusMinutes" type="number" min="1" step="1" value="25"></label>
            <label><span>${copy.shortMinutes}</span><input id="pomodoroShortMinutes" type="number" min="1" step="1" value="5"></label>
            <label><span>${copy.longMinutes}</span><input id="pomodoroLongMinutes" type="number" min="1" step="1" value="15"></label>
          </div>
          <label class="switch-line"><input id="pomodoroAutoNext" type="checkbox"><span>${copy.autoNext}</span></label>
          <label class="switch-line"><input id="pomodoroSound" type="checkbox" checked><span>${copy.sound}</span></label>
          <label class="switch-line"><input id="pomodoroNotify" type="checkbox"><span>${copy.notify}</span></label>
          <button type="button" id="pomodoroNotifyButton">${copy.enableNotify}</button>
          <p class="pomodoro-note" id="pomodoroNotifyState"></p>
          <dl class="pomodoro-stats">
            <div><dt>${copy.sessions}</dt><dd id="pomodoroSessions">0</dd></div>
            <div><dt>${copy.next}</dt><dd id="pomodoroNext">${copy.short}</dd></div>
          </dl>
        </aside>
      </section>
    </main>
  `);

  const settings = () => ({
    focus: $("#pomodoroFocusMinutes").value,
    short: $("#pomodoroShortMinutes").value,
    long: $("#pomodoroLongMinutes").value,
  });
  const durationFor = (selectedMode) => getPomodoroDurationSeconds(selectedMode, settings());
  const notifyState = $("#pomodoroNotifyState");
  let mode = "focus";
  let running = false;
  let remaining = durationFor(mode);
  let endAt = 0;
  let statusMessage = copy.ready;
  let focusSessions = Number(localStorage.getItem("pomodoroFocusSessions") || 0);

  const playTone = () => {
    if (!$("#pomodoroSound").checked) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const audio = new AudioContext();
    const gain = audio.createGain();
    const oscillator = audio.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, audio.currentTime);
    oscillator.frequency.setValueAtTime(880, audio.currentTime + 0.18);
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, audio.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.9);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.95);
  };

  const sendNotification = (title, body) => {
    if (!$("#pomodoroNotify").checked || !("Notification" in window) || Notification.permission !== "granted") return;
    new Notification(title, { body });
  };

  const updateNotifyState = () => {
    if (!("Notification" in window)) {
      notifyState.textContent = copy.notifyUnavailable;
      $("#pomodoroNotifyButton").disabled = true;
      return;
    }
    if (Notification.permission === "granted") notifyState.textContent = copy.notifyReady;
    if (Notification.permission === "denied") notifyState.textContent = copy.notifyDenied;
  };

  const updateView = () => {
    const total = durationFor(mode);
    const elapsed = Math.max(0, total - remaining);
    $("#pomodoroTimerCard").dataset.mode = mode;
    $("#pomodoroTimerCard").dataset.ambience = $("#pomodoroAmbience").value;
    $("#pomodoroModeLabel").textContent = modeMeta[mode].label;
    $("#pomodoroTime").textContent = formatPomodoroTime(remaining);
    $("#pomodoroProgress").style.width = `${Math.min(100, Math.max(0, elapsed / total * 100))}%`;
    $("#pomodoroStatus").textContent = running ? `${copy.running} · ${modeMeta[mode].label}` : statusMessage;
    $("#pomodoroStart").textContent = running ? copy.pause : remaining < total ? copy.resume : copy.start;
    $("#pomodoroSessions").textContent = String(focusSessions);
    $("#pomodoroNext").textContent = modeMeta[getNextPomodoroMode(mode, focusSessions)].label;
    document.querySelectorAll("[data-pomodoro-mode]").forEach((button) => {
      button.classList.toggle("active", button.dataset.pomodoroMode === mode);
    });
    document.title = running ? `${formatPomodoroTime(remaining)} - ${modeMeta[mode].label}` : `${t(tool.names)} - ${t(siteCopy.brand)}`;
  };

  const stopTimer = () => {
    running = false;
    clearInterval(window.pomodoroTimer);
  };

  const selectMode = (nextMode, reset = true) => {
    mode = nextMode;
    if (reset) {
      remaining = durationFor(mode);
      endAt = 0;
    }
    statusMessage = reset ? `${modeMeta[mode].label} · ${copy.ready}` : statusMessage;
    updateView();
  };

  const startTimer = () => {
    if (remaining <= 0) remaining = durationFor(mode);
    endAt = Date.now() + remaining * 1000;
    running = true;
    clearInterval(window.pomodoroTimer);
    window.pomodoroTimer = setInterval(tick, 250);
    tick();
  };

  const pauseTimer = () => {
    remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    stopTimer();
    statusMessage = copy.paused;
    updateView();
  };

  const finishSegment = () => {
    const completedMode = mode;
    stopTimer();
    if (completedMode === "focus") {
      focusSessions += 1;
      localStorage.setItem("pomodoroFocusSessions", String(focusSessions));
    }
    const nextMode = getNextPomodoroMode(completedMode, focusSessions);
    const title = completedMode === "focus" ? copy.focusDone : copy.breakDone;
    const task = $("#pomodoroTask").value.trim();
    const body = `${copy.next}: ${modeMeta[nextMode].label}${task ? ` · ${task}` : ""}`;
    playTone();
    sendNotification(title, body);
    mode = nextMode;
    remaining = durationFor(mode);
    statusMessage = `${title} · ${body}`;
    updateView();
    if ($("#pomodoroAutoNext").checked) startTimer();
  };

  function tick() {
    if (!running) return;
    remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    updateView();
    if (remaining <= 0) finishSegment();
  }

  document.querySelectorAll("[data-pomodoro-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      stopTimer();
      selectMode(button.dataset.pomodoroMode);
    });
  });
  $("#pomodoroStart").addEventListener("click", () => running ? pauseTimer() : startTimer());
  $("#pomodoroReset").addEventListener("click", () => {
    stopTimer();
    remaining = durationFor(mode);
    statusMessage = copy.ready;
    updateView();
  });
  $("#pomodoroSkip").addEventListener("click", finishSegment);
  document.querySelectorAll("#pomodoroFocusMinutes, #pomodoroShortMinutes, #pomodoroLongMinutes").forEach((input) => {
    input.addEventListener("input", () => {
      if (!running) {
        remaining = durationFor(mode);
        updateView();
      }
    });
  });
  $("#pomodoroNotifyButton").addEventListener("click", async () => {
    if (!("Notification" in window)) {
      updateNotifyState();
      return;
    }
    const permission = await Notification.requestPermission();
    $("#pomodoroNotify").checked = permission === "granted";
    updateNotifyState();
  });
  $("#pomodoroNotify").addEventListener("change", updateNotifyState);
  $("#pomodoroAmbience").addEventListener("change", updateView);
  updateNotifyState();
  updateView();
}

function renderJsonWorkbench(tool) {
  const copy = {
    format: lang === "zh" ? "格式化" : "Format",
    compact: lang === "zh" ? "压缩" : "Compact",
    sort: lang === "zh" ? "递归排序" : "Sort keys",
    unescape: lang === "zh" ? "去除转义" : "Unescape",
    clear: lang === "zh" ? "清空" : "Clear",
    copy: lang === "zh" ? "复制" : "Copy",
    upload: lang === "zh" ? "上传" : "Upload",
    download: lang === "zh" ? "下载" : "Download",
    code: lang === "zh" ? "代码" : "Code",
    tree: lang === "zh" ? "树视图" : "Tree",
    split: lang === "zh" ? "分屏" : "Split",
    valid: lang === "zh" ? "JSON 有效" : "Valid JSON",
    invalid: lang === "zh" ? "JSON 无效" : "Invalid JSON",
    ready: lang === "zh" ? "输入或粘贴 JSON 后开始整理。" : "Paste JSON to start.",
    sortNote: lang === "zh" ? "对象字段会按键名排序，数组顺序保持不变。" : "Object keys are sorted; array order stays unchanged.",
    search: lang === "zh" ? "搜索 key 或 value" : "Search keys or values",
    emptyTree: lang === "zh" ? "有效 JSON 会显示为结构树。" : "Valid JSON will appear as a tree.",
  };
  const sample = '{\n  "user": {\n    "name": "张三",\n    "id": 1\n  },\n  "meta": {\n    "version": 2,\n    "source": "api"\n  }\n}';
  shell(`
    <main class="json-page">
      <section class="json-workbench" data-view="code">
        <div class="json-toolbar" aria-label="JSON tool heading">
          <div class="json-tool-title"><span class="tool-icon">${icon(tool.icon)}</span><div><h1>${t(tool.names)}</h1><p>${t(tool.descriptions)}</p></div></div>
        </div>
        <div class="json-viewbar">
          <div class="json-tabs" role="tablist" aria-label="JSON view">
            <button type="button" class="active" data-view="code">${copy.code}</button>
            <button type="button" data-view="tree">${copy.tree}</button>
            <button type="button" data-view="split">${copy.split}</button>
          </div>
          <div class="json-actions" aria-label="JSON actions">
            <button type="button" data-action="format">${copy.format}</button>
            <button type="button" data-action="sort" title="${copy.sortNote}" aria-label="${copy.sort}：${copy.sortNote}">${copy.sort}</button>
            <button type="button" data-action="unescape">${copy.unescape}</button>
            <button type="button" data-action="compact">${copy.compact}</button>
            <button type="button" data-action="copy">${copy.copy}</button>
            <label class="file-button"><span>${copy.upload}</span><input id="jsonFile" type="file" accept="application/json,.json"></label>
            <button type="button" data-action="download">${copy.download}</button>
            <button type="button" data-action="clear">${copy.clear}</button>
          </div>
          <label class="json-search"><input id="jsonSearch" type="search" placeholder="${copy.search}"></label>
        </div>        <div class="json-editor-grid">
          <section class="json-panel json-code-panel" aria-label="JSON code editor">
            <textarea id="jsonInput" spellcheck="false">${sample}</textarea>
          </section>
          <section class="json-panel json-tree-panel" aria-label="JSON tree view">
            <div id="jsonTree" class="json-tree-empty">${copy.emptyTree}</div>
          </section>
        </div>
        <div class="json-status" id="jsonStatus"><strong>${copy.ready}</strong><span></span></div>
      </section>
      <section class="section"><h2>${t(siteCopy.related)}</h2><div class="tool-grid">${tools.filter((item) => item.id !== tool.id).slice(0, 3).map(toolCard).join("")}</div></section>
    </main>
  `);

  const workbench = $(".json-workbench");
  const input = $("#jsonInput");
  const tree = $("#jsonTree");
  const status = $("#jsonStatus");
  const search = $("#jsonSearch");
  const setStatus = (ok, message, detail = "") => {
    status.dataset.state = ok ? "ok" : "error";
    status.innerHTML = `<strong>${message}</strong>${detail ? `<span>${detail}</span>` : ""}`;
  };
  const parseCurrent = () => {
    const parsed = parseJsonText(input.value);
    if (!parsed.ok) throw new Error(parsed.error);
    return parsed.value;
  };
  const updateTree = () => {
    try {
      const value = parseCurrent();
      const query = search.value.trim().toLowerCase();
      tree.className = "json-tree";
      tree.innerHTML = renderJsonTree(value, "root", "$", query);
      const matches = query ? tree.querySelectorAll("mark").length : 0;
      setStatus(true, copy.valid, query ? `${matches} ${lang === "zh" ? "处匹配" : "matches"}` : "");
    } catch (error) {
      tree.className = "json-tree-empty";
      tree.textContent = copy.emptyTree;
      setStatus(false, copy.invalid, error.message);
    }
  };
  const writeFormatted = (options = {}) => {
    const res = formatJson(input.value, options);
    if (res.ok) {
      input.value = res.formatted;
      updateTree();
    } else {
      setStatus(false, copy.invalid, res.error);
    }
  };
  workbench.addEventListener("click", async (event) => {
    const pathButton = event.target.closest("[data-copy-path]");
    if (pathButton) {
      event.preventDefault();
      event.stopPropagation();
      await navigator.clipboard.writeText(pathButton.dataset.copyPath);
      setStatus(true, lang === "zh" ? "路径已复制" : "Path copied", pathButton.dataset.copyPath);
      return;
    }
    const action = event.target.closest("[data-action]")?.dataset.action;
    const view = event.target.closest("[data-view]")?.dataset.view;
    if (view) {
      workbench.dataset.view = view;
      document.querySelectorAll(".json-tabs button").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
    }
    if (!action) return;
    if (action === "format") writeFormatted();
    if (action === "sort") writeFormatted({ sortKeys: true });
    if (action === "unescape") {
      const res = unescapeJsonText(input.value);
      if (res.ok) { input.value = res.text; updateTree(); } else { setStatus(false, lang === "zh" ? "没有可去除的转义" : "Nothing to unescape", res.error); }
    }
    if (action === "compact") {
      try { input.value = JSON.stringify(parseCurrent()); updateTree(); } catch (error) { setStatus(false, copy.invalid, error.message); }
    }
    if (action === "clear") { input.value = ""; tree.className = "json-tree-empty"; tree.textContent = copy.emptyTree; setStatus(true, copy.ready); }
    if (action === "copy") {
      await navigator.clipboard.writeText(input.value);
      setStatus(true, lang === "zh" ? "已复制" : "Copied");
    }
    if (action === "download") downloadText("data.json", input.value || "{}");
  });
  $("#jsonFile").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    input.value = await file.text();
    updateTree();
    event.target.value = "";
  });
  input.addEventListener("input", updateTree);
  search.addEventListener("input", updateTree);
  updateTree();
}

function renderJsonTree(value, key, path, query = "") {
  const type = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
  const keyText = highlightJsonMatch(key, query);
  const pathText = escapeHtml(path);
  if (type === "object" || type === "array") {
    const entries = type === "array" ? value.map((item, index) => [index, item]) : Object.entries(value);
    const count = entries.length;
    return `<details class="json-node" open><summary><span class="json-key">${keyText}</span><span class="json-type">${type === "array" ? `[${count}]` : `{${count}}`}</span><button type="button" data-copy-path="${pathText}" title="Copy path">${pathText}</button></summary><div>${entries.map(([childKey, childValue]) => renderJsonTree(childValue, String(childKey), `${path}.${childKey}`, query)).join("")}</div></details>`;
  }
  const valueText = highlightJsonMatch(JSON.stringify(value), query);
  return `<div class="json-leaf"><span class="json-key">${keyText}</span><span class="json-colon">:</span><code>${valueText}</code><small>${type}</small></div>`;
}

function highlightJsonMatch(value, query) {
  const text = escapeHtml(value);
  if (!query) return text;
  const lower = value.toLowerCase();
  const index = lower.indexOf(query);
  if (index === -1) return text;
  return `${escapeHtml(value.slice(0, index))}<mark>${escapeHtml(value.slice(index, index + query.length))}</mark>${escapeHtml(value.slice(index + query.length))}`;
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function transformTextarea(label, id, value = "") {
  return `<label class="full"><span>${label}</span><textarea id="${id}">${escapeHtml(value)}</textarea></label>`;
}

function secureRandom() {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] / 2 ** 32;
}
function renderTool(tool) {
if (tool.id === "json-formatter") {
    renderJsonWorkbench(tool);
    return;
  }
  if (tool.id === "regex-tester") {
    renderExternalTool(tool, "https://regex101.com/");
    return;
  }
  if (tool.id === "cron-expression") {
    renderExternalTool(tool, "https://crontab.guru/");
    return;
  }
  if (tool.id === "countdown-timer") {
    renderCountdownPresenter(tool);
    return;
  }
  if (tool.id === "pomodoro-timer") {
    renderPomodoroTimer(tool);
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const map = {
    bmi: () => [field(lang === "zh" ? "身高 cm" : "Height cm", "height", "number", "180") + field(lang === "zh" ? "体重 kg" : "Weight kg", "weight", "number", "75"), () => {
      const res = calculateBmi({ heightCm: $("#height").value, weightKg: $("#weight").value });
      setResult(`<strong>${res.bmi}</strong><p>${lang === "zh" ? "范围" : "Category"}: ${res.category}</p>`);
    }],
    mortgage: () => [field(lang === "zh" ? "贷款金额" : "Principal", "principal", "number", "300000") + field(lang === "zh" ? "年利率 %" : "Annual rate %", "rate", "number", "6", "step='0.01'") + field(lang === "zh" ? "年限" : "Years", "years", "number", "30"), () => {
      const res = calculateMortgagePayment({ principal: $("#principal").value, annualRate: $("#rate").value, years: $("#years").value });
      setResult(`<strong>${money(res.monthlyPayment)}</strong><p>${lang === "zh" ? "总还款" : "Total"}: ${money(res.totalPayment)} · ${lang === "zh" ? "利息" : "Interest"}: ${money(res.totalInterest)}</p>`);
    }],
    "compound-interest": () => [field(lang === "zh" ? "本金" : "Principal", "principal", "number", "1000") + field(lang === "zh" ? "每月投入" : "Monthly contribution", "monthly", "number", "100") + field(lang === "zh" ? "年化收益 %" : "Annual return %", "rate", "number", "6", "step='0.01'") + field(lang === "zh" ? "年限" : "Years", "years", "number", "10"), () => {
      const res = calculateCompoundInterest({ principal: $("#principal").value, monthlyContribution: $("#monthly").value, annualRate: $("#rate").value, years: $("#years").value });
      setResult(`<strong>${money(res.finalBalance)}</strong><p>${lang === "zh" ? "收益" : "Interest"}: ${money(res.interestEarned)}</p>`);
    }],
    "date-difference": () => [field(lang === "zh" ? "开始日期" : "Start date", "start", "date", today) + field(lang === "zh" ? "结束日期" : "End date", "end", "date", "2026-12-31"), () => {
      const res = calculateDateDifference($("#start").value, $("#end").value);
      setResult(`<strong>${res.days} ${lang === "zh" ? "天" : "days"}</strong><p>${res.weeks} ${lang === "zh" ? "周" : "weeks"} + ${res.remainingDays} ${lang === "zh" ? "天" : "days"}</p>`);
    }],
    "countdown-timer": () => [field(lang === "zh" ? "目标时间" : "Target time", "target", "datetime-local", "2026-12-31T23:59"), () => {
      const tick = () => { const res = calculateCountdown($("#target").value); setResult(`<strong>${res.days}d ${res.hours}h ${res.minutes}m ${res.seconds}s</strong>`); };
      tick(); clearInterval(window.countdownTimer); window.countdownTimer = setInterval(tick, 1000);
    }],
    "age-calculator": () => [field(lang === "zh" ? "出生日期" : "Birth date", "birth", "date", "1990-06-15") + field(lang === "zh" ? "计算到" : "Reference date", "reference", "date", today), () => {
      const res = calculateAge($("#birth").value, $("#reference").value);
      setResult(`<strong>${res.years} ${lang === "zh" ? "岁" : "years"}</strong><p>${res.months} ${lang === "zh" ? "个月" : "months"}, ${res.days} ${lang === "zh" ? "天" : "days"}</p>`);
    }],
    "word-counter": () => [`<label class="full"><span>${lang === "zh" ? "文本" : "Text"}</span><textarea id="textInput">Everyday tools help people finish small jobs faster.</textarea></label>`, () => {
      const res = countWords($("#textInput").value);
      setResult(`<strong>${res.words} ${lang === "zh" ? "词" : "words"}</strong><p>${res.characters} chars · ${res.charactersNoSpaces} no spaces · ${res.readingMinutes} min</p>`);
    }],
    "json-formatter": () => [`<label class="full"><span>JSON</span><textarea id="jsonInput">{"name":"Everyday Tools","static":true}</textarea></label>`, () => {
      const res = formatJson($("#jsonInput").value);
      setResult(res.ok ? `<pre>${escapeHtml(res.formatted)}</pre>` : `<strong>${lang === "zh" ? "无效 JSON" : "Invalid JSON"}</strong><p>${escapeHtml(res.error)}</p>`);
    }],
    "text-hash": () => [`<label><span>${lang === "zh" ? "算法" : "Algorithm"}</span><select id="hashAlgorithm"><option value="SHA-256">SHA-256</option><option value="MD5">MD5</option><option value="SHA-1">SHA-1</option><option value="SHA-224">SHA-224</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option><option value="SHA3-256">SHA3-256</option></select></label>${transformTextarea(lang === "zh" ? "文本" : "Text", "hashInput", "abc")}`, async () => {
      const digest = await hashText($("#hashInput").value, $("#hashAlgorithm").value);
      setResult(`<pre>${digest}</pre>`);
    }, lang === "zh" ? "生成" : "Generate"],    "base64-codec": () => [`<label><span>${lang === "zh" ? "操作" : "Action"}</span><select id="base64Mode"><option value="encode">${lang === "zh" ? "编码" : "Encode"}</option><option value="decode">${lang === "zh" ? "解码" : "Decode"}</option></select></label>${transformTextarea(lang === "zh" ? "文本" : "Text", "base64Input", "中文")}`, () => {
      const mode = $("#base64Mode").value;
      if (mode === "encode") setResult(`<pre>${escapeHtml(encodeBase64($("#base64Input").value))}</pre>`);
      else {
        const res = decodeBase64($("#base64Input").value);
        setResult(res.ok ? `<pre>${escapeHtml(res.text)}</pre>` : `<strong>${lang === "zh" ? "无法解码" : "Unable to decode"}</strong><p>${escapeHtml(res.error)}</p>`);
      }
    }, lang === "zh" ? "转换" : "Convert"],
    "html-codec": () => [`<label><span>${lang === "zh" ? "操作" : "Action"}</span><select id="htmlMode"><option value="encode">${lang === "zh" ? "编码" : "Encode"}</option><option value="decode">${lang === "zh" ? "解码" : "Decode"}</option></select></label>${transformTextarea(lang === "zh" ? "HTML 文本" : "HTML text", "htmlInput", '<a title="x">&</a>')}`, () => {
      const value = $("#htmlInput").value;
      setResult(`<pre>${escapeHtml($("#htmlMode").value === "encode" ? htmlEncode(value) : htmlDecode(value))}</pre>`);
    }, lang === "zh" ? "转换" : "Convert"],
    "url-codec": () => [`<label><span>${lang === "zh" ? "操作" : "Action"}</span><select id="urlMode"><option value="encode">${lang === "zh" ? "编码" : "Encode"}</option><option value="decode">${lang === "zh" ? "解码" : "Decode"}</option></select></label>${transformTextarea(lang === "zh" ? "URL 或文本" : "URL or text", "urlInput", "a b/中文")}`, () => {
      const value = $("#urlInput").value;
      if ($("#urlMode").value === "encode") setResult(`<pre>${escapeHtml(urlEncode(value))}</pre>`);
      else {
        const res = urlDecode(value);
        setResult(res.ok ? `<pre>${escapeHtml(res.text)}</pre>` : `<strong>${lang === "zh" ? "无法解码" : "Unable to decode"}</strong><p>${escapeHtml(res.error)}</p>`);
      }
    }, lang === "zh" ? "转换" : "Convert"],
    "text-case-converter": () => [`<label><span>${lang === "zh" ? "目标格式" : "Target case"}</span><select id="caseMode"><option value="camel">camelCase</option><option value="pascal">PascalCase</option><option value="snake">snake_case</option><option value="kebab">kebab-case</option><option value="title">Title Case</option><option value="upper">UPPER</option><option value="lower">lower</option></select></label>${transformTextarea(lang === "zh" ? "文本" : "Text", "caseInput", "hello world_test")}`, () => {
      setResult(`<pre>${escapeHtml(convertTextCase($("#caseInput").value, $("#caseMode").value))}</pre>`);
    }, lang === "zh" ? "转换" : "Convert"],
    "unicode-converter": () => [`<label><span>${lang === "zh" ? "操作" : "Action"}</span><select id="unicodeMode"><option value="encode">${lang === "zh" ? "文本转 Unicode" : "Text to Unicode"}</option><option value="decode">${lang === "zh" ? "Unicode 转文本" : "Unicode to text"}</option></select></label>${transformTextarea(lang === "zh" ? "文本" : "Text", "unicodeInput", "中文")}`, () => {
      const value = $("#unicodeInput").value;
      setResult(`<pre>${escapeHtml($("#unicodeMode").value === "encode" ? textToUnicode(value) : unicodeToText(value))}</pre>`);
    }, lang === "zh" ? "转换" : "Convert"],
    "password-generator": () => [`${field(lang === "zh" ? "长度" : "Length", "passwordLength", "number", "16", "min='4' max='128' step='1'")}<label><span>${lang === "zh" ? "字符" : "Characters"}</span><select id="passwordPreset"><option value="all">${lang === "zh" ? "大小写、数字、符号" : "Letters, numbers, symbols"}</option><option value="readable">${lang === "zh" ? "易读：大小写和数字" : "Readable letters and numbers"}</option><option value="numbers">${lang === "zh" ? "仅数字" : "Numbers only"}</option></select></label>`, () => {
      const preset = $("#passwordPreset").value;
      const password = generatePassword({ length: $("#passwordLength").value, upper: preset !== "numbers", lower: preset !== "numbers", numbers: true, symbols: preset === "all", random: secureRandom });
      setResult(`<pre>${escapeHtml(password)}</pre>`);
    }, lang === "zh" ? "生成" : "Generate"],
    "uuid-generator": () => [`<label><span>${lang === "zh" ? "版本" : "Version"}</span><select id="uuidVersion"><option value="v7">UUID v7</option><option value="v4">UUID v4</option><option value="v1">UUID v1</option><option value="v3">UUID v3</option><option value="v5">UUID v5</option><option value="v6">UUID v6</option><option value="v8">UUID v8</option></select></label><label><span>${lang === "zh" ? "数量" : "Quantity"}</span><input id="uuidCount" type="number" min="1" max="10" step="1" value="1"></label><label><span>${lang === "zh" ? "格式" : "Format"}</span><select id="uuidFormat"><option value="normal">${lang === "zh" ? "正常格式" : "Standard"}</option><option value="upper">${lang === "zh" ? "大写正常格式" : "Uppercase standard"}</option><option value="compact">${lang === "zh" ? "去掉横杠" : "No hyphens"}</option><option value="compactUpper">${lang === "zh" ? "去掉横杠大写" : "Uppercase no hyphens"}</option></select></label><label data-uuid-name-field hidden><span>${lang === "zh" ? "命名空间" : "Namespace"}</span><select id="uuidNamespace"><option value="dns">DNS</option><option value="url">URL</option><option value="oid">OID</option><option value="x500">X.500</option></select></label><label data-uuid-name-field hidden><span>${lang === "zh" ? "名称" : "Name"}</span><input id="uuidName" type="text" value="example.com"></label>`, async () => {
      const version = $("#uuidVersion").value;
      const count = Math.max(1, Math.min(10, Math.floor(Number($("#uuidCount").value) || 1)));
      const format = $("#uuidFormat").value;
      const uuids = [];
      for (let index = 0; index < count; index += 1) {
        uuids.push(formatUuid(await generateUuid({ version, namespace: $("#uuidNamespace")?.value, name: $("#uuidName")?.value }), format));
      }
      setResult(`<pre>${escapeHtml(uuids.join("\n"))}</pre>`);
    }, lang === "zh" ? "生成" : "Generate"],
    "device-info": () => [`<label><span>${lang === "zh" ? "信息" : "Info"}</span><select id="deviceInfoType"><option value="summary">${lang === "zh" ? "摘要" : "Summary"}</option></select></label>`, () => {
      const info = {
        language: navigator.language,
        platform: navigator.platform,
        userAgent: navigator.userAgent,
        screen: `${screen.width}x${screen.height}`,
        viewport: `${innerWidth}x${innerHeight}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        online: navigator.onLine,
      };
      setResult(`<pre>${escapeHtml(JSON.stringify(info, null, 2))}</pre>`);
    }, lang === "zh" ? "查看" : "View"],    "length-unit-converter": () => [`${field(lang === "zh" ? "数值" : "Value", "lengthValue", "number", "1", "step='any'")}<label><span>${lang === "zh" ? "从" : "From"}</span><select id="fromUnit">${unitOptions()}</select></label><label><span>${lang === "zh" ? "到" : "To"}</span><select id="toUnit">${unitOptions("km")}</select></label>`, () => {
      const res = calculateLengthConversion({ value: $("#lengthValue").value, from: $("#fromUnit").value, to: $("#toUnit").value });
      setResult(`<strong>${res.value}</strong><p>${res.label}</p>`);
    }],
    "image-compressor": () => [`<label class="full upload"><span>${lang === "zh" ? "选择图片" : "Choose image"}</span><input id="imageInput" type="file" accept="image/png,image/jpeg,image/webp"></label><label><span>${lang === "zh" ? "质量" : "Quality"}</span><input id="quality" type="range" min="0.2" max="0.95" step="0.05" value="0.75"></label>`, compressImage],
  };
  const [form, handler, submitLabel] = map[tool.id]();
  shell(toolLayout(tool, form, tool.id === "image-compressor" ? `<div id="imagePreview" class="image-preview"></div>` : "", submitLabel));
  if (tool.id === "uuid-generator") {
    const toggleUuidFields = () => {
      const needsName = ["v3", "v5"].includes($("#uuidVersion").value);
      document.querySelectorAll("[data-uuid-name-field]").forEach((field) => { field.hidden = !needsName; });
    };
    $("#uuidVersion").addEventListener("change", toggleUuidFields);
    toggleUuidFields();
  }
  $("#toolForm").addEventListener("submit", async (event) => { event.preventDefault(); try { await handler(); } catch (error) { setResult(`<strong>${lang === "zh" ? "无法计算" : "Unable to calculate"}</strong><p>${escapeHtml(error.message)}</p>`); } });
  $("#toolForm").dispatchEvent(new Event("submit", { cancelable: true }));
}

function unitOptions(selected = "mile") {
  return ["mm", "cm", "m", "km", "inch", "ft", "yd", "mile"].map((unit) => `<option value="${unit}" ${unit === selected ? "selected" : ""}>${unit}</option>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

async function compressImage() {
  const file = $("#imageInput").files[0];
  if (!file) { setResult(`<strong>${lang === "zh" ? "请选择图片" : "Choose an image"}</strong>`); return; }
  const quality = Number($("#quality").value);
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const maxWidth = 1600;
  const scale = Math.min(1, maxWidth / bitmap.width);
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  const url = URL.createObjectURL(blob);
  $("#imagePreview").innerHTML = `<img src="${url}" alt="compressed preview"><a class="primary" download="compressed.jpg" href="${url}">${t(siteCopy.download)}</a>`;
  setResult(`<strong>${Math.round(blob.size / 1024)} KB</strong><p>${lang === "zh" ? "原始" : "Original"}: ${Math.round(file.size / 1024)} KB</p>`);
}

function render() {
  clearInterval(window.countdownTimer);
  clearInterval(window.pomodoroTimer);
  const tool = currentTool();
  if (tool) renderTool(tool); else renderHome();
}

render();















































