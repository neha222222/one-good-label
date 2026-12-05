import { dayKey, dayNumber, pointsPerTask, tally } from "./progress.mjs";

const copy = {
  en: {
    language: "हिन्दी", languageLabel: "Read in Hindi", title: "One message. One label.",
    description: "Read a short message and choose the label that best describes it.",
    taskTitle: "Today's task", question: "What is this message doing?",
    options: ["Making a request", "Asking a question", "Sharing an update"],
    submit: "Check answer", points: "Total points", streak: "Day streak", progress: "Your progress",
    retry: "Try again.", awarded: `Correct! You earned ${pointsPerTask} points.`, done: "Today's task is complete.",
    next: "A new message arrives at midnight IST.", reward: `+${pointsPerTask} points`, earned: `${pointsPerTask} points earned`,
    saved: "Progress is saved on this device. Points have no cash value.",
    unsaved: "Browser storage is unavailable. Progress will reset when you close this page.",
  },
  hi: {
    language: "English", languageLabel: "अंग्रेज़ी में पढ़ें", title: "एक संदेश, एक लेबल।",
    description: "छोटा संदेश पढ़ें और उसका सही लेबल चुनें।",
    taskTitle: "आज का काम", question: "यह संदेश किसलिए भेजा गया है?",
    options: ["अनुरोध", "सवाल", "नई जानकारी"],
    submit: "जवाब जाँचें", points: "कुल अंक", streak: "लगातार दिन", progress: "आपकी प्रगति",
    retry: "फिर से कोशिश करें।", awarded: `सही! आपको ${pointsPerTask} अंक मिले।`, done: "आज का काम पूरा हुआ।",
    next: "रात 12 बजे (IST) नया संदेश आएगा।", reward: `+${pointsPerTask} अंक`, earned: `${pointsPerTask} अंक मिले`,
    saved: "प्रगति इस डिवाइस पर रहती है। अंकों की कोई नकद कीमत नहीं है।",
    unsaved: "ब्राउज़र डेटा नहीं सहेज पा रहा है। पेज बंद करने पर प्रगति मिट जाएगी।",
  },
};

const deck = [
  { answer: 0, en: ["Please leave the parcel by the door.", "Look for an action someone wants you to take."],
    hi: ["कृपया पार्सल दरवाज़े के पास रख दें।", "देखें कि क्या कोई आपसे कुछ करने को कह रहा है।"] },
  { answer: 1, en: ["What time does the library close?", "The sender wants a specific piece of information."],
    hi: ["पुस्तकालय कितने बजे बंद होता है?", "भेजने वाला कोई जानकारी जानना चाहता है।"] },
  { answer: 2, en: ["The 8 a.m. train is running ten minutes late.", "The sender is letting you know what changed."],
    hi: ["सुबह 8 बजे की ट्रेन दस मिनट देर से चल रही है।", "भेजने वाला आपको बदलाव की जानकारी दे रहा है।"] },
  { answer: 0, en: ["Please send me the receipt by Friday.", "The sender wants someone to do something."],
    hi: ["कृपया शुक्रवार तक मुझे रसीद भेज दें।", "भेजने वाला किसी से कुछ करने को कह रहा है।"] },
  { answer: 1, en: ["Where is the nearest bus stop?", "The sender is looking for a location."],
    hi: ["सबसे नज़दीकी बस स्टॉप कहाँ है?", "भेजने वाला किसी जगह का पता पूछ रहा है।"] },
  { answer: 2, en: ["The office will be closed on Monday.", "The message gives information without asking for anything."],
    hi: ["सोमवार को दफ़्तर बंद रहेगा।", "संदेश कुछ माँगे बिना जानकारी दे रहा है।"] },
  { answer: 0, en: ["Please water the plants before you leave.", "The message asks someone to take an action."],
    hi: ["जाने से पहले पौधों में पानी डाल दें।", "संदेश किसी से कुछ करने को कह रहा है।"] },
  { answer: 1, en: ["How much does a day pass cost?", "The sender is asking for a price."],
    hi: ["एक दिन के पास की कीमत कितनी है?", "भेजने वाला कीमत पूछ रहा है।"] },
  { answer: 2, en: ["The meeting has moved to Room 3.", "The sender is sharing a change in plans."],
    hi: ["बैठक अब कमरा 3 में होगी।", "भेजने वाला योजना में बदलाव की जानकारी दे रहा है।"] },
];

