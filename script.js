/* =========================================================
   COSMERE WORLDHOPPER — INTERFACE
   Book metadata, reading orders and descriptions: books.js
   ========================================================= */

"use strict";

/* ==========================================
   SHARED WEBSITE PATH RESOLUTION
   ========================================== */

const COSMERE_SITE_ROOT = new URL("./", document.currentScript.src);

function resolveCosmereAsset(path) {
    return new URL(path, COSMERE_SITE_ROOT).href;
}
/* ==========================================
   PERSONAL DATA SYSTEM — CONNECTION
   ========================================== */

let cosmereStorageWarningShown = false;

// Load personal data and migrate legacy records when necessary.
function getWorldhopperData() {
    return WorldhopperStorage.migrateLegacy(
        COSMERE_BOOKS.map(book => book.id)
    );
}

// Report storage problems without overwriting recoverable data.
function reportCosmereStorageError(error) {
    console.warn("Worldhopper personal data error:", error);

    if (!cosmereStorageWarningShown) {
        cosmereStorageWarningShown = true;

        window.alert(
            "Your personal data could not be accessed. " +
            "Older saved progress may be displayed. " +
            "New changes cannot be saved until the problem is resolved.\n\n" +
            "تعذر الوصول إلى بياناتك الشخصية. " +
            "قد يظهر تقدم القراءة السابق، ولن يتم حفظ التغييرات الجديدة حتى يتم حل المشكلة."
        );
    }
}

function getSavedCosmereLanguage() {
    try {
        return getWorldhopperData().profile.language;
    } catch (error) {
        reportCosmereStorageError(error);

        // Read-only fallback to the original preference.
        try {
            return localStorage.getItem(COSMERE_LANGUAGE_KEY) === "ar"
                ? "ar"
                : "en";
        } catch {
            return "en";
        }
    }
}

let currentCosmereLanguage = getSavedCosmereLanguage();

// Get a translation using a key such as "nav.discover".
// Fall back to English if a translation is missing.
function translateCosmereText(key, variables = {}) {
    const parts = key.split(".");

    function lookup(language) {
        return parts.reduce(
            (value, part) => value?.[part],
            COSMERE_TRANSLATIONS[language]
        );
    }

    const template = lookup(currentCosmereLanguage) ?? lookup("en") ?? key;
    // All translations are assigned with textContent, never interpreted as HTML.
    return String(template).replace(/\{(\w+)\}/g,
        (match, name) => Object.hasOwn(variables, name) ? String(variables[name]) : match);
}

// These are presentation labels only: IDs, series filters, and book titles stay original.
function localizeCosmereSeries(series) {
    return translateCosmereText(`series.${series}`);
}

function localizeCosmereWorkType(type) {
    return translateCosmereText(`types.${type}`);
}

function localizeCosmereDescription(bookId) {
    if (currentCosmereLanguage === "ar") {
        return COSMERE_ARABIC_DESCRIPTIONS[bookId] ?? getCosmereDescription(bookId);
    }
    return getCosmereDescription(bookId);
}

function localizeCosmereBookFacts(book, position = null, total = null) {
    const facts = [
        translateCosmereText("details.author"),
        translateCosmereText("details.series", { series: localizeCosmereSeries(book.series) }),
        translateCosmereText("details.workType", { type: localizeCosmereWorkType(book.type) }),
        translateCosmereText("details.year", { year: book.year })
    ];
    if (Number.isInteger(position) && Number.isInteger(total)) {
        facts.push(translateCosmereText("details.position", { position, total }));
    }
    return facts;
}
/* ==========================================
   COSMERE WORLDHOPPER — PAGE METADATA
   ========================================== */

const COSMERE_PAGE_METADATA = {

    myJourneyPage: {
        title: "static.my_journey",
        description: "static.my_journey_description"
    },
    introduction: {
        title: "static.discover_the_cosmere",
        description: "static.the_cosmere_is_an_interconnected_fantasy_universe_created_by_aut"
    },

    cosmereMenu: {
        title: "static.explore_the_books",
        description: "static.explore_brandon_sanderson_s_interconnected_fantasy_universe_feat"
    },

    mistbornPage: {
        title: "static.mistborn",
        description: "static.explore_the_world_of_scadrial_through_the_original_mistborn_tril"
    },

    stormlightPage: {
        title: "static.the_stormlight_archive",
        description: "static.journey_to_roshar_a_world_of_powerful_storms_ancient_mysteries_a"
    },

    standalonePage: {
        title: "static.standalone_works_and_other_worlds",
        description: "static.discover_more_of_brandon_sanderson_s_cosmere_beyond_mistborn_and"
    },

    secretProjectsPage: {
        title: "static.cosmere_secret_projects",
        description: "static.discover_brandon_sanderson_s_cosmere_secret_projects_featuring_e"
    },

    cosmereGuidePage: {
        title: "static.complete_cosmere_reading_order",
        description: "static.explore_25_selected_cosmere_works_in_your_preferred_reading_orde"
    },

    creditsPage: {
        title: "static.credits_and_acknowledgments",
        description: "static.cosmere_worldhopper_is_an_independent_fan_project_inspired_by_th"
    }

};


