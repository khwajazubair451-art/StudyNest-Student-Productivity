"use strict";

// Keep all study data on the current device. No server or account is required.
const STORAGE_KEY = "studynest.v1";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDate(date);
}
function displayDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(value + "T12:00:00").toLocaleDateString(undefined, options);
}
function displayTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
function makeId() {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function sampleData() {
  return {
    sessions: [
      { id: "demo-s1", title: "Review lecture notes", subject: "Computer Science", date: dateOffset(1), time: "09:00", duration: 50, done: false },
      { id: "demo-s2", title: "Practice problem solving", subject: "Mathematics", date: dateOffset(1), time: "14:00", duration: 45, done: false },
      { id: "demo-s3", title: "Read chapter summary", subject: "English", date: dateOffset(2), time: "11:00", duration: 30, done: false }
    ],
    assignments: [
      { id: "demo-a1", title: "Web development assignment", subject: "Computer Science", date: dateOffset(2), priority: "High", notes: "Build a responsive page and review the layout.", done: false },
      { id: "demo-a2", title: "Problem set 04", subject: "Mathematics", date: dateOffset(4), priority: "Medium", notes: "Complete the practice exercises and check answers.", done: false },
      { id: "demo-a3", title: "Reading reflection", subject: "English", date: dateOffset(-1), priority: "Low", notes: "Summarize the key points from the reading.", done: true }
    ]
  };
}
let storageAvailable = true;
function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.sessions) && Array.isArray(parsed.assignments)) return parsed;
    }
    const initial = sampleData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  } catch {
    storageAvailable = false;
    return sampleData();
  }
}
let state = loadData();
let toastTimeout;
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3200);
}
function storeData(message) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageAvailable = true;
    notify(message);
  } catch {
    storageAvailable = false;
    notify(message + " Browser storage is unavailable; changes last only until the page closes.");
  }
}

// User-entered names and notes are escaped before insertion into HTML.
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function emptyState(title, detail) {
  return '<div class="empty-state"><strong>' + escapeHtml(title) + '</strong>' + escapeHtml(detail) + '</div>';
}
function sessionSort(a, b) {
  return (a.date + "T" + a.time).localeCompare(b.date + "T" + b.time);
}
function upcoming(session) {
  return !session.done && new Date(session.date + "T" + session.time).getTime() >= Date.now();
}
function actionButton(action, label, symbol, extraClass = "") {
  return '<button type="button" class="icon-button ' + extraClass + '" data-action="' + action + '" aria-label="' + escapeHtml(label) + '" title="' + escapeHtml(label) + '">' + symbol + '</button>';
}

function renderOverview() {
  $("#today-label").textContent = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
  $("#study-count").textContent = state.sessions.filter(upcoming).length;
  const completed = state.assignments.filter(item => item.done).length;
  $("#pending-count").textContent = state.assignments.length - completed;
  const percent = state.assignments.length ? Math.round(completed / state.assignments.length * 100) : 0;
  $("#progress-label").textContent = percent + "%";
  $("#progress-fill").style.width = percent + "%";
  $("#progress-track").setAttribute("aria-valuenow", percent);
  $("#progress-detail").textContent = state.assignments.length ? completed + " of " + state.assignments.length + " assignments completed" : "No assignments yet";
  const next = state.sessions.filter(upcoming).sort(sessionSort)[0];
  $("#next-title").textContent = next ? next.title : "No upcoming study sessions";
  $("#next-detail").textContent = next ? displayDate(next.date, { day: "numeric", month: "short" }) + " · " + displayTime(next.time) + " · " + next.duration + " min" : "Add a session to plan your next study block.";
}

function renderSessions() {
  const filter = $("#session-filter").value;
  const sessions = state.sessions.filter(item => filter === "all" || (filter === "done" ? item.done : upcoming(item))).sort(sessionSort);
  $("#schedule-summary").textContent = state.sessions.length + " total · " + state.sessions.filter(upcoming).length + " upcoming";
  $("#sample-note").hidden = !state.sessions.some(item => item.id.startsWith("demo-")) && !state.assignments.some(item => item.id.startsWith("demo-"));
  $("#session-list").innerHTML = sessions.length ? sessions.map(item => {
    const status = item.done ? '<span class="done-label"> · Completed</span>' : !upcoming(item) ? " · Past" : "";
    return '<div class="session-row ' + (item.done ? "is-done" : "") + '" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="session-date"><strong>' + escapeHtml(displayDate(item.date, { day: "numeric" })) + '</strong><span>' + escapeHtml(displayDate(item.date, { month: "short" })) + '</span></div>' +
      '<div class="session-info"><h4>' + escapeHtml(item.title) + '</h4><p>' + escapeHtml(item.subject) + ' · ' + escapeHtml(displayTime(item.time)) + ' · ' + Number(item.duration) + ' min' + status + '</p></div>' +
      '<div class="item-actions">' + actionButton("toggle", item.done ? "Mark session incomplete" : "Complete session", item.done ? "↶" : "✓", "complete") + actionButton("edit", "Edit session", "✎") + actionButton("delete", "Delete session", "×", "delete") + '</div></div>';
  }).join("") : emptyState("No sessions to show", filter === "all" ? "Add your first study session to get started." : "Choose another filter or add a new study session.");
}

