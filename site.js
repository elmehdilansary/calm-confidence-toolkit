"use strict";
const config = window.toolkitConfig;
const price = new Intl.NumberFormat("en-US", {style: "currency", currency: config.currency}).format(config.price);
document.querySelectorAll(".price").forEach(element => { element.textContent = price; });

const offer = document.querySelector("#offer");
const faq = document.querySelector(".faq");
if (config.checkoutUrl) {
  const checkout = new URL(config.checkoutUrl);
  if (checkout.protocol === "https:") {
    const inbound = new URLSearchParams(window.location.search);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      if (inbound.has(key) && !checkout.searchParams.has(key)) checkout.searchParams.set(key, inbound.get(key));
    }
    document.querySelectorAll("[data-checkout]").forEach(link => {
      link.href = checkout.href;
    });
    if (config.deliveryText) {
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      const paragraph = document.createElement("p");
      summary.textContent = "How will I receive the toolkit?";
      paragraph.textContent = config.deliveryText;
      details.append(summary, paragraph);
      faq.append(details);
    }
  }
}
if (config.supportEmail) {
  const support = document.querySelector("[data-support]");
  support.querySelector("[data-email]").href = "mailto:" + config.supportEmail;
  support.hidden = false;
}
if (config.refundPolicy) {
  const refund = document.querySelector("[data-refund]");
  refund.querySelector("p").textContent = config.refundPolicy;
  refund.hidden = false;
}
for (const [label, url] of [["Privacy policy", config.privacyUrl], ["Terms of service", config.termsUrl]]) {
  if (url && new URL(url).protocol === "https:") {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    document.querySelector(".footer-row").append(link);
  }
}
if (config.canonicalUrl) {
  const link = document.createElement("link");
  link.rel = "canonical";
  link.href = config.canonicalUrl;
  document.head.append(link);
}

const feedback = {
  a: "This may ease the tension in the moment, but it can leave your idea unfinished. If you still want to contribute, name the point you’d like to finish.",
  b: "This protects your chance to speak, while making space for the other person to respond. Keep your tone steady and finish the point briefly.",
  c: "This makes your frustration clear. Focusing on what you need now, such as a moment to finish, can make the request easier to hear.",
};
const responseButtons = [...document.querySelectorAll("[data-reply]")];
responseButtons.forEach(button => {
  button.addEventListener("click", () => {
    responseButtons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
    const result = document.querySelector("#feedback");
    result.textContent = feedback[button.dataset.reply];
    result.classList.remove("change");
    requestAnimationFrame(() => result.classList.add("change"));
  });
});

const gallery = [
  "Conversation script · Prioritize an extra assignment",
  "Confidence guide · Confidence you can observe",
  "Daily workbook · Starting self-assessment",
  "Quick reference · Say no",
  "Practice exercise · A dry reply",
  "The Calm Confidence Toolkit · Start Here cover",
];
const dialog = document.querySelector("#lightbox");
let pageIndex = 0;
let pageTrigger;
function showPage(index) {
  pageIndex = (index + gallery.length) % gallery.length;
  document.querySelector("#lightbox-title").textContent = gallery[pageIndex];
  const image = document.querySelector("#lightbox-image");
  image.src = "page-" + (pageIndex + 1) + ".webp";
  image.alt = "Actual toolkit PDF page: " + gallery[pageIndex];
  document.querySelector("#page-count").textContent = (pageIndex + 1) + " / " + gallery.length;
  dialog.querySelector(".lightbox-page").scrollTop = 0;
}
document.querySelectorAll("[data-gallery]").forEach(button => {
  button.addEventListener("click", () => {
    pageTrigger = button;
    showPage(Number(button.dataset.gallery));
    dialog.showModal();
    document.querySelector("#close-view").focus();
  });
});
document.querySelector("#close-view").addEventListener("click", () => dialog.close());
document.querySelector("#previous-page").addEventListener("click", () => showPage(pageIndex - 1));
document.querySelector("#next-page").addEventListener("click", () => showPage(pageIndex + 1));
dialog.addEventListener("close", () => pageTrigger?.focus());
dialog.addEventListener("click", event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPage(pageIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

const mobileBuy = document.querySelector("#mobile-buy");
const heroActions = document.querySelector("#hero-actions");
const updateBar = () => {
  const position = offer.getBoundingClientRect();
  mobileBuy.hidden = !(heroActions.getBoundingClientRect().bottom < 0 && (position.top >= innerHeight || position.bottom < 0));
};
const observer = new IntersectionObserver(updateBar);
observer.observe(offer);
observer.observe(heroActions);
window.addEventListener("resize", updateBar, {passive: true});
updateBar();

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: 0.12});
  document.querySelectorAll("[data-reveal]").forEach(element => reveal.observe(element));
}