// Update the browser title and meta description.
function updateCosmerePageMetadata() {

    const pageId = document.body.dataset.page;

    const pageMetadata = COSMERE_PAGE_METADATA[pageId];

    const description = document.querySelector(
        'meta[name="description"]'
    );

    if (pageMetadata) {

        document.title =
            `${translateCosmereText(pageMetadata.title)} | Cosmere Worldhopper`;

        if (description) {
            description.content =
                translateCosmereText(pageMetadata.description);
        }

    } else {

        // Preserve the original homepage metadata.
        document.title = translateCosmereText("attrs.siteTitle");

        if (description) {
            description.content =
                translateCosmereText("attrs.siteDescription");
        }

    }

}
// Apply the selected language to the website.

function applyCosmereLanguage() {
    const isArabic = currentCosmereLanguage === "ar";
    document.documentElement.lang = isArabic ? "ar" : "en";
    document.documentElement.dir = isArabic ? "rtl" : "ltr";

    // Update the current page's localized title and description.
    updateCosmerePageMetadata();

    document.querySelectorAll("[data-i18n]").forEach(element => {
        element.textContent = translateCosmereText(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
        element.setAttribute("aria-label", translateCosmereText(element.dataset.i18nAriaLabel));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
        element.setAttribute("placeholder", translateCosmereText(element.dataset.i18nPlaceholder));
    });

    document.querySelectorAll(".languageCircle").forEach(button => {
        const isSelected = button.dataset.language === currentCosmereLanguage;
        button.setAttribute("aria-pressed", String(isSelected));
    });

    // Update content that script.js generated earlier, without closing open
    // detail panels or revealing any protected descriptions.
    refreshLocalizedCosmereContent();

    document.dispatchEvent(
        new Event("worldhopper:personal-data-changed")
    );
}

function setCosmereLanguage(language) {
    const selectedLanguage = language === "ar" ? "ar" : "en";

    try {
        getWorldhopperData();

        WorldhopperStorage.update(data => {
            data.profile.language = selectedLanguage;
        });

        currentCosmereLanguage = selectedLanguage;

    } catch (error) {
        reportCosmereStorageError(error);
    }

    applyCosmereLanguage();
}


// Keep this key unchanged so existing readers retain their progress.
const COSMERE_PROGRESS_KEY = "fantasyworldguide_cosmere_progress";

// These definitions are shared by gallery rendering AND subcategory progress.
// A series may be a single name or an array, with an optional book type.
const COSMERE_SECTIONS = {
    mistbornPage: [
        {
            galleryId: "mistbornEra1Gallery", progressBarId: "mistbornEra1ProgressBar",
            progressTextId: "mistbornEra1ProgressText", series: ["Mistborn Era 1"]
        },
        {
            galleryId: "mistbornEra2Gallery", progressBarId: "mistbornEra2ProgressBar",
            progressTextId: "mistbornEra2ProgressText", series: ["Mistborn Era 2"]
        },
        {
            galleryId: "mistbornRelatedGallery", progressBarId: "mistbornRelatedProgressBar",
            progressTextId: "mistbornRelatedProgressText", series: ["Mistborn Companion"]
        }
    ],
    stormlightPage: [
        {
            galleryId: "stormlightNovelsGallery", progressBarId: "stormlightNovelsProgressBar",
            progressTextId: "stormlightNovelsProgressText", series: ["The Stormlight Archive"], type: "Novel"
        },
        {
            galleryId: "stormlightNovellasGallery", progressBarId: "stormlightNovellasProgressBar",
            progressTextId: "stormlightNovellasProgressText", series: ["The Stormlight Archive"], type: "Novella"
        }
    ],
    standalonePage: [
        {
            galleryId: "standaloneNovelsGallery", progressBarId: "standaloneNovelsProgressBar",
            progressTextId: "standaloneNovelsProgressText", series: ["Elantris", "Standalone"], type: "Novel"
        },
        {
            galleryId: "standaloneOtherGallery", progressBarId: "standaloneOtherProgressBar",
            progressTextId: "standaloneOtherProgressText",
            series: ["Sel Standalone", "White Sand", "Threnody Standalone"]
        }
    ],
    secretProjectsPage: [
        { galleryId: "secretProjectsGallery", series: ["Cosmere Secret Projects"] }
    ]
};

const COSMERE_SUMMARIES = [
    {
        pageId: "cosmereGuidePage", barId: "cosmereProgressBar", textId: "cosmereProgressText",
        percentageId: "cosmereProgressPercentage", unit: "books"
    },
    {
        pageId: "mistbornPage", barId: "mistbornProgressBar", textId: "mistbornProgressText",
        percentageId: "mistbornProgressPercentage"
    },
    {
        pageId: "stormlightPage", barId: "stormlightProgressBar", textId: "stormlightProgressText",
        percentageId: "stormlightProgressPercentage"
    },
    {
        pageId: "standalonePage", barId: "standaloneProgressBar", textId: "standaloneProgressText",
        percentageId: "standaloneProgressPercentage"
    },
    {
        pageId: "secretProjectsPage", barId: "secretProjectsProgressBar", textId: "secretProjectsProgressText",
        percentageId: "secretProjectsProgressPercentage"
    }
];

const SEARCH_CATEGORY_NAMES = {
    mistbornPage: "Mistborn Scadrial",
    stormlightPage: "Stormlight Archive Roshar",
    standalonePage: "Standalone Works Other Worlds",
    secretProjectsPage: "Secret Projects"
};

function getSectionBooks(section) {
    return COSMERE_BOOKS.filter(book =>
        section.series.includes(book.series) &&
        (!section.type || book.type === section.type)
    );
}

function getPageBooks(pageId) {
    return (COSMERE_SECTIONS[pageId] || []).flatMap(getSectionBooks);
}

/* -------------------- PERSISTENT PROGRESS -------------------- */

function getCompletedCosmereBooks() {
    const validIds = new Set(
        COSMERE_BOOKS.map(book => book.id)
    );

    try {
        const data = getWorldhopperData();

        return new Set(
            data.reading.completedBooks.filter(
                id => validIds.has(id)
            )
        );

    } catch (error) {
        reportCosmereStorageError(error);

        // Read-only fallback to recoverable legacy progress.
        try {
            const ids = JSON.parse(
                localStorage.getItem(COSMERE_PROGRESS_KEY)
            );

            return new Set(
                Array.isArray(ids)
                    ? ids.filter(id => validIds.has(id))
                    : []
            );
        } catch {
            return new Set();
        }
    }
}

/* ==========================================
   READING STATUS MANAGEMENT
   ========================================== */

function applyCosmereReadingStatus(data, bookId, status) {

    if (!COSMERE_BOOKS.some(book => book.id === bookId)) {
        throw new Error("Unknown book ID.");
    }

    if (!["unread", "reading", "completed"].includes(status)) {
        throw new Error("Invalid reading status.");
    }

    const reading = data.reading;

    const completedIds = new Set(
        reading.completedBooks
    );

    const readingIds = new Set(
        reading.currentlyReading
    );


    if (status === "completed") {

        // Record a date only for a new completion.
        if (!completedIds.has(bookId)) {

            reading.completionDates[bookId] =
                new Date().toISOString();

        }

        completedIds.add(bookId);
        readingIds.delete(bookId);

    } else {

        completedIds.delete(bookId);
        delete reading.completionDates[bookId];

        if (status === "reading") {

            readingIds.add(bookId);

        } else {

            readingIds.delete(bookId);

        }

    }


    reading.completedBooks = [...completedIds];
    reading.currentlyReading = [...readingIds];

}


function saveCosmereReadingStatus(bookId, status) {

    try {

        getWorldhopperData();

        WorldhopperStorage.update(data => {

            applyCosmereReadingStatus(
                data,
                bookId,
                status
            );

        });

        return true;

    } catch (error) {

        reportCosmereStorageError(error);

        return false;

    }

}


function getCurrentlyReadingCosmereBooks() {

    try {

        const data = getWorldhopperData();

        return new Set(
            data.reading.currentlyReading
        );

    } catch (error) {

        reportCosmereStorageError(error);

        return new Set();

    }

}


function changeCosmereReadingStatus(bookId, status) {

    if (!saveCosmereReadingStatus(bookId, status)) {

        syncVisibleCompletionControls();

        window.alert(
            translateCosmereText("details.readError")
        );

        return false;

    }

    syncVisibleCompletionControls();
    refreshAllProgress();

    document.dispatchEvent(
        new Event("worldhopper:personal-data-changed")
    );

    return true;

}

function calculateProgress(books, completedIds) {
    const total = books.length;
    const completed = books.filter(book => completedIds.has(book.id)).length;
    return { total, completed, percentage: total ? Math.round(completed / total * 100) : 0 };
}

function updateProgressPanel(barId, textId, books, completedIds, options = {}) {
    const bar = document.getElementById(barId);
    const text = document.getElementById(textId);
    if (!bar || !text) return;

    const progress = calculateProgress(books, completedIds);
    bar.max = progress.total || 1;
    bar.value = progress.completed;
    const unit = options.unit === "books" ? "books" : "works";
    text.textContent = translateCosmereText(`progress.${unit}`, {
        completed: progress.completed,
        total: progress.total
    }) + (options.showPercent
        ? translateCosmereText("progress.percentage", { percentage: progress.percentage })
        : "");

    if (options.percentageId) {
        const percentage = document.getElementById(options.percentageId);
        if (percentage) percentage.textContent = `${progress.percentage}%`;
    }
}

function refreshAllProgress() {
    const completedIds = getCompletedCosmereBooks();

    for (const summary of COSMERE_SUMMARIES) {
        const books = summary.pageId === "cosmereGuidePage"
            ? COSMERE_BOOKS : getPageBooks(summary.pageId);

        updateProgressPanel(summary.barId, summary.textId, books, completedIds, {
            percentageId: summary.percentageId,
            unit: summary.unit
        });
    }

    // Update the homepage's overall reading progress.
    // Uses the same saved data as every other progress panel.
    updateProgressPanel(
        "homeCosmereProgressBar",
        "homeCosmereProgressText",
        COSMERE_BOOKS,
        completedIds,
        {
            percentageId: "homeCosmereProgressPercentage",
            unit: "works"
        }
    );

    for (const sections of Object.values(COSMERE_SECTIONS)) {
        for (const section of sections) {
            if (!section.progressBarId) continue;
            updateProgressPanel(section.progressBarId, section.progressTextId,
                getSectionBooks(section), completedIds, { showPercent: true });
        }
    }
}

function refreshCompletionLabel(checkbox) {
    const label = checkbox.closest(".cosmereCompletionLabel");
    if (!label) return;

    label.classList.toggle("isCompleted", checkbox.checked);
    const text = label.querySelector("span");
    if (text) text.textContent = translateCosmereText(
        checkbox.checked ? "details.completed" : "details.read");
    checkbox.setAttribute("aria-label", translateCosmereText(
        checkbox.checked ? "details.markUnreadAria" : "details.markReadAria",
        { title: checkbox.dataset.bookTitle }));
}

function refreshReadingStatusButton(button, readingIds) {

    const isReading = readingIds.has(
        button.dataset.bookId
    );

    button.dataset.reading = String(isReading);

    button.classList.toggle(
        "isReading",
        isReading
    );

    button.textContent = translateCosmereText(
        isReading
            ? "journey.stopReading"
            : "journey.markAsReading"
    );

    button.setAttribute(
        "aria-label",
        translateCosmereText(
            isReading
                ? "journey.stopReadingAria"
                : "journey.markAsReadingAria",
            { title: button.dataset.bookTitle }
        )
    );

}


function syncVisibleCompletionControls() {

    const completedIds =
        getCompletedCosmereBooks();

    const readingIds =
        getCurrentlyReadingCosmereBooks();


    document.querySelectorAll(
        ".cosmereCompletionCheckbox[data-book-id]"
    ).forEach(checkbox => {

        checkbox.checked = completedIds.has(
            checkbox.dataset.bookId
        );

        refreshCompletionLabel(checkbox);

    });


    document.querySelectorAll(
        ".cosmereReadingStatusButton[data-book-id]"
    ).forEach(button => {

        refreshReadingStatusButton(
            button,
            readingIds
        );

    });

}

function createCompletionControl(book, completedIds) {

    const container = document.createElement("div");

    container.className = "cosmereStatusControls";


    /* EXISTING COMPLETION CHECKBOX */

    const label = document.createElement("label");

    label.className = "cosmereCompletionLabel";

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "cosmereCompletionCheckbox";

    checkbox.dataset.bookId = book.id;
    checkbox.dataset.bookTitle = book.title;

    checkbox.checked = completedIds.has(book.id);

    const text = document.createElement("span");

    label.append(checkbox, text);

    refreshCompletionLabel(checkbox);


    checkbox.addEventListener("change", () => {

        changeCosmereReadingStatus(
            book.id,
            checkbox.checked
                ? "completed"
                : "unread"
        );

    });


    /* NEW READING STATUS BUTTON */

    const readingButton = document.createElement("button");

    readingButton.type = "button";

    readingButton.className =
        "cosmereReadingStatusButton";

    readingButton.dataset.bookId = book.id;

    readingButton.dataset.bookTitle = book.title;


    refreshReadingStatusButton(
        readingButton,
        getCurrentlyReadingCosmereBooks()
    );


    readingButton.addEventListener("click", () => {

        const isReading =
            readingButton.dataset.reading === "true";

        changeCosmereReadingStatus(
            book.id,
            isReading
                ? "unread"
                : "reading"
        );

    });


    container.append(
        label,
        readingButton
    );

    return container;

}

/* -------------------- PERSONAL DATA SYNCHRONIZATION -------------------- */

function refreshWorldhopperPersonalData() {
    currentCosmereLanguage = getSavedCosmereLanguage();
    applyCosmereLanguage();
}

// Synchronize changes made in another browser tab.
window.addEventListener("storage", event => {
    if (
        event.key === WorldhopperStorage.key ||
        event.key === null
    ) {
        refreshWorldhopperPersonalData();
    }
});

// Refresh personal data when returning to a cached page.
window.addEventListener("pageshow", event => {
    if (event.persisted) {
        refreshWorldhopperPersonalData();
    }
});

/* -------------------- SHARED BOOK DETAILS -------------------- */

function resetCosmereSpoiler(panel) {
    const spoilerText = panel?.querySelector(".cosmereSpoilerText");
    if (!spoilerText) return;

    spoilerText.textContent = "";
    spoilerText.hidden = true;
    panel.querySelector(".cosmereSpoilerMask").hidden = false;

    const button = panel.querySelector(".cosmereSpoilerToggle");
    button.textContent = translateCosmereText("details.revealDescription");
    button.setAttribute("aria-expanded", "false");
}

function createBookDetailsPanel(book, position = null, total = null, scope = "reading-guide") {
    const panel = document.createElement("div");
    panel.className = "cosmereDetailsPanel";
    panel.id = `cosmere-details-${scope}-${book.id}`;
    panel.dataset.bookId = book.id;
    if (Number.isInteger(position) && Number.isInteger(total)) {
        panel.dataset.position = String(position);
        panel.dataset.total = String(total);
    }
    panel.hidden = true;

    const heading = document.createElement("h3");
    heading.textContent = book.title;
    heading.dir = "ltr";
    heading.lang = "en";
    panel.appendChild(heading);

    const facts = localizeCosmereBookFacts(book, position, total);
    for (const fact of facts) {
        const paragraph = document.createElement("p");
        paragraph.className = "cosmereBookFact";
        paragraph.textContent = fact;
        panel.appendChild(paragraph);
    }

    const prerequisites = getCosmereSpoilerPrerequisites(book.id);
    if (!prerequisites.length) {
        const title = document.createElement("h4");
        title.className = "cosmereSpoilerFreeHeading";
        title.textContent = translateCosmereText("details.overview");
        const overview = document.createElement("p");
        overview.className = "cosmereBookOverview";
        overview.textContent = localizeCosmereDescription(book.id);
        panel.append(title, overview);
        return panel;
    }

    const spoilerSection = document.createElement("section");
    spoilerSection.className = "cosmereSpoilerSection";

    const warningHeading = document.createElement("h4");
    warningHeading.textContent = translateCosmereText("details.spoilerHeading");

    const warning = document.createElement("p");
    warning.className = "cosmereSpoilerWarning";
    const warnedBooks = prerequisites.map(id => findCosmereBook(id)?.title || id)
        .join(currentCosmereLanguage === "ar" ? "، " : ", ");
    warning.textContent = translateCosmereText("details.spoilerText", { titles: warnedBooks });

    // Protected descriptions are only inserted into the DOM after explicit consent.
    const mask = document.createElement("div");
    mask.className = "cosmereSpoilerMask";
    mask.setAttribute("aria-hidden", "true");

    const spoilerText = document.createElement("p");
    spoilerText.className = "cosmereBookOverview cosmereSpoilerText";
    spoilerText.id = `cosmere-spoiler-${scope}-${book.id}`;
    spoilerText.hidden = true;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "cosmereSpoilerToggle";
    button.textContent = translateCosmereText("details.revealDescription");
    button.setAttribute("aria-controls", spoilerText.id);
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", () => {
        const revealed = button.getAttribute("aria-expanded") === "true";
        if (revealed) {
            resetCosmereSpoiler(panel);
        } else {
            spoilerText.textContent = localizeCosmereDescription(book.id);
            spoilerText.hidden = false;
            mask.hidden = true;
            button.textContent = translateCosmereText("details.hideDescription");
            button.setAttribute("aria-expanded", "true");
        }
    });

    spoilerSection.append(warningHeading, warning, mask, spoilerText, button);
    panel.appendChild(spoilerSection);
    return panel;
}

