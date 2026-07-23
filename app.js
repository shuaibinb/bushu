const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceText = document.querySelector("#sourceText");
const translatedText = document.querySelector("#translatedText");
const translateButton = document.querySelector("#translateButton");
const swapButton = document.querySelector("#swapButton");
const clearButton = document.querySelector("#clearButton");
const copyButton = document.querySelector("#copyButton");
const speakButton = document.querySelector("#speakButton");
const message = document.querySelector("#message");
const serviceStatus = document.querySelector("#serviceStatus");

const languages = [
  { code: "en", name: "英语" },
  { code: "zh-CN", name: "中文简体" },
  { code: "zh-TW", name: "中文繁体" },
  { code: "ja", name: "日语" },
  { code: "ko", name: "韩语" },
  { code: "fr", name: "法语" },
  { code: "de", name: "德语" },
  { code: "es", name: "西班牙语" },
  { code: "ru", name: "俄语" },
  { code: "ar", name: "阿拉伯语" },
  { code: "pt", name: "葡萄牙语" },
  { code: "it", name: "意大利语" },
  { code: "th", name: "泰语" },
  { code: "vi", name: "越南语" }
];

const languageNames = Object.fromEntries(languages.map((language) => [language.code, language.name]));

const speechLanguageCodes = {
  en: "en-US",
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  ja: "ja-JP",
  ko: "ko-KR",
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  ru: "ru-RU",
  ar: "ar-SA",
  pt: "pt-PT",
  it: "it-IT",
  th: "th-TH",
  vi: "vi-VN"
};

const offlinePhraseBook = [
  {
    en: "hello",
    "zh-CN": "你好",
    "zh-TW": "你好",
    ja: "こんにちは",
    ko: "안녕하세요",
    fr: "bonjour",
    de: "hallo",
    es: "hola",
    ru: "привет",
    ar: "مرحبا",
    pt: "olá",
    it: "ciao",
    th: "สวัสดี",
    vi: "xin chào"
  },
  {
    en: "thank you",
    "zh-CN": "谢谢",
    "zh-TW": "謝謝",
    ja: "ありがとう",
    ko: "감사합니다",
    fr: "merci",
    de: "danke",
    es: "gracias",
    ru: "спасибо",
    ar: "شكرا",
    pt: "obrigado",
    it: "grazie",
    th: "ขอบคุณ",
    vi: "cảm ơn"
  },
  {
    en: "goodbye",
    "zh-CN": "再见",
    "zh-TW": "再見",
    ja: "さようなら",
    ko: "안녕히 가세요",
    fr: "au revoir",
    de: "auf wiedersehen",
    es: "adiós",
    ru: "до свидания",
    ar: "وداعا",
    pt: "adeus",
    it: "arrivederci",
    th: "ลาก่อน",
    vi: "tạm biệt"
  }
];

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function setOnlineStatus(isOnline) {
  serviceStatus.textContent = isOnline ? "在线翻译" : "离线兜底";
  serviceStatus.classList.toggle("warning", !isOnline);
}

function getApiLanguage(language) {
  return language;
}

function preventSameLanguage() {
  if (sourceLanguage.value === targetLanguage.value) {
    targetLanguage.value = sourceLanguage.value.startsWith("zh") ? "en" : "zh-CN";
  }
}

function getOfflineTranslation(text, source, target) {
  if (source === "zh-CN" && target === "zh-TW") {
    return text
      .replaceAll("电脑", "電腦")
      .replaceAll("软件", "軟體")
      .replaceAll("语言", "語言")
      .replaceAll("学习", "學習")
      .replaceAll("翻译", "翻譯");
  }

  if (source === "zh-TW" && target === "zh-CN") {
    return text
      .replaceAll("電腦", "电脑")
      .replaceAll("軟體", "软件")
      .replaceAll("語言", "语言")
      .replaceAll("學習", "学习")
      .replaceAll("翻譯", "翻译");
  }

  const normalizedText = text.trim().toLocaleLowerCase();
  const phrase = offlinePhraseBook.find((entry) => {
    const sourceText = entry[source];
    return sourceText && sourceText.toLocaleLowerCase() === normalizedText;
  });

  return phrase?.[target] || "";
}

function populateLanguageSelects() {
  const createOptions = () => languages
    .map((language) => `<option value="${language.code}">${language.name}</option>`)
    .join("");

  sourceLanguage.innerHTML = createOptions();
  targetLanguage.innerHTML = createOptions();
  sourceLanguage.value = "en";
  targetLanguage.value = "zh-CN";
}

async function translateWithGoogle(text, source, target) {
  const sourceCode = getApiLanguage(source);
  const targetCode = getApiLanguage(target);
  const endpoint = new URL("https://translate.googleapis.com/translate_a/single");
  endpoint.searchParams.set("client", "gtx");
  endpoint.searchParams.set("sl", sourceCode);
  endpoint.searchParams.set("tl", targetCode);
  endpoint.searchParams.set("dt", "t");
  endpoint.searchParams.set("q", text);

  const response = await fetch(endpoint.toString());

  if (!response.ok) {
    throw new Error("Google 翻译服务暂时不可用");
  }

  const data = await response.json();
  const translated = data?.[0]?.map((item) => item?.[0]).filter(Boolean).join("");

  if (!translated) {
    throw new Error("没有获得有效译文");
  }

  return translated;
}