let assignmentFilter = "all";
function renderAssignments() {
  const items = state.assignments.filter(item => assignmentFilter === "all" || (assignmentFilter === "done" ? item.done : !item.done))
    .sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date));
  $("#assignment-count").textContent = items.length + " of " + state.assignments.length + " tasks";
  $("#assignment-list").innerHTML = items.length ? items.map(item => {
    const overdue = !item.done && item.date < localDate();
    const due = overdue ? "Overdue: " : item.date === localDate() ? "Due today: " : "Due: ";
    const priority = ["high", "medium", "low"].includes(item.priority.toLowerCase()) ? item.priority.toLowerCase() : "medium";
    return '<article class="assignment-card ' + (item.done ? "is-done" : "") + '" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="assignment-top"><span class="subject-tag">' + escapeHtml(item.subject) + '</span><span class="priority ' + priority + '">' + escapeHtml(item.priority) + ' priority</span></div>' +
      '<h3 class="assignment-title">' + escapeHtml(item.title) + '</h3><p class="assignment-notes">' + escapeHtml(item.notes || "No notes added.") + '</p>' +
      '<p class="assignment-due ' + (overdue ? "overdue" : "") + '"><span aria-hidden="true">▦</span>' + due + escapeHtml(displayDate(item.date)) + '</p>' +
      '<div class="assignment-bottom"><button class="task-toggle" type="button" data-action="toggle" aria-pressed="' + item.done + '"><span class="task-checkbox" aria-hidden="true">' + (item.done ? "✓" : "") + '</span>' + (item.done ? "Completed" : "Mark complete") + '</button>' +
      '<div class="item-actions">' + actionButton("edit", "Edit assignment", "✎") + actionButton("delete", "Delete assignment", "×", "delete") + '</div></div></article>';
  }).join("") : emptyState("No assignments to show", assignmentFilter === "all" ? "Add coursework or an upcoming deadline." : "Try another filter to view your tasks.");
}
function renderAll() {
  renderOverview();
  renderSessions();
  renderAssignments();
}

// Native dialogs retain keyboard accessibility and support Escape.
const sessionDialog = $("#session-dialog");
const assignmentDialog = $("#assignment-dialog");
const sessionForm = $("#session-form");
const assignmentForm = $("#assignment-form");

function openEditor(kind, item) {
  const isSession = kind === "session";
  const form = isSession ? sessionForm : assignmentForm;
  const dialog = isSession ? sessionDialog : assignmentDialog;
  form.reset();
  for (const field of form.querySelectorAll("input,textarea")) field.setCustomValidity("");
  form.elements.id.value = item?.id || "";
  form.elements.title.value = item?.title || "";
  form.elements.subject.value = item?.subject || "";
  form.elements.date.value = item?.date || localDate();
  if (isSession) {
    form.elements.time.value = item?.time || "09:00";
    form.elements.duration.value = item?.duration || "50";
  } else {
    form.elements.priority.value = item?.priority || "Medium";
    form.elements.notes.value = item?.notes || "";
  }
  $("#" + kind + "-dialog-title").textContent = (item ? "Edit " : "Add ") + (isSession ? "study session" : "assignment");
  dialog.showModal();
  form.elements.title.focus();
}
$("#add-session").addEventListener("click", () => openEditor("session"));
$("#add-assignment").addEventListener("click", () => openEditor("assignment"));
$$("[data-close]").forEach(button => button.addEventListener("click", () => $("#" + button.dataset.close).close()));
[sessionDialog, assignmentDialog].forEach(dialog => dialog.addEventListener("click", event => {
  // Only close when the actual backdrop was clicked, not the dialog's padding.
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
}));

function validNonBlank(form, fields) {
  for (const name of fields) {
    const field = form.elements[name];
    field.setCustomValidity(field.value.trim() ? "" : "Please enter a value.");
    if (!field.reportValidity()) return false;
  }
  return true;
}
[sessionForm, assignmentForm, $("#contact-form")].forEach(form => form.addEventListener("input", event => {
  if (typeof event.target.setCustomValidity === "function") event.target.setCustomValidity("");
}));