function createDetailsButton(book, controlledId) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cosmereDetailsToggle";
    button.dataset.bookTitle = book.title;
    button.setAttribute("aria-controls", controlledId);
    setDetailsButtonState(button, book.title, false);
    return button;
}

function setDetailsButtonState(button, title, expanded) {
    const action = translateCosmereText(expanded ? "details.hideDetails" : "details.viewDetails");
    button.textContent = action;
    button.setAttribute("aria-label", translateCosmereText("details.detailsAria", {
        action, title
    }));
    button.setAttribute("aria-expanded", String(expanded));
}

function createBookCover(book, compact = false) {
    const container = document.createElement("div");
    container.className = compact ? "cosmereReadingCover" : "cosmereGalleryCover";

    if (book.cover) {
        const image = document.createElement("img");
        image.src = resolveCosmereAsset(book.cover);
        image.dataset.bookId = book.id;
        image.alt = translateCosmereText("details.coverAlt", { title: book.title });
        image.loading = "lazy";
        image.decoding = "async";
        container.appendChild(image);
    } else {
        container.classList.add(compact
            ? "cosmereReadingCoverPlaceholder" : "cosmereGalleryCoverPlaceholder");
        container.textContent = translateCosmereText("details.coverSoon");
        container.setAttribute("aria-hidden", "true");
    }
    return container;
}