async function translateWithMyMemory(text, source, target) {
  const sourceCode = getApiLanguage(source);
  const targetCode = getApiLanguage(target);
  const endpoint = new URL("https://api.mymemory.translated.net/get");
  endpoint.searchParams.set("q", text);
  endpoint.searchParams.set("langpair", `${sourceCode}|${targetCode}`);

  const response = await fetch(endpoint.toString());

  if (!response.ok) {
    throw new Error("翻译服务暂时不可用");
  }

  const data = await response.json();
  const translated = data?.responseData?.translatedText;

  if (!translated || data?.responseStatus >= 400) {
    throw new Error(data?.responseDetails || "没有获得有效译文");
  }

  return translated;
}

async function translateOnline(text, source, target) {
  try {
    return await translateWithGoogle(text, source, target);
  } catch {
    return translateWithMyMemory(text, source, target);
  }
}

async function handleTranslate() {
  preventSameLanguage();

  const text = sourceText.value.trim();
  const source = sourceLanguage.value;
  const target = targetLanguage.value;

  if (!text) {
    translatedText.value = "";
    setMessage("请输入要翻译的内容。", true);
    return;
  }

  translateButton.disabled = true;
  translateButton.textContent = "翻译中...";
  setMessage(`正在从${languageNames[source]}翻译成${languageNames[target]}。`);

  try {
    const result = await translateOnline(text, source, target);
    translatedText.value = result;
    setOnlineStatus(true);
    setMessage("翻译完成。");
  } catch (error) {
    const fallback = getOfflineTranslation(text, source, target);
    setOnlineStatus(false);

    if (fallback) {
      translatedText.value = fallback;
      setMessage("在线服务不可用，已使用内置常用词翻译。");
    } else {
      translatedText.value = "";
      setMessage(`在线服务不可用：${error.message}。`, true);
    }
  } finally {
    translateButton.disabled = false;
    translateButton.textContent = "翻译";
  }
}

function handleSwap() {
  const nextSource = targetLanguage.value;
  const nextTarget = sourceLanguage.value;
  const hasTranslatedText = translatedText.value.trim().length > 0;
  const nextInput = hasTranslatedText ? translatedText.value : sourceText.value;
  const nextOutput = hasTranslatedText ? sourceText.value : "";

  sourceLanguage.value = nextSource;
  targetLanguage.value = nextTarget;
  sourceText.value = nextInput;
  translatedText.value = nextOutput;
  setMessage(`已切换为${languageNames[nextSource]}到${languageNames[nextTarget]}。`);
}

async function handleCopy() {
  const text = translatedText.value.trim();

  if (!text) {
    setMessage("没有可复制的译文。", true);
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    setMessage("译文已复制。");
  } catch {
    translatedText.select();
    document.execCommand("copy");
    setMessage("译文已复制。");
  }
}

function getBestVoice(languageCode) {
  const voices = window.speechSynthesis.getVoices();
  const normalizedLanguage = languageCode.toLocaleLowerCase();
  const languagePrefix = normalizedLanguage.split("-")[0];

  return voices.find((voice) => voice.lang.toLocaleLowerCase() === normalizedLanguage)
    || voices.find((voice) => voice.lang.toLocaleLowerCase().startsWith(`${languagePrefix}-`))
    || null;
}

function handleSpeak() {
  const text = translatedText.value.trim();

  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    setMessage("当前浏览器不支持语音朗读。", true);
    return;
  }

  if (!text) {
    setMessage("请先翻译，再朗读译文。", true);
    return;
  }

  const speechLanguage = speechLanguageCodes[targetLanguage.value] || targetLanguage.value;
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getBestVoice(speechLanguage);

  window.speechSynthesis.cancel();
  utterance.lang = speechLanguage;
  utterance.rate = 0.92;
  utterance.pitch = 1;

  if (voice) {
    utterance.voice = voice;
  }

  speakButton.disabled = true;
  speakButton.textContent = "朗读中...";
  setMessage(`正在朗读${languageNames[targetLanguage.value]}译文。`);

  utterance.onend = () => {
    speakButton.disabled = false;
    speakButton.textContent = "跟读译文";
    setMessage("朗读完成。");
  };

  utterance.onerror = () => {
    speakButton.disabled = false;
    speakButton.textContent = "跟读译文";
    setMessage("朗读失败，请检查浏览器语音设置。", true);
  };

  window.speechSynthesis.speak(utterance);
}

function handleClear() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  sourceText.value = "";
  translatedText.value = "";
  setMessage("");
  sourceText.focus();
}

sourceLanguage.addEventListener("change", preventSameLanguage);
targetLanguage.addEventListener("change", preventSameLanguage);
translateButton.addEventListener("click", handleTranslate);
swapButton.addEventListener("click", handleSwap);
clearButton.addEventListener("click", handleClear);
copyButton.addEventListener("click", handleCopy);
speakButton.addEventListener("click", handleSpeak);
sourceText.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    handleTranslate();
  }
});

populateLanguageSelects();
if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
setMessage("输入文本后点击翻译，也可以按 Ctrl + Enter。");