function saveItem(event, kind) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!validNonBlank(form, ["title", "subject"])) return;
  const data = new FormData(form);
  const key = kind === "session" ? "sessions" : "assignments";
  const existing = state[key].find(item => item.id === data.get("id"));
  const item = {
    id: existing?.id || makeId(),
    title: data.get("title").trim(), subject: data.get("subject").trim(),
    date: data.get("date"), done: existing?.done || false
  };
  if (kind === "session") {
    item.time = data.get("time");
    item.duration = Number(data.get("duration"));
  } else {
    item.priority = data.get("priority");
    item.notes = data.get("notes").trim();
  }
  if (existing) state[key] = state[key].map(old => old.id === item.id ? item : old);
  else state[key].push(item);
  if (kind === "session") {
    sessionDialog.close();
    $("#session-filter").value = "all";
  } else {
    assignmentDialog.close();
    assignmentFilter = "all";
    selectFilter($$(".filter-button[data-filter]"), "filter", "all");
  }
  renderAll();
  storeData((kind === "session" ? "Study session" : "Assignment") + (existing ? " updated." : " added."));
}
sessionForm.addEventListener("submit", event => saveItem(event, "session"));
assignmentForm.addEventListener("submit", event => saveItem(event, "assignment"));
function handleItemAction(event, kind) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.closest("[data-id]").dataset.id;
  const key = kind === "session" ? "sessions" : "assignments";
  const item = state[key].find(entry => entry.id === id);
  if (!item) return;
  if (btn.dataset.action === "edit") {
    openEditor(kind, item);
    return;
  }
  if (btn.dataset.action === "delete") {
    if (!window.confirm('Delete "' + item.title + '"?')) return;
    state[key] = state[key].filter(entry => entry.id !== id);
    renderAll();
    storeData(kind === "session" ? "Study session deleted." : "Assignment deleted.");
  } else if (btn.dataset.action === "toggle") {
    item.done = !item.done;
    renderAll();
    storeData(item.done ? "Marked complete. Nice work!" : "Marked incomplete.");
    // Restore focus after the list is rebuilt, when the item is still visible.
    const replacement = $$("[data-id]").find(element => element.dataset.id === id);
    (replacement?.querySelector('[data-action="toggle"]') || $("#" + (kind === "session" ? "add-session" : "add-assignment"))).focus({ preventScroll: true });
  }
}
$("#session-list").addEventListener("click", event => handleItemAction(event, "session"));
$("#assignment-list").addEventListener("click", event => handleItemAction(event, "assignment"));
$("#session-filter").addEventListener("change", renderSessions);

function selectFilter(buttons, attribute, value) {
  buttons.forEach(button => {
    const selected = button.dataset[attribute] === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", selected);
  });
}
const taskFilters = $$(".filter-button[data-filter]");
taskFilters.forEach(button => button.addEventListener("click", () => {
  assignmentFilter = button.dataset.filter;
  selectFilter(taskFilters, "filter", assignmentFilter);
  renderAssignments();
}));

// The timer uses a real end time so background tabs do not slow it down.
let durationMinutes = 25;
let remainingSeconds = durationMinutes * 60;
let timerDeadline = null;
let timerInterval = null;
function renderTimer() {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  $("#timer").textContent = String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  $("#timer-start").textContent = timerDeadline !== null ? "Pause" : remainingSeconds === 0 ? "Start again" : remainingSeconds < durationMinutes * 60 ? "Resume" : durationMinutes === 5 ? "Start break" : "Start focus";
}
function clearTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerDeadline = null;
}
function updateTimer() {
  if (timerDeadline === null) return;
  remainingSeconds = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  if (remainingSeconds === 0) {
    clearTimer();
    $("#timer-status").textContent = durationMinutes === 5 ? "Break finished. Ready to focus again?" : "Focus session complete! Time for a break.";
    notify($("#timer-status").textContent);
  }
  renderTimer();
}
function resetTimer() {
  clearTimer();
  remainingSeconds = durationMinutes * 60;
  $("#timer-status").textContent = "Ready when you are.";
  renderTimer();
}
const timerOptions = $$(".timer-option");
timerOptions.forEach(button => button.addEventListener("click", () => {
  const nextDuration = Number(button.dataset.minutes);
  if (timerDeadline !== null && nextDuration !== durationMinutes && !window.confirm("Change duration and reset the current timer?")) return;
  if (nextDuration === durationMinutes) return;
  durationMinutes = nextDuration;
  selectFilter(timerOptions, "minutes", String(durationMinutes));
  resetTimer();
}));
$("#timer-start").addEventListener("click", () => {
  if (timerDeadline !== null) {
    updateTimer();
    clearTimer();
    if (remainingSeconds > 0) $("#timer-status").textContent = "Paused. Resume whenever you're ready.";
  } else {
    if (remainingSeconds === 0) remainingSeconds = durationMinutes * 60;
    timerDeadline = Date.now() + remainingSeconds * 1000;
    timerInterval = setInterval(updateTimer, 200);
    $("#timer-status").textContent = durationMinutes === 5 ? "Enjoy your break." : "Focus in progress. You've got this!";
  }
  renderTimer();
});
$("#timer-reset").addEventListener("click", resetTimer);
document.addEventListener("visibilitychange", updateTimer);