/* -------------------- BOOK GALLERIES -------------------- */

function renderCosmereGallery(containerId, books) {
    const gallery = document.getElementById(containerId);
    if (!gallery) return;

    const completedIds = getCompletedCosmereBooks();
    gallery.replaceChildren();

    // One detail panel, beneath the entire gallery, is used at a time.
    const hostId = `${containerId}-details-host`;
    let detailsHost = document.getElementById(hostId);
    if (!detailsHost) {
        detailsHost = document.createElement("div");
        detailsHost.id = hostId;
        detailsHost.className = "cosmereGalleryDetailsHost";
        gallery.insertAdjacentElement("afterend", detailsHost);
    }
    detailsHost.replaceChildren();
    detailsHost.hidden = true;

    let activeButton = null;
    let activePanel = null;
    let activeTitle = "";

    for (const book of books) {
        const card = document.createElement("article");
        card.className = "cosmereGalleryCard";
        card.dataset.bookId = book.id;
        const cover = createBookCover(book);

        const title = document.createElement("h3");
        title.textContent = book.title;
        title.dir = "ltr";
        title.lang = "en";
        const metadata = document.createElement("p");
        metadata.className = "cosmereGalleryMeta";
        metadata.textContent = `${localizeCosmereWorkType(book.type)} • ${book.year}`;

        const detailsButton = createDetailsButton(book, hostId);
        detailsButton.addEventListener("click", () => {
            const isClosing = activeButton === detailsButton;
            resetCosmereSpoiler(activePanel);
            if (activeButton) setDetailsButtonState(activeButton, activeTitle, false);
            detailsHost.replaceChildren();
            detailsHost.hidden = true;
            activeButton = activePanel = null;
            activeTitle = "";
            if (isClosing) return;

            const panel = createBookDetailsPanel(book, null, null, containerId);
            panel.hidden = false;

            // Place details immediately after the selected book on mobile.
            // Keep the original position below the gallery on desktop.
            if (window.matchMedia("(max-width: 768px)").matches) {
                card.insertAdjacentElement("afterend", detailsHost);
            } else {
                gallery.insertAdjacentElement("afterend", detailsHost);
            }

            detailsHost.appendChild(panel);
            detailsHost.hidden = false;
            setDetailsButtonState(detailsButton, book.title, true);

            activeButton = detailsButton;
            activePanel = panel;
            activeTitle = book.title;
        });

        const actions = document.createElement("div");
        actions.className = "cosmereGalleryActions";
        actions.append(createCompletionControl(book, completedIds), detailsButton);
        card.append(cover, title, metadata, actions);
        gallery.appendChild(card);
    }
}

