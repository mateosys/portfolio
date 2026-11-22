import "./style.css";
import { animate, stagger, scroll, easeIn } from "motion"
import "./components/header.js";
import "./components/footer.js";
import { scrambleText } from "./components/scramble.js";
import { sanityClient } from "./sanity.js";
const journalQuery = `
  *[_type == "journalEntry" && defined(date)]
  | order(date desc) {
    _id,
    quote,
    speaker,
    date
  }
`;
// Journal Script
function formatEntryDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function createArchiveEntry(entry) {
  const article = document.createElement("article");
  article.className = "border-olive-500/40 py-6 border-t";

  const date = document.createElement("time");
  date.className = "block mb-2 text-xs italic";
  date.dateTime = entry.date;
  date.textContent = formatEntryDate(entry.date);

  const quote = document.createElement("blockquote");
  quote.className = "text-lg";

  const quoteText = document.createElement("p");
  quoteText.textContent = entry.quote;

  const speaker = document.createElement("p");
  speaker.className = "mt-2 text-sm";
  speaker.textContent = `— ${entry.speaker}`;

  quote.append(quoteText);
  article.append(date, quote, speaker);

  return article;
}

// Fills one journal widget. Leave speaker/date out to clear them.
function fillWidget(widget, { quote, speaker, date } = {}) {
  const quoteElement = widget.querySelector("[data-journal-quote]");
  const speakerElement = widget.querySelector("[data-journal-speaker]");
  const dateElement = widget.querySelector("[data-journal-date]");

  if (quoteElement) {
    quoteElement.textContent = quote;
  }

  if (speakerElement) {
    speakerElement.textContent = speaker ? `— ${speaker}` : "";
  }

  if (dateElement) {
    if (date) {
      dateElement.dateTime = date;
      dateElement.textContent = formatEntryDate(date);
    } else {
      dateElement.textContent = "";
      dateElement.removeAttribute("datetime");
    }
  }
}

async function loadJournal() {
  const journalWidgets = document.querySelectorAll("[data-journal-entry]");
  const archiveElement = document.querySelector("#archive-list");

  // This page has no journal parts, so there's nothing to load.
  if (!journalWidgets.length && !archiveElement) {
    return;
  }

  // Shows a message in every widget and empties the archive.
  const showMessage = (quote) => {
    journalWidgets.forEach((widget) => fillWidget(widget, { quote }));
    archiveElement?.replaceChildren();
  };

  try {
    const entries = await sanityClient.fetch(journalQuery);

    if (!entries.length) {
      showMessage("No journal entries have been inked yet.");
      return;
    }

    const [latestEntry, ...previousEntries] = entries;

    journalWidgets.forEach((widget) => fillWidget(widget, latestEntry));

    if (archiveElement) {
      if (!previousEntries.length) {
        const message = document.createElement("p");
        message.textContent = "No previous entries yet.";
        archiveElement.replaceChildren(message);
      } else {
        const archiveEntries = previousEntries.map(createArchiveEntry);
        archiveElement.replaceChildren(...archiveEntries);
      }
    }
  } catch (error) {
    console.error("Unable to load journal entries:", error);
    showMessage(
      "The daily entry could not be loaded. The Stranger is experiencing cognitive fog."
    );
  }
}

loadJournal();

document.querySelectorAll("[data-scramble]").forEach((element) => {
  const finalText = element.dataset.scramble;

  scrambleText(element, finalText, {
    duration: 1000,
    scrambleSpeed: 30,
  });
});

// motion scripts
// Only some pages have the quote, so check it exists first.
const quoteAnimation = document.getElementById("quoteAnimation")
if (quoteAnimation) {
  animate(quoteAnimation, {
    duration: 1,
    opacity: [0, 1],
    filter: ["blur(4px)", "blur(0px)"],
    ease: easeIn,
  })
}


