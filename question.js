const navigationEntry = performance.getEntriesByType("navigation")[0];

if (navigationEntry?.type === "reload") {
  window.location.replace("index.html");
} else {
  const answerArea = document.querySelector(".answer-area");
  const yesButton = document.querySelector(".answer-yes");
  const noButton = document.querySelector("#no-button");

  yesButton.addEventListener("click", () => {
    window.location.href = "merci.html";
  });

  noButton.addEventListener("click", () => {
    const areaRect = answerArea.getBoundingClientRect();
    const yesRect = yesButton.getBoundingClientRect();
    const maxLeft = answerArea.clientWidth - noButton.offsetWidth;
    const maxTop = answerArea.clientHeight - noButton.offsetHeight;
    const yesLeft = yesRect.left - areaRect.left;
    const yesTop = yesRect.top - areaRect.top;
    const positions = [];

    for (const top of [0, maxTop / 2, maxTop]) {
      for (const left of [0, maxLeft / 2, maxLeft]) {
        const overlapsYes =
          left < yesLeft + yesRect.width + 12 &&
          left + noButton.offsetWidth > yesLeft - 12 &&
          top < yesTop + yesRect.height + 12 &&
          top + noButton.offsetHeight > yesTop - 12;

        if (!overlapsYes) positions.push({ left, top });
      }
    }

    const currentLeft = noButton.offsetLeft;
    const currentTop = noButton.offsetTop;
    const alternatives = positions.filter(
      ({ left, top }) =>
        Math.abs(left - currentLeft) > 1 || Math.abs(top - currentTop) > 1,
    );
    const choices = alternatives.length ? alternatives : positions;
    const nextPosition = choices[Math.floor(Math.random() * choices.length)];

    if (!nextPosition) return;

    noButton.style.left = `${nextPosition.left}px`;
    noButton.style.top = `${nextPosition.top}px`;
  });
}
