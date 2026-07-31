export const tools = [
  { id: "bmi", path: "/calculators/bmi/", category: "health", icon: "activity", names: { en: "BMI Calculator", zh: "BMI 计算器" }, descriptions: { en: "Calculate body mass index and weight range from height and weight.", zh: "输入身高和体重，快速计算 BMI 和体重范围。" }, keywords: ["bmi", "health", "body mass index", "体重", "健康"] },
  { id: "mortgage", path: "/calculators/mortgage/", category: "finance", icon: "home", names: { en: "Mortgage Calculator", zh: "房贷计算器" }, descriptions: { en: "Estimate monthly mortgage payment, total payment, and interest.", zh: "估算每月房贷、总还款和总利息。" }, keywords: ["mortgage", "loan", "房贷", "贷款"] },
  { id: "compound-interest", path: "/calculators/compound-interest/", category: "finance", icon: "trending", names: { en: "Compound Interest Calculator", zh: "复利计算器" }, descriptions: { en: "Project savings growth with principal, monthly deposits, and annual return.", zh: "根据本金、每月投入和年化收益估算复利增长。" }, keywords: ["compound", "investment", "复利", "投资"] },
  { id: "date-difference", path: "/time/date-difference/", category: "time", icon: "calendar", names: { en: "Date Difference Calculator", zh: "日期差计算器" }, descriptions: { en: "Count days and weeks between two dates.", zh: "计算两个日期之间相隔多少天和多少周。" }, keywords: ["date", "days", "日期", "天数"] },
  { id: "countdown-timer", path: "/time/countdown-timer/", category: "time", icon: "timer", names: { en: "Countdown Timer", zh: "倒计时工具" }, descriptions: { en: "Create a countdown to a date and time.", zh: "创建一个清晰的目标时间倒计时。" }, keywords: ["countdown", "timer", "倒计时"] },
  { id: "pomodoro-timer", path: "/time/pomodoro-timer/", category: "time", icon: "timer", names: { en: "Pomodoro Timer", zh: "番茄时钟" }, descriptions: { en: "Focus with pomodoro sessions, breaks, sound alerts, and desktop notifications.", zh: "用专注、短休和长休循环安排工作，并在时间到时提醒。" }, keywords: ["pomodoro", "focus", "timer", "番茄", "专注"] },
  { id: "age-calculator", path: "/time/age-calculator/", category: "time", icon: "cake", names: { en: "Age Calculator", zh: "年龄计算器" }, descriptions: { en: "Calculate exact age in years, months, and days.", zh: "按年、月、日计算精确年龄。" }, keywords: ["age", "birthday", "年龄", "生日"] },
  { id: "word-counter", path: "/text/word-counter/", category: "text", icon: "text", names: { en: "Word Counter", zh: "字数统计" }, descriptions: { en: "Count words, characters, and estimated reading time.", zh: "统计单词数、字符数和预计阅读时间。" }, keywords: ["word", "character", "字数", "文本"] },
  { id: "json-formatter", path: "/developer/json-formatter/", category: "developer", icon: "code", names: { en: "JSON Viewer & Editor", zh: "JSON 查看与编辑" }, descriptions: { en: "Format, validate, inspect, and sort JSON for comparison.", zh: "格式化、校验、查看层级，并递归排序 JSON 方便对比。" }, keywords: ["json", "format", "viewer", "editor", "sort", "developer", "开发", "排序"] },
  { id: "regex-tester", path: "/developer/regex-tester/", category: "developer", icon: "code", names: { en: "Regex Tester", zh: "正则表达式工具" }, descriptions: { en: "Open a regex tester with match highlighting and explanations.", zh: "打开正则测试工具，查看匹配结果和表达式说明。" }, keywords: ["regex", "regexp", "regular expression", "正则", "表达式"] },
  { id: "cron-expression", path: "/developer/cron-expression/", category: "developer", icon: "code", names: { en: "Cron Expression", zh: "Cron 表达式工具" }, descriptions: { en: "Open a cron expression helper to check schedules.", zh: "打开 Cron 表达式工具，查看定时规则和执行时间。" }, keywords: ["cron", "crontab", "schedule", "定时", "表达式"] },
  { id: "text-hash", path: "/developer/text-hash/", category: "developer", icon: "code", names: { en: "Text Hash", zh: "文本 Hash" }, descriptions: { en: "Generate SHA digests for text.", zh: "为文本生成 SHA 摘要。" }, keywords: ["hash", "sha", "digest", "哈希", "摘要"] },
  { id: "base64-codec", path: "/developer/base64-codec/", category: "developer", icon: "code", names: { en: "Base64 Encoder Decoder", zh: "Base64 编码解码" }, descriptions: { en: "Encode text to Base64 or decode Base64 back to text.", zh: "将文本编码为 Base64，或将 Base64 解码为文本。" }, keywords: ["base64", "encode", "decode", "编码", "解码"] },
  { id: "html-codec", path: "/developer/html-codec/", category: "developer", icon: "code", names: { en: "HTML Encoder Decoder", zh: "HTML 编码解码" }, descriptions: { en: "Convert HTML special characters and entities.", zh: "转换 HTML 特殊字符和实体。" }, keywords: ["html", "entity", "escape", "编码", "实体"] },
  { id: "url-codec", path: "/developer/url-codec/", category: "developer", icon: "code", names: { en: "URL Encoder Decoder", zh: "URL 编码解码" }, descriptions: { en: "Encode or decode URL components safely.", zh: "对 URL 片段进行编码或解码。" }, keywords: ["url", "uri", "encode", "decode", "编码"] },
  { id: "password-generator", path: "/developer/password-generator/", category: "developer", icon: "code", names: { en: "Password Generator", zh: "密码生成器" }, descriptions: { en: "Generate passwords with length and character controls.", zh: "按长度和字符类型生成密码。" }, keywords: ["password", "generator", "密码", "生成"] },
  { id: "uuid-generator", path: "/developer/uuid-generator/", category: "developer", icon: "code", names: { en: "UUID Generator", zh: "UUID 生成器" }, descriptions: { en: "Generate UUID v1, v3, v4, v5, v6, v7, and v8 values.", zh: "生成 UUID v1、v3、v4、v5、v6、v7 和 v8。" }, keywords: ["uuid", "guid", "v7", "生成"] },
  { id: "device-info", path: "/developer/device-info/", category: "developer", icon: "code", names: { en: "Device Info", zh: "设备与浏览器信息" }, descriptions: { en: "View browser, screen, language, and timezone details.", zh: "查看浏览器、屏幕、语言和时区信息。" }, keywords: ["device", "browser", "screen", "设备", "浏览器"] },
  { id: "text-case-converter", path: "/text/text-case-converter/", category: "text", icon: "text", names: { en: "Text Case Converter", zh: "文本大小写转换" }, descriptions: { en: "Convert text between camel, pascal, snake, kebab, title, upper, and lower case.", zh: "在驼峰、帕斯卡、下划线、短横线、标题和大小写之间转换。" }, keywords: ["case", "camel", "snake", "文本", "大小写"] },
  { id: "unicode-converter", path: "/text/unicode-converter/", category: "text", icon: "text", names: { en: "Unicode Converter", zh: "Unicode 转换" }, descriptions: { en: "Convert text to Unicode escape sequences and back.", zh: "文本与 Unicode 转义序列互转。" }, keywords: ["unicode", "escape", "文本", "转义"] },
  { id: "length-unit-converter", path: "/converters/length-unit-converter/", category: "converter", icon: "ruler", names: { en: "Length Unit Converter", zh: "长度单位换算" }, descriptions: { en: "Convert mm, cm, m, km, inch, foot, yard, and mile.", zh: "换算毫米、厘米、米、公里、英寸、英尺、码和英里。" }, keywords: ["length", "converter", "单位", "长度"] },
  { id: "image-compressor", path: "/images/image-compressor/", category: "image", icon: "image", names: { en: "Image Compressor", zh: "图片压缩" }, descriptions: { en: "Reduce JPEG or PNG file size with quality controls.", zh: "通过质量调节减小 JPEG 或 PNG 图片体积。" }, keywords: ["image", "compress", "图片", "压缩"] },
  { id: "curl-converter", path: "https://curlconverter.com/", category: "developer", icon: "code", names: { en: "cURL Converter", zh: "cURL 转换器" }, descriptions: { en: "Convert cURL commands to Python, JavaScript, Go, and more.", zh: "将 cURL 命令转换为 Python、JavaScript、Go 等语言代码。" }, keywords: ["curl", "converter", "http", "request", "转换", "请求"], external: true }
];