// Hand-picked resources are navigable, searchable and filterable.
const resources = [
  { name: "Khan Academy", initials: "KA", category: "study", description: "Lessons and practice exercises in mathematics, science, and other subjects.", url: "https://www.khanacademy.org/" },
  { name: "OpenStax", initials: "OS", category: "study", description: "Openly licensed textbooks and learning materials for a range of university subjects.", url: "https://openstax.org/" },
  { name: "freeCodeCamp", initials: "fc", category: "coding", description: "Hands-on coding lessons, projects, and practice for web development and programming.", url: "https://www.freecodecamp.org/" },
  { name: "MDN Web Docs", initials: "MDN", category: "coding", description: "Reference guides and tutorials for HTML, CSS, JavaScript, and web technologies.", url: "https://developer.mozilla.org/" },
  { name: "Google Scholar", initials: "GS", category: "research", description: "Search scholarly articles, academic papers, and publications across disciplines.", url: "https://scholar.google.com/" },
  { name: "Directory of Open Access Journals", initials: "DO", category: "research", description: "Discover open-access academic journals and research articles.", url: "https://doaj.org/" }
];
let resourceCategory = "all";
function renderResources() {
  const query = $("#resource-search").value.trim().toLowerCase();
  const shown = resources.filter(item => (resourceCategory === "all" || item.category === resourceCategory) &&
    (item.name + " " + item.description + " " + item.category).toLowerCase().includes(query));
  $("#resource-list").innerHTML = shown.length ? shown.map(item =>
    '<article class="resource-card"><div class="resource-head"><span class="resource-icon ' + item.category + '" aria-hidden="true">' + escapeHtml(item.initials) + '</span><span class="resource-category">' + item.category + '</span></div>' +
    '<h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description) + '</p><a class="resource-link" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Visit ' + escapeHtml(item.name) + ' (opens in a new tab)">Visit resource <span aria-hidden="true">↗</span></a></article>'
  ).join("") : emptyState("No matching resources", "Try a different search or category.");
}
const resourceFilters = $$("#resource-filters .filter-button");
resourceFilters.forEach(button => button.addEventListener("click", () => {
  resourceCategory = button.dataset.category;
  selectFilter(resourceFilters, "category", resourceCategory);
  renderResources();
}));
$("#resource-search").addEventListener("input", renderResources);

// Feedback is downloaded explicitly, never transmitted or silently stored.
$("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!validNonBlank(event.currentTarget, ["name", "message"])) return;
  const data = new FormData(event.currentTarget);
  const content = ["StudyNest feedback", "Name: " + data.get("name").trim(), "Email: " + data.get("email").trim(), "", data.get("message").trim()].join("\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "studynest-feedback.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  $("#contact-status").textContent = "Your feedback draft is ready. Check your downloads; no message was sent.";
});

// Responsive navigation and current-section indicator.
const nav = $("#nav-links");
const navToggle = $("#nav-toggle");
const navLinks = $$(".nav-link");
function closeNav() {
  nav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
}
navToggle.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", opened);
  navToggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
});
navLinks.forEach(link => link.addEventListener("click", closeNav));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    closeNav();
    navToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".nav-bar")) closeNav();
});
window.matchMedia("(min-width: 761px)").addEventListener("change", event => {
  if (event.matches) closeNav();
});
function highlightSection() {
  const sections = navLinks.map(link => document.querySelector(link.getAttribute("href")));
  const marker = $(".site-header").offsetHeight + 100;
  let active = sections[0];
  for (const section of sections) if (section.getBoundingClientRect().top <= marker) active = section;
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = sections[sections.length - 1];
  navLinks.forEach(link => {
    const current = link.getAttribute("href") === "#" + active.id;
    link.classList.toggle("active", current);
    if (current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
let scheduled = false;
window.addEventListener("scroll", () => {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(() => { highlightSection(); scheduled = false; });
  }
}, { passive: true });
window.addEventListener("resize", highlightSection);
renderAll();
renderResources();
renderTimer();
highlightSection();
if (!storageAvailable) notify("Browser storage is unavailable. Changes will not persist after a reload.");

