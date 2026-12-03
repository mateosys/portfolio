// Multimedia page: hover captions and the detail modal.
// Loaded only by work/multimedia/index.html.

import { scrambleText } from "./scramble.js";

const modal = document.getElementById("piece-modal");

// The parts of the modal we fill in each time it opens
const stage = modal.querySelector("[data-modal-stage]");
const modalImg = modal.querySelector("[data-modal-img]");
const modalVideo = modal.querySelector("[data-modal-video]");
const modalTitle = modal.querySelector("[data-modal-title]");
const modalMeta = modal.querySelector("[data-modal-meta]");
const modalDescription = modal.querySelector("[data-modal-description]");
const backTitle = modal.querySelector("[data-modal-back-title]");
const closeButton = modal.querySelector("[data-modal-close]");
const linkWrap = modal.querySelector("[data-modal-link-wrap]"); // optional, products page only
const modalLink = modal.querySelector("[data-modal-link]");

// --- Tiles ---

document.querySelectorAll(".tile").forEach((tile) => {
  const captionTitle = tile.querySelector(".caption-title");

  // Replay the scramble on the caption each time it slides up
  const playCaption = () =>
    scrambleText(captionTitle, captionTitle.dataset.text, { duration: 700 });
  tile.addEventListener("mouseenter", playCaption);
  tile.addEventListener("focus", playCaption);

  tile.addEventListener("click", () => openModal(tile.dataset));
});

// --- Modal ---

function openModal(piece) {
  modalMeta.textContent = piece.meta;
  modalDescription.textContent = piece.description;
  backTitle.textContent = piece.title;

  // Show a link only when the tile has a data-link
  if (linkWrap) {
    linkWrap.classList.toggle("hidden", !piece.link);
    if (piece.link) {
      modalLink.href = piece.link;
      modalLink.textContent = `${piece.linkLabel || "Visit"} ↗`;
    }
  }

  if (piece.kind === "video") {
    // Videos don't spin. They play bigger, with controls.
    stage.classList.add("hidden");
    modalVideo.classList.remove("hidden");
    modalVideo.src = piece.src;
    modalVideo.muted = true;
    modalVideo.play();
  } else {
    modalVideo.classList.add("hidden");
    stage.classList.remove("hidden");
    modalImg.src = piece.src;
    modalImg.alt = piece.alt;
  }

  modal.showModal(); // the browser handles focus and the Esc key for us
  scrambleText(modalTitle, piece.title, { duration: 900 });
}

// Close with the button, or by clicking the dark area outside the box
closeButton.addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

// Whenever the modal closes (button, backdrop or Esc), stop the video
modal.addEventListener("close", () => {
  modalVideo.pause();
  modalVideo.removeAttribute("src");
  modalVideo.load();
});
