const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
  const themeLabel = themeToggle.querySelector(".theme-toggle-label");
  const root = document.documentElement;

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
  };

  let savedTheme = "light";
  try {
    savedTheme = window.localStorage.getItem("portfolio-theme") || "light";
  } catch (error) {
    console.error("Could not read the saved theme preference.", error);
  }
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      window.localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  });
}

// Keep each photo placeholder visible until its image is available.
document.querySelectorAll(".photo-frame").forEach((frame) => {
  const image = frame.querySelector("img");
  const placeholder = frame.querySelector(".photo-placeholder");

  if (!image || !placeholder) return;

  const showImage = () => {
    placeholder.hidden = true;
    image.hidden = false;
  };

  const showPlaceholder = () => {
    image.hidden = true;
    placeholder.hidden = false;
  };

  image.addEventListener("load", showImage);
  image.addEventListener("error", showPlaceholder);

  // A local image may load before this script starts, so check it once too.
  if (image.complete) {
    image.naturalWidth > 0 ? showImage() : showPlaceholder();
  }
});

document.querySelectorAll("[data-magnetic-gallery]").forEach((gallery) => {
  const rail = gallery.querySelector("[data-magnetic-rail]");
  const backdrop = gallery.querySelector("[data-gallery-backdrop]");
  const cards = Array.from(gallery.querySelectorAll(".magnetic-card"));
  if (!rail || !backdrop || cards.length === 0) return;

  let selectedCard = null;
  const galleryStyles = window.getComputedStyle(gallery);
  const collapsedWidth = Number.parseFloat(galleryStyles.getPropertyValue("--collapsed-width"));
  const collapsedHeight = Number.parseFloat(galleryStyles.getPropertyValue("--collapsed-height"));
  const hoverWidth = Number.parseFloat(galleryStyles.getPropertyValue("--hover-width"));
  const hoverHeight = Number.parseFloat(galleryStyles.getPropertyValue("--hover-height"));
  const magneticRange = Number.parseFloat(galleryStyles.getPropertyValue("--magnetic-range"));

  const resetCards = () => {
    cards.forEach((card) => {
      if (card !== selectedCard) {
        card.style.removeProperty("width");
        card.style.removeProperty("height");
        card.style.removeProperty("flex-basis");
      }
    });
    rail.style.removeProperty("justify-content");
    rail.style.removeProperty("padding-left");
  };

  const closeSelectedCard = () => {
    if (!selectedCard) return;
    const button = selectedCard.querySelector(".magnetic-card-button");
    selectedCard.classList.remove("is-selected");
    if (button) button.setAttribute("aria-expanded", "false");
    cards.forEach((card) => card.classList.remove("is-dimmed"));
    selectedCard.style.removeProperty("width");
    selectedCard.style.removeProperty("height");
    selectedCard.style.removeProperty("flex-basis");
    selectedCard = null;
    gallery.classList.remove("is-open");
    backdrop.hidden = true;
    document.body.classList.remove("gallery-expanded");
    resetCards();
  };

  rail.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || selectedCard || window.matchMedia("(max-width: 760px)").matches) return;

    const rect = rail.getBoundingClientRect();
    const gap = Number.parseFloat(window.getComputedStyle(rail).gap) || 0;
    const totalWidth = cards.length * collapsedWidth + (cards.length - 1) * gap;
    const startX = Math.max(0, (rail.clientWidth - totalWidth) / 2);
    const pointerX = event.clientX - rect.left + rail.scrollLeft;
    rail.style.justifyContent = "flex-start";
    rail.style.paddingLeft = `${startX}px`;

    cards.forEach((card, index) => {
      const center = startX + index * (collapsedWidth + gap) + collapsedWidth / 2;
      const ratio = Math.max(0, 1 - Math.abs(pointerX - center) / magneticRange);
      const factor = ratio * ratio * (3 - 2 * ratio);
      const width = collapsedWidth + (hoverWidth - collapsedWidth) * factor;
      card.style.width = `${width}px`;
      card.style.height = `${collapsedHeight + (hoverHeight - collapsedHeight) * factor}px`;
      card.style.flexBasis = `${width}px`;
    });
  });

  rail.addEventListener("pointerleave", resetCards);
  backdrop.addEventListener("click", closeSelectedCard);

  cards.forEach((card) => {
    const button = card.querySelector(".magnetic-card-button");
    if (!button) return;

    button.addEventListener("click", () => {
      if (selectedCard === card) {
        closeSelectedCard();
        return;
      }

      closeSelectedCard();
      resetCards();
      selectedCard = card;
      const openSize = Math.max(
        180,
        Math.min(440, window.innerWidth - 40, window.innerHeight * 0.62)
      );
      selectedCard.style.width = `${openSize}px`;
      selectedCard.style.height = `${openSize}px`;
      selectedCard.classList.add("is-selected");
      button.setAttribute("aria-expanded", "true");
      cards.forEach((otherCard) => {
        if (otherCard !== selectedCard) otherCard.classList.add("is-dimmed");
      });
      gallery.classList.add("is-open");
      backdrop.hidden = false;
      document.body.classList.add("gallery-expanded");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSelectedCard();
  });
});

// Leave everything still when reduced motion is enabled.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const gsapInstance = window.gsap;
const scrollTriggerPlugin = window.ScrollTrigger;

const typewriterText = document.querySelector(".typewriter-text");
if (typewriterText && !motionPreference.matches) {
  const fullText = typewriterText.textContent || "";
  let index = 0;
  typewriterText.textContent = "";

  const typeNextCharacter = () => {
    index += 1;
    typewriterText.textContent = fullText.slice(0, index);

    if (index < fullText.length) {
      window.setTimeout(typeNextCharacter, 22);
    }
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        typeNextCharacter();
      }
    }, { threshold: 0.1 });
    observer.observe(typewriterText);
  } else {
    typeNextCharacter();
  }
}

// GSAP is optional, so the page keeps all content if a CDN file is unavailable.
if (!motionPreference.matches && gsapInstance && scrollTriggerPlugin) {
  gsapInstance.registerPlugin(scrollTriggerPlugin);

  // Bring the introduction in softly after the page opens.
  gsapInstance.fromTo(
    ".hero-copy > *",
    { y: 18, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1, ease: "power2.out", delay: 0.12 }
  );
  gsapInstance.fromTo(
    ".hero-art",
    { y: 16, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.9, ease: "power2.out", delay: 0.32 }
  );

  // Reveal each section once when it reaches the screen.
  gsapInstance.utils.toArray(".reveal").forEach((item) => {
    gsapInstance.fromTo(
      item,
      { y: 22, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: item, start: "top 88%", once: true }
      }
    );
  });
}
