// Text scramble effect, shared by main.js and multimedia.js.
// The element needs an inner <span aria-hidden="true"> for the visible letters;
// the real text goes on the element's aria-label for screen readers.

const scrambleAnimations = new WeakMap();

const scrambleCharacters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}—=+*^?#";

function randomCharacter() {
  return scrambleCharacters[
    Math.floor(Math.random() * scrambleCharacters.length)
  ];
}

export function scrambleText(element, newText, options = {}) {
  const output = element.querySelector("[aria-hidden='true']");

  if (!output) {
    return;
  }

  // Stop an existing animation on this same element.
  const previousAnimation = scrambleAnimations.get(element);

  if (previousAnimation) {
    cancelAnimationFrame(previousAnimation);
  }

  const {
    duration = 850,
    scrambleSpeed = 35,
    stagger = 0.45,
  } = options;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  element.setAttribute("aria-label", newText);

  if (reducedMotion) {
    output.textContent = newText;
    return;
  }

  const startTime = performance.now();
  let previousUpdate = 0;

  function animate(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    /*
     * Characters settle from left to right.
     * Increasing stagger makes the transition more directional.
     */
    const settledPosition =
      progress * (newText.length + newText.length * stagger);

    if (
      currentTime - previousUpdate >= scrambleSpeed ||
      progress === 1
    ) {
      previousUpdate = currentTime;

      const animatedCharacters = [...newText].map(
        (character, index) => {
          if (character === " ") {
            return " ";
          }

          if (index < settledPosition) {
            return character;
          }

          return randomCharacter();
        }
      );

      output.innerHTML = animatedCharacters
        .map((character, index) => {
          const isSettled = index < settledPosition;

          if (isSettled || character === " ") {
            return character;
          }

          return `<span class="scramble-character">${character}</span>`;
        })
        .join("");
    }

    if (progress < 1) {
      const animationId = requestAnimationFrame(animate);
      scrambleAnimations.set(element, animationId);
    } else {
      output.textContent = newText;
      scrambleAnimations.delete(element);
    }
  }

  const animationId = requestAnimationFrame(animate);
  scrambleAnimations.set(element, animationId);
}