const prefix = "one-good-label:day:";
const volatile = new Set();
let storageAvailable = true;
let language = "en";
let activeDay = dayKey();
let selected = null;
let feedbackState = "";

const refs = Object.fromEntries(
  [...document.querySelectorAll("[id]")].map((element) => [element.id, element]),
);

try {
  if (localStorage.getItem("one-good-label:language") === "hi") language = "hi";
} catch {
  storageAvailable = false;
}

function completions() {
  const days = new Set(volatile);
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix) && localStorage.getItem(key) === "1") {
        days.add(key.slice(prefix.length));
      }
    }
  } catch {
    storageAvailable = false;
  }
  return days;
}

function taskFor(key) {
  return deck[dayNumber(key) % deck.length];
}

function render() {
  const strings = copy[language];
  const progress = tally(completions(), activeDay);
  const task = taskFor(activeDay);
  document.documentElement.lang = language;
  refs.language.textContent = strings.language;
  refs.language.lang = language === "en" ? "hi" : "en";
  refs.language.setAttribute("aria-label", strings.languageLabel);
  refs.date.textContent = new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "full", timeZone: "Asia/Kolkata",
  }).format(new Date(activeDay + "T00:00:00Z"));
  refs.title.textContent = strings.title;
  refs.description.textContent = strings.description;
  refs["task-title"].textContent = strings.taskTitle;
  refs["reward-badge"].textContent = progress.completeToday ? strings.earned : strings.reward;
  refs.prompt.textContent = task[language][0];
  refs.legend.textContent = strings.question;
  refs.submit.textContent = strings.submit;
  refs.submit.disabled = selected === null;
  refs["answer-form"].hidden = progress.completeToday;
  refs.choices.replaceChildren(...strings.options.map((label, index) => {
    const wrapper = document.createElement("label");
    const input = document.createElement("input");
    const text = document.createElement("span");
    wrapper.className = "choice";
    input.type = "radio";
    input.name = "answer";
    input.value = String(index);
    input.checked = selected === index;
    text.textContent = label;
    wrapper.append(input, text);
    return wrapper;
  }));
  refs.feedback.dataset.state = progress.completeToday ? "complete" : feedbackState;
  refs.feedback.textContent = progress.completeToday
    ? (feedbackState === "earned" ? strings.awarded : strings.done)
    : feedbackState === "retry" ? strings.retry + " " + task[language][1] : "";
  refs["return-note"].hidden = !progress.completeToday;
  refs["return-note"].textContent = strings.next;
  refs["progress-title"].textContent = strings.progress;
  refs["points-label"].textContent = strings.points;
  refs["streak-label"].textContent = strings.streak;
  refs.points.textContent = progress.points;
  refs.streak.textContent = progress.streak;
  refs["storage-note"].textContent = storageAvailable ? strings.saved : strings.unsaved;
}

function refreshDate() {
  const current = dayKey();
  if (current === activeDay) return false;
  activeDay = current;
  selected = null;
  feedbackState = "";
  render();
  return true;
}

refs.language.addEventListener("click", () => {
  language = language === "en" ? "hi" : "en";
  try {
    localStorage.setItem("one-good-label:language", language);
  } catch {
    storageAvailable = false;
  }
  render();
});

refs.choices.addEventListener("change", (event) => {
  selected = Number(event.target.value);
  refs.submit.disabled = false;
});

refs["answer-form"].addEventListener("submit", (event) => {
  event.preventDefault();
  if (refreshDate() || selected === null || completions().has(activeDay)) return;
  if (selected !== taskFor(activeDay).answer) {
    feedbackState = "retry";
    refs.feedback.textContent = copy[language].retry + " " + taskFor(activeDay)[language][1];
    refs.feedback.dataset.state = feedbackState;
    return;
  }
  // A date key is the award. Repeats and concurrent tabs cannot add duplicate points.
  volatile.add(activeDay);
  try {
    localStorage.setItem(prefix + activeDay, "1");
  } catch {
    storageAvailable = false;
  }
  feedbackState = "earned";
  render();
  refs.feedback.focus({ preventScroll: true });
});

window.addEventListener("storage", (event) => {
  if (event.key === null || event.key.startsWith(prefix)) render();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshDate();
});
setInterval(refreshDate, 30_000);
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