/* -------------------- READING ORDER AND SEARCH -------------------- */

let currentReadingOrder = "suggested";

function renderCosmereReadingOrder(orderType = currentReadingOrder) {
    const readingList = document.getElementById("cosmereReadingList");
    if (!readingList) return;

    currentReadingOrder = orderType === "publication" ? "publication" : "suggested";
    const books = getCosmereReadingOrder(currentReadingOrder);
    const completedIds = getCompletedCosmereBooks();
    readingList.replaceChildren();

    let openPanel = null;
    let openButton = null;
    let openTitle = "";

    books.forEach((book, index) => {
        const item = document.createElement("li");
        item.className = "cosmereReadingItem";
        item.dataset.bookId = book.id;

        const position = document.createElement("span");
        position.className = "cosmereReadingNumber";
        position.textContent = String(index + 1);
        position.setAttribute("aria-label", translateCosmereText("details.readingNumber", {
            position: index + 1
        }));
        const cover = createBookCover(book, true);

        const details = document.createElement("div");
        details.className = "cosmereReadingDetails";
        const title = document.createElement("span");
        title.className = "cosmereReadingTitle";
        title.textContent = book.title;
        title.dir = "ltr";
        title.lang = "en";
        const metadata = document.createElement("span");
        metadata.className = "cosmereReadingMeta";
        metadata.textContent = `${localizeCosmereSeries(book.series)} • ${localizeCosmereWorkType(book.type)} • ${book.year}`;

        const panel = createBookDetailsPanel(book, index + 1, books.length);
        const toggle = createDetailsButton(book, panel.id);
        toggle.addEventListener("click", () => {
            const alreadyOpen = !panel.hidden;
            if (openPanel) {
                resetCosmereSpoiler(openPanel);
                openPanel.hidden = true;
                setDetailsButtonState(openButton, openTitle, false);
            }
            openPanel = openButton = null;
            openTitle = "";
            if (alreadyOpen) return;

            panel.hidden = false;
            setDetailsButtonState(toggle, book.title, true);
            openPanel = panel;
            openButton = toggle;
            openTitle = book.title;
        });

        const actions = document.createElement("div");
        actions.className = "cosmereReadingActions";
        actions.append(createCompletionControl(book, completedIds), toggle);
        details.append(title, metadata, actions);
        item.append(position, cover, details, panel);

        const categories = Object.entries(COSMERE_SECTIONS)
            .filter(([, sections]) => sections.some(s =>
                s.series.includes(book.series) && (!s.type || s.type === book.type)))
            .map(([pageId]) => SEARCH_CATEGORY_NAMES[pageId]);
        // Search remains useful in both languages, while spoiler descriptions
        // stay completely outside the search index.
        const arabicCategories = Object.entries(COSMERE_SECTIONS)
            .filter(([, sections]) => sections.some(s =>
                s.series.includes(book.series) && (!s.type || s.type === book.type)))
            .map(([pageId]) => COSMERE_TRANSLATIONS.ar.searchCategories[pageId]);
        item.dataset.search = [
            book.title, book.series, book.type, book.year, ...categories,
            COSMERE_TRANSLATIONS.ar.series[book.series] || "",
            COSMERE_TRANSLATIONS.ar.types[book.type] || "",
            ...arabicCategories
        ].join(" ").toLocaleLowerCase();
        readingList.appendChild(item);
    });

    document.getElementById("suggestedOrderButton")
        ?.setAttribute("aria-pressed", String(currentReadingOrder === "suggested"));
    document.getElementById("publicationOrderButton")
        ?.setAttribute("aria-pressed", String(currentReadingOrder === "publication"));

    filterCosmereReadingOrder();
    refreshAllProgress();
}