export const categories = [
  { id: "time", names: { en: "Time tools", zh: "时间工具" } },
  { id: "finance", names: { en: "Finance calculators", zh: "财务计算" } },
  { id: "health", names: { en: "Health calculators", zh: "健康计算" } },
  { id: "text", names: { en: "Text tools", zh: "文本工具" } },
  { id: "developer", names: { en: "Developer tools", zh: "开发工具" } },
  { id: "converter", names: { en: "Unit converters", zh: "单位换算" } },
  { id: "image", names: { en: "Image tools", zh: "图片工具" } }
];

export const siteCopy = {
  brand: { en: "Yidu", zh: "异度" },
  tagline: { en: "Fast bilingual calculators and everyday utilities.", zh: "快速、双语、打开即用的日常计算器和实用工具。" },
  search: { en: "Search BMI, JSON, countdown, mortgage...", zh: "搜索 BMI、JSON、倒计时、房贷..." },
  noResult: { en: "No matching tools yet.", zh: "暂时没有匹配的工具。" },
  ad: { en: "Sponsored", zh: "赞助内容" },
  useTool: { en: "Use tool", zh: "使用工具" },
  related: { en: "Related tools", zh: "相关工具" },
  faq: { en: "Frequently asked questions", zh: "常见问题" },
  heroHint: { en: "Pick a tool, enter your numbers, and get a result instantly.", zh: "选择工具，输入数据，马上得到结果。" },
  faqIntro: { en: "Change the inputs and calculate again whenever your numbers change.", zh: "数据变化时，修改输入后重新计算即可。" },
  faqTip: { en: "Use related tools below when the next step needs another calculator or converter.", zh: "如果下一步需要其他计算器或换算工具，可以从下方相关工具继续。" },
  footer: { en: "Simple tools for quick everyday decisions.", zh: "为日常小决策准备的简洁工具。" },
  result: { en: "Result", zh: "结果" },
  calculate: { en: "Calculate", zh: "计算" },
  copy: { en: "Copy", zh: "复制" },
  download: { en: "Download", zh: "下载" }
};






