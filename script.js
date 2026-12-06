const letter = document.querySelector(".letter");
const letterContent = document.querySelector(".letter-content");
const letterFlap = document.querySelector(".letter-envelope-flap");
const letterEnvelope = document.querySelector(".letter-envelope");
const letterOpenButton = document.querySelector(".letter-open-button");
const letterOpenLabel = letterOpenButton.querySelector(".letter-open-label");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealDuration = 1750;

function runAnimation(element, animationName, duration, start) {
  return new Promise((resolve) => {
    let timeoutId;

    const finish = () => {
      window.clearTimeout(timeoutId);
      element.removeEventListener("animationend", onAnimationEnd);
      resolve();
    };

    const onAnimationEnd = (event) => {
      if (event.target === element && event.animationName === animationName) finish();
    };

    element.addEventListener("animationend", onAnimationEnd);
    timeoutId = window.setTimeout(finish, prefersReducedMotion ? 100 : duration + 250);
    start();
  });
}

function revealLetterText(envelopeHeight, openHeight) {
  letter.classList.add("is-revealed");
  letterContent.setAttribute("aria-hidden", "false");

  const copy = letterContent.querySelectorAll(".letter-date, .letter-text p, .letter-signoff");
  const initialLift = Math.max(0, envelopeHeight - 95);
  const travel = Math.max(1, openHeight - envelopeHeight);
  let finalDelay = 0;

  copy.forEach((element) => {
    const revealPoint = Math.max(0, element.offsetTop + initialLift);
    const phase = Math.min((revealPoint / (travel + initialLift)) * 0.9, 0.9);
    const delay = prefersReducedMotion ? 0 : phase * (revealDuration / 1000);

    element.style.setProperty("--reveal-delay", `${delay}s`);
    element.classList.add("is-writing");
    finalDelay = Math.max(finalDelay, delay);
  });

  return prefersReducedMotion ? 0 : finalDelay * 1000 + 650;
}

async function openLetter() {
  if (letterOpenButton.disabled) return;

  letterOpenButton.disabled = true;
  letterOpenButton.setAttribute("aria-expanded", "true");
  letterOpenLabel.textContent = "La lettre s’ouvre...";
  const envelopeHeight = letterEnvelope.offsetHeight;
  const openHeight = Math.max(letterContent.offsetHeight + 8, envelopeHeight);
  let textRevealDuration = 0;

  letter.style.setProperty("--open-height", `${openHeight}px`);

  await runAnimation(letterFlap, "envelope-flap-open", 850, () => {
    letter.classList.add("is-opening");
  });

  await runAnimation(letterEnvelope, "envelope-slide-down", revealDuration, () => {
    letter.classList.add("is-revealing");
    letterOpenLabel.textContent = "La lettre se dévoile...";
    textRevealDuration = revealLetterText(envelopeHeight, openHeight);
  });

  await new Promise((resolve) => {
    window.setTimeout(resolve, textRevealDuration);
  });

  letter.classList.add("is-open");
  letterOpenLabel.textContent = "Ta lettre est ouverte";
}

letterOpenButton.addEventListener("click", openLetter);

document.querySelectorAll(".envelope").forEach((envelope) => {
  envelope.addEventListener("click", () => {
    const note = document.getElementById(envelope.getAttribute("aria-controls"));
    const isOpening = envelope.getAttribute("aria-expanded") !== "true";

    envelope.setAttribute("aria-expanded", String(isOpening));
    note.hidden = !isOpening;
    envelope.classList.toggle("is-open", isOpening);
  });
});