function filterCosmereReadingOrder() {
    const input = document.getElementById("cosmereBookSearch");
    const status = document.getElementById("cosmereSearchStatus");
    const clearButton = document.getElementById("clearCosmereBookSearch");
    if (!input) return;

    const term = input.value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const items = document.querySelectorAll("#cosmereReadingList .cosmereReadingItem");
    let matches = 0;

    for (const item of items) {
        const matched = item.dataset.search.includes(term);
        item.hidden = !matched;
        if (matched) matches++;
    }

    if (status) {
        status.textContent = !term
            ? translateCosmereText("search.showAll", { total: items.length })
            : matches === 0
                ? translateCosmereText("search.none")
                : translateCosmereText("search.showCount", {
                    matches, total: items.length
                });
        status.dataset.empty = String(Boolean(term) && matches === 0);
        status.hidden = false;
    }
    if (clearButton) clearButton.hidden = !input.value;
}


/* -------------------- TRANSLATE ALREADY RENDERED CONTROLS -------------------- */

function refreshLocalizedCosmereContent() {
    refreshAllProgress();
    syncVisibleCompletionControls();

    document.querySelectorAll(".cosmereGalleryCard[data-book-id]").forEach(card => {
        const book = findCosmereBook(card.dataset.bookId);
        const metadata = card.querySelector(".cosmereGalleryMeta");
        if (book && metadata) {
            metadata.textContent = `${localizeCosmereWorkType(book.type)} • ${book.year}`;
        }
    });

    document.querySelectorAll(".cosmereReadingItem[data-book-id]").forEach(item => {
        const book = findCosmereBook(item.dataset.bookId);
        if (!book) return;
        const metadata = item.querySelector(".cosmereReadingMeta");
        if (metadata) {
            metadata.textContent = `${localizeCosmereSeries(book.series)} • ${localizeCosmereWorkType(book.type)} • ${book.year}`;
        }
        const number = item.querySelector(".cosmereReadingNumber");
        if (number) number.setAttribute("aria-label", translateCosmereText("details.readingNumber", {
            position: number.textContent
        }));
    });

    document.querySelectorAll(".cosmereDetailsPanel[data-book-id]").forEach(panel => {
        const book = findCosmereBook(panel.dataset.bookId);
        if (!book) return;
        const position = panel.dataset.position ? Number(panel.dataset.position) : null;
        const total = panel.dataset.total ? Number(panel.dataset.total) : null;
        const facts = localizeCosmereBookFacts(book, position, total);
        panel.querySelectorAll(".cosmereBookFact").forEach((fact, index) => {
            if (facts[index]) fact.textContent = facts[index];
        });

        const spoilerFree = panel.querySelector(".cosmereSpoilerFreeHeading");
        if (spoilerFree) spoilerFree.textContent = translateCosmereText("details.overview");
        const warningHeading = panel.querySelector(".cosmereSpoilerSection h4");
        if (warningHeading) warningHeading.textContent = translateCosmereText("details.spoilerHeading");
        const warning = panel.querySelector(".cosmereSpoilerWarning");
        if (warning) {
            const titles = getCosmereSpoilerPrerequisites(book.id)
                .map(id => findCosmereBook(id)?.title || id)
                .join(currentCosmereLanguage === "ar" ? "، " : ", ");
            warning.textContent = translateCosmereText("details.spoilerText", { titles });
        }

        // Never insert protected text into a concealed spoiler panel.
        const overview = panel.querySelector(".cosmereBookOverview");
        if (overview && !overview.hidden) {
            overview.textContent = localizeCosmereDescription(book.id);
        }
        const spoilerToggle = panel.querySelector(".cosmereSpoilerToggle");
        if (spoilerToggle) {
            const expanded = spoilerToggle.getAttribute("aria-expanded") === "true";
            spoilerToggle.textContent = translateCosmereText(expanded
                ? "details.hideDescription" : "details.revealDescription");
        }
    });

    document.querySelectorAll(".cosmereDetailsToggle[data-book-title]").forEach(button => {
        setDetailsButtonState(button, button.dataset.bookTitle,
            button.getAttribute("aria-expanded") === "true");
    });
    document.querySelectorAll(".cosmereReadingCover img, .cosmereGalleryCover img").forEach(image => {
        const book = findCosmereBook(image.dataset.bookId);
        if (book) image.alt = translateCosmereText("details.coverAlt", { title: book.title });
    });
    document.querySelectorAll(".cosmereReadingCoverPlaceholder, .cosmereGalleryCoverPlaceholder").forEach(element => {
        element.textContent = translateCosmereText("details.coverSoon");
    });

    if (document.querySelector("#cosmereReadingList .cosmereReadingItem")) {
        filterCosmereReadingOrder();
    }
    backToTopButton.setAttribute("aria-label", translateCosmereText("details.top"));
    backToTopButton.title = translateCosmereText("details.top");
}

