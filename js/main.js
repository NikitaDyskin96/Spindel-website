/* =========================================================
   SITE SETTINGS: edit these before going live
   ========================================================= */
const CONFIG = {
  // Your public contact email (shown on the page and used as form fallback).
  email: "simon@simonsayslearngerman.ch",

  // Form backend. Create a free form at https://formspree.io (or Web3Forms, Getform…)
  // and paste the endpoint here, e.g. "https://formspree.io/f/abcdwxyz".
  // If left empty, the form opens the visitor's email app with the message pre-filled.
  formEndpoint: "https://formspree.io/f/xwlbbgva",

};

(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const I18N = window.I18N || {};
  const SUPPORTED = ["en", "de", "ru"];

  /* ---------- Contact email ---------- */
  $$("[data-contact-email]").forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });
  $$("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- i18n ---------- */
  // Capture the English originals from the HTML once.
  const original = { text: new Map(), ph: new Map(), alt: new Map() };
  $$("[data-i18n]").forEach(el => original.text.set(el, el.innerHTML));
  $$("[data-i18n-ph]").forEach(el => original.ph.set(el, el.getAttribute("placeholder")));
  $$("[data-i18n-alt]").forEach(el => original.alt.set(el, el.getAttribute("alt")));

  let currentLang = "en";
  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en && I18N.en[key]) || "";
  }

  function applyLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = "en";
    currentLang = lang;
    const dict = I18N[lang] || {};
    const useOriginal = lang === "en";

    $$("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      const val = useOriginal ? original.text.get(el) : dict[key];
      if (val != null) el.innerHTML = val;
    });
    $$("[data-i18n-ph]").forEach(el => {
      const val = useOriginal ? original.ph.get(el) : dict[el.getAttribute("data-i18n-ph")];
      if (val != null) el.setAttribute("placeholder", val);
    });
    $$("[data-i18n-alt]").forEach(el => {
      const val = useOriginal ? original.alt.get(el) : dict[el.getAttribute("data-i18n-alt")];
      if (val != null) el.setAttribute("alt", val);
    });

    document.documentElement.lang = lang;
    const meta = I18N.meta && I18N.meta[lang];
    if (meta) {
      document.title = meta.title;
      const d = $('meta[name="description"]');
      if (d) d.setAttribute("content", meta.description);
    }
    $$(".lang-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("lang", lang); } catch (e) { /* storage unavailable */ }
  }

  function initialLang() {
    const param = new URLSearchParams(location.search).get("lang");
    if (param && SUPPORTED.includes(param)) return param;
    try {
      const saved = localStorage.getItem("lang");
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (e) { /* ignore */ }
    return "en"; // default: English for international expats
  }

  $$(".lang-switch button").forEach(btn => btn.addEventListener("click", () => {
    applyLang(btn.dataset.lang);
    // Keep the URL shareable per language (also matches the hreflang links)
    const url = new URL(location.href);
    if (btn.dataset.lang === "en") url.searchParams.delete("lang"); else url.searchParams.set("lang", btn.dataset.lang);
    history.replaceState(null, "", url);
  }));
  const startLang = initialLang();
  if (startLang !== "en") applyLang(startLang);

  /* ---------- Header: scroll state, mobile menu, active link ---------- */
  const header = $(".site-header");
  const nav = $("#main-nav");
  const toggle = $(".nav-toggle");
  const mobileCta = $(".mobile-cta");
  const hero = $(".hero");
  const book = $("#book");

  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  toggle.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$("#main-nav a").forEach(a => a.addEventListener("click", closeMenu));

  // Show the mobile CTA once the hero is out of view, hide it on the booking section
  if ("IntersectionObserver" in window && mobileCta) {
    let heroVisible = true, bookVisible = false;
    const update = () => mobileCta.classList.toggle("show", !heroVisible && !bookVisible);
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(([e]) => { bookVisible = e.isIntersecting; update(); }, { threshold: 0.05 }).observe(book);
  }

  // Highlight nav link for the section in view
  const navLinks = $$('.main-nav ul a');
  if ("IntersectionObserver" in window) {
    const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("visible"));
  }

  /* ---------- Pre-select format from CTA buttons ---------- */
  $$("[data-format]").forEach(btn => btn.addEventListener("click", () => {
    const sel = $("#f-format");
    if (sel) sel.value = btn.dataset.format === "group" ? "Zurich Conversation Class" : "Online 1-on-1";
  }));

  /* ---------- Lightbox ---------- */
  let lastFocus = null;
  function openModal(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    const close = $(".modal-close", el);
    if (close) close.focus();
  }
  function closeModal(el) {
    el.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }


  const lightbox = $("#lightbox");
  const lbImg = $("img", lightbox);
  $$("[data-lightbox]").forEach(btn => btn.addEventListener("click", () => {
    const img = $("img", btn);
    lbImg.src = btn.dataset.lightbox;
    lbImg.alt = img ? img.alt : "";
    openModal(lightbox);
  }));
  lightbox.addEventListener("click", e => { if (e.target === lightbox) closeModal(lightbox); });

  $$("[data-close]").forEach(el => el.addEventListener("click", () => closeModal(el.closest(".modal, .lightbox"))));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!lightbox.hidden) closeModal(lightbox);
    if (nav.classList.contains("open")) closeMenu();
  });

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  const status = $(".form-status", form);
  const submitBtn = $('button[type="submit"]', form);
  const f = form.elements;

  function setStatus(msg, cls) {
    status.textContent = msg;
    status.className = "form-status" + (cls ? " " + cls : "");
  }

  function validate() {
    let ok = true;
    $$("[required]", form).forEach(el => {
      const valid = el.type === "checkbox" ? el.checked : el.checkValidity() && el.value.trim() !== "";
      const target = el.type === "checkbox" ? el.closest(".consent") : el;
      target.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    return ok;
  }
  form.addEventListener("input", e => {
    const el = e.target;
    if (el.type === "checkbox") el.closest(".consent").classList.remove("invalid");
    else el.classList.remove("invalid");
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.website.value) return; // honeypot filled → bot
    if (!validate()) {
      setStatus(t("form.invalid"), "err");
      const firstInvalid = $(".invalid input, input.invalid, select.invalid", form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const data = {
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      native_language: f.native_language.value,
      format: f.format.value,
      goal: f.goal.value,
      message: f.message.value.trim(),
      site_language: currentLang
    };

    if (!CONFIG.formEndpoint) {
      // Fallback: open the visitor's email client with everything filled in.
      const subject = `Free intro call request – ${data.name}`;
      const body =
        `Name: ${data.name}\nEmail: ${data.email}\nNative language: ${data.native_language}\n` +
        `Preferred format: ${data.format}\nGoal: ${data.goal || "-"}\n\n${data.message}`;
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus(t("form.mailto"), "ok");
      return;
    }

    submitBtn.disabled = true;
    setStatus(t("form.sending"));
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ ...data, _subject: `Free intro call request – ${data.name}`, _replyto: data.email })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      form.reset();
      setStatus(t("form.ok"), "ok");
    } catch (err) {
      setStatus(t("form.err") + " " + CONFIG.email, "err");
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