const cosmereBookSearch = document.getElementById("cosmereBookSearch");
if (cosmereBookSearch) {
    cosmereBookSearch.addEventListener("input", filterCosmereReadingOrder);
    document.getElementById("clearCosmereBookSearch")?.addEventListener("click", () => {
        cosmereBookSearch.value = "";
        filterCosmereReadingOrder();
        cosmereBookSearch.focus();
    });
}

/* -------------------- FLOATING BACK-TO-TOP -------------------- */

const backToTopButton = document.createElement("button");
backToTopButton.id = "backToTopButton";
backToTopButton.type = "button";

backToTopButton.innerHTML = `
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true">
        <path d="M12 19V5"></path>
        <path d="m5 12 7-7 7 7"></path>
    </svg>
`;

backToTopButton.setAttribute("aria-label", translateCosmereText("details.top"));
backToTopButton.title = translateCosmereText("details.top");
backToTopButton.hidden = true;
document.body.appendChild(backToTopButton);

function updateBackToTopVisibility() {
    const page = document.querySelector("#cosmereExplorer, #myJourneyPage");
    backToTopButton.hidden = window.scrollY < 450 || !page || page.hidden;
}

backToTopButton.addEventListener("click", () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});
window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });

/* ==========================================
   INDEPENDENT PAGE INITIALIZATION
   ========================================== */

function initializeCosmerePage() {
    const pageId = document.body.dataset.page;

    // Redirect legacy URLs to their independent pages.
    if (pageId === "mainMenu") {
        const legacyRoutes = {
            "#explore": "explore/",
            "#mistborn": "explore/mistborn/",
            "#stormlight-archive": "explore/stormlight-archive/",
            "#standalones": "explore/standalones/",
            "#secret-projects": "explore/secret-projects/",
            "#reading-order": "reading-order/"
        };

        const hash = window.location.hash;

        if (Object.hasOwn(legacyRoutes, hash)) {
            window.location.replace(
                new URL(legacyRoutes[hash], COSMERE_SITE_ROOT).href
            );
            return;
        }
    }

    // Initialize the galleries belonging to the current page.
    for (const section of COSMERE_SECTIONS[pageId] || []) {
        renderCosmereGallery(
            section.galleryId,
            getSectionBooks(section)
        );
    }

    // Initialize the Reading Order page.
    if (pageId === "cosmereGuidePage") {
        renderCosmereReadingOrder("suggested");
    }

    // Apply the saved language and reading progress.
    applyCosmereLanguage();
}

initializeCosmerePage();