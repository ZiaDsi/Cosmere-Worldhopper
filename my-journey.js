/* ==========================================
   COSMERE WORLDHOPPER — MY JOURNEY
   Personal dashboard interface
   ========================================== */

"use strict";

(function () {

    const page = document.getElementById("myJourneyPage");

    if (!page) return;

    const navigationButtons = page.querySelectorAll(
        "[data-journey-section]"
    );

    const panels = page.querySelectorAll(
        "[data-journey-panel]"
    );


    /* ==========================================
       SECTION NAVIGATION
       ========================================== */

    function showJourneySection(sectionName) {

        const validSection = Array.from(panels).some(
            panel =>
                panel.dataset.journeyPanel === sectionName
        );

        if (!validSection) return;

        navigationButtons.forEach(button => {

            const isSelected =
                button.dataset.journeySection === sectionName;

            button.setAttribute(
                "aria-pressed",
                String(isSelected)
            );

        });

        panels.forEach(panel => {

            panel.hidden =
                panel.dataset.journeyPanel !== sectionName;

        });

    }

    /* ==========================================
       READING STATISTICS DASHBOARD
       ========================================== */

    function createJourneyElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }


    function renderJourneyOverview() {

        const container = document.getElementById(
            "journeyOverviewContent"
        );

        if (!container) return;

        container.replaceChildren();

        let data;

        try {
            data = getWorldhopperData();
        } catch (error) {

            container.appendChild(
                createJourneyElement(
                    "p",
                    "journeyEmptyState",
                    translateCosmereText("journey.dataError")
                )
            );

            return;
        }

        const completedIds = new Set(
            data.reading.completedBooks
        );

        const readingIds = new Set(
            data.reading.currentlyReading
        );

        const readingBooks = COSMERE_BOOKS.filter(
            book => readingIds.has(book.id)
        );

        const progress = calculateProgress(
            COSMERE_BOOKS,
            completedIds
        );

        const total = progress.total;
        const completed = progress.completed;
        const reading = readingBooks.length;
        const unread = total - completed - reading;


        /* OVERALL COSMERE PROGRESS */

        const overall = createJourneyElement(
            "div", "journeyOverall"
        );

        const ring = createJourneyElement(
            "div", "journeyProgressRing"
        );

        ring.style.setProperty(
            "--journey-progress",
            `${progress.percentage}%`
        );

        const ringValue = createJourneyElement(
            "span",
            "journeyRingValue",
            `${progress.percentage}%`
        );

        ring.setAttribute("role", "progressbar");

        ring.setAttribute(
            "aria-label",
            translateCosmereText("journey.overall")
        );

        ring.setAttribute("aria-valuemin", "0");
        ring.setAttribute("aria-valuemax", "100");

        ring.setAttribute(
            "aria-valuenow",
            String(progress.percentage)
        );

        ring.appendChild(ringValue);

        const summary = createJourneyElement(
            "div", "journeyOverallSummary"
        );

        summary.append(
            createJourneyElement(
                "h3", "",
                translateCosmereText("journey.overall")
            ),

            createJourneyElement(
                "p", "journeyOverallCount",
                translateCosmereText("progress.works", {
                    completed,
                    total
                })
            ),

            createJourneyElement(
                "p", "",
                translateCosmereText("journey.remaining", {
                    count: total - completed
                })
            )
        );

        overall.append(ring, summary);
        container.appendChild(overall);


        /* READING STATUS COUNTS */

        const stats = createJourneyElement(
            "div", "journeyStatsGrid"
        );

        const statistics = [
            { label: "completed", value: completed },
            { label: "reading", value: reading },
            { label: "unread", value: unread }
        ];

        statistics.forEach(stat => {

            const card = createJourneyElement(
                "button",
                "journeyStatCard journeyStatAction"
            );

            card.type = "button";

            card.setAttribute(
                "aria-label",
                translateCosmereText(
                    "journey.viewStatusBooks",
                    {
                        status: translateCosmereText(
                            `journey.${stat.label}`
                        )
                    }
                )
            );

            card.addEventListener("click", () => {

                openJourneyCollection(stat.label);

            });

            card.append(
                createJourneyElement(
                    "strong",
                    "journeyStatValue",
                    String(stat.value)
                ),

                createJourneyElement(
                    "span",
                    "journeyStatLabel",
                    translateCosmereText(
                        `journey.${stat.label}`
                    )
                )
            );

            stats.appendChild(card);

        });

        container.appendChild(stats);


        /* CURRENTLY READING */

        container.appendChild(
            createJourneyElement(
                "h3",
                "journeySectionHeading",
                translateCosmereText("journey.currentlyReading")
            )
        );

        const readingList = createJourneyElement(
            "div", "journeyReadingList"
        );

        if (readingBooks.length === 0) {

            readingList.appendChild(
                createJourneyElement(
                    "p",
                    "journeyEmptyState",
                    translateCosmereText("journey.noReading")
                )
            );

        } else {

            readingBooks.forEach(book => {

                const card = createJourneyElement(
                    "div", "journeyReadingCard"
                );

                const information = createJourneyElement(
                    "div", "journeyReadingInfo"
                );

                const title = createJourneyElement(
                    "h4", "", book.title
                );

                title.dir = "ltr";

                information.append(
                    title,

                    createJourneyElement(
                        "p", "",
                        localizeCosmereSeries(book.series)
                    )
                );

                information.appendChild(
                    createCompletionControl(
                        book,
                        completedIds
                    )
                );

                card.append(
                    createBookCover(book, true),
                    information
                );

                readingList.appendChild(card);

            });

        }

        container.appendChild(readingList);


        /* PROGRESS BY CATEGORY */

        container.appendChild(
            createJourneyElement(
                "h3",
                "journeySectionHeading",
                translateCosmereText("journey.bySeries")
            )
        );

        const categories = [
            {
                page: "mistbornPage",
                label: "static.mistborn"
            },
            {
                page: "stormlightPage",
                label: "static.the_stormlight_archive"
            },
            {
                page: "standalonePage",
                label: "static.standalone_works_and_other_worlds"
            },
            {
                page: "secretProjectsPage",
                label: "static.cosmere_secret_projects"
            }
        ];

        const categoryList = createJourneyElement(
            "div", "journeyCategoryList"
        );

        categories.forEach(category => {

            const books = getPageBooks(category.page);

            const categoryProgress = calculateProgress(
                books,
                completedIds
            );

            const card = createJourneyElement(
                "div", "journeyCategoryCard"
            );

            const header = createJourneyElement(
                "div", "journeyCategoryHeader"
            );

            const label = translateCosmereText(
                category.label
            );

            header.append(
                createJourneyElement("span", "", label),

                createJourneyElement(
                    "strong",
                    "",
                    `${categoryProgress.completed} / ${categoryProgress.total}`
                )
            );

            const bar = createJourneyElement(
                "progress", "journeyCategoryProgress"
            );

            bar.max = categoryProgress.total || 1;
            bar.value = categoryProgress.completed;

            bar.setAttribute("aria-label", label);

            card.append(header, bar);

            categoryList.appendChild(card);

        });

        container.appendChild(categoryList);

    }
    /* ==========================================
   PERSONAL READING COLLECTION
   ========================================== */

    function getJourneyBookStatus(bookId, data) {

        if (data.reading.completedBooks.includes(bookId)) {
            return "completed";
        }

        if (data.reading.currentlyReading.includes(bookId)) {
            return "reading";
        }

        return "unread";
    }


    function getFilteredJourneyBooks(
        data,
        query,
        status,
        category
    ) {

        const term = query.trim().toLocaleLowerCase();

        const categoryIds = category === "all"
            ? null
            : new Set(
                getPageBooks(category).map(book => book.id)
            );

        return COSMERE_BOOKS.filter(book => {

            if (categoryIds && !categoryIds.has(book.id)) {
                return false;
            }

            if (
                status !== "all" &&
                getJourneyBookStatus(book.id, data) !== status
            ) {
                return false;
            }

            const categories = Object.keys(
                COSMERE_SECTIONS
            ).filter(pageId =>
                getPageBooks(pageId).some(
                    item => item.id === book.id
                )
            );

            // Search English and Arabic metadata.
            // Spoiler descriptions are intentionally excluded.
            const searchText = [

                book.title,
                book.series,
                book.type,
                book.year,

                ...["en", "ar"].flatMap(language => {

                    const labels =
                        COSMERE_TRANSLATIONS[language];

                    return [
                        labels.series[book.series],
                        labels.types[book.type],

                        ...categories.map(pageId =>
                            labels.searchCategories[pageId]
                        )
                    ];

                })

            ].join(" ").toLocaleLowerCase();

            return searchText.includes(term);

        });

    }


    /* COMPLETION DATE */

    function createJourneyCompletionDate(book, data) {

        const timestamp =
            data.reading.completionDates[book.id];

        const element = createJourneyElement(
            "p",
            "journeyCompletionDate"
        );

        if (!timestamp) {

            element.textContent = translateCosmereText(
                "journey.unknownCompletionDate"
            );

            return element;

        }

        const date = new Date(timestamp);

        const formattedDate = new Intl.DateTimeFormat(
            currentCosmereLanguage === "ar"
                ? "ar"
                : "en",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
                calendar: "gregory"
            }
        ).format(date);

        element.textContent = translateCosmereText(
            "journey.completedOn",
            { date: formattedDate }
        );

        return element;

    }


    /* INDIVIDUAL COLLECTION CARD */

    function createJourneyCollectionCard(book, data) {

        const status = getJourneyBookStatus(
            book.id,
            data
        );

        const card = createJourneyElement(
            "article",
            "journeyCollectionCard"
        );

        card.dataset.bookId = book.id;
        card.dataset.status = status;

        const information = createJourneyElement(
            "div",
            "journeyCollectionInfo"
        );

        const title = createJourneyElement(
            "h3",
            "journeyCollectionTitle",
            book.title
        );

        title.dir = "ltr";

        const metadata = createJourneyElement(
            "p",
            "journeyCollectionMeta",
            `${localizeCosmereSeries(book.series)} • ` +
            `${localizeCosmereWorkType(book.type)} • ` +
            `${book.year}`
        );

        information.append(title, metadata);


        // Only completed books display a completion date.
        if (status === "completed") {

            information.appendChild(
                createJourneyCompletionDate(book, data)
            );

        }


        /* READING STATUS SELECTOR */

        const statusSelect = createJourneyElement(
            "select",
            "journeyBookStatus"
        );

        statusSelect.dataset.bookId = book.id;
        statusSelect.dataset.status = status;

        statusSelect.setAttribute(
            "aria-label",
            translateCosmereText(
                "journey.changeStatusAria",
                { title: book.title }
            )
        );

        ["unread", "reading", "completed"].forEach(value => {

            const option = document.createElement(
                "option"
            );

            option.value = value;

            option.textContent = translateCosmereText(
                `journey.${value}`
            );

            statusSelect.appendChild(option);

        });

        statusSelect.value = status;

        statusSelect.addEventListener("change", () => {

            const success = changeCosmereReadingStatus(
                book.id,
                statusSelect.value
            );

            if (!success) {
                statusSelect.value = status;
            }

        });

        card.append(
            createBookCover(book, true),
            information,
            statusSelect
        );

        return card;

    }


    /* RENDER THE COLLECTION */

    function renderJourneyBooks() {

        const list = document.getElementById(
            "journeyCollectionList"
        );

        const count = document.getElementById(
            "journeyCollectionCount"
        );

        if (!list || !count) return;


        // Preserve keyboard focus when a card is refreshed.
        const activeElement = document.activeElement;

        const focusedBookId =
            activeElement?.classList.contains("journeyBookStatus")
                ? activeElement.dataset.bookId
                : null;

        list.replaceChildren();

        let data;

        try {

            data = getWorldhopperData();

        } catch (error) {

            count.textContent = "";

            list.appendChild(
                createJourneyElement(
                    "p",
                    "journeyEmptyState",
                    translateCosmereText("journey.dataError")
                )
            );

            return;

        }


        const query = document.getElementById(
            "journeyBookSearch"
        ).value;

        const status = document.getElementById(
            "journeyStatusFilter"
        ).value;

        const category = document.getElementById(
            "journeyCategoryFilter"
        ).value;


        const books = getFilteredJourneyBooks(
            data,
            query,
            status,
            category
        );


        count.textContent = translateCosmereText(
            "journey.collectionCount",
            {
                matches: books.length,
                total: COSMERE_BOOKS.length
            }
        );


        if (books.length === 0) {

            list.appendChild(
                createJourneyElement(
                    "p",
                    "journeyEmptyState",
                    translateCosmereText("journey.noMatchingBooks")
                )
            );

        } else {

            books.forEach(book => {

                list.appendChild(
                    createJourneyCollectionCard(
                        book,
                        data
                    )
                );

            });

        }


        // Restore focus if the selected book is still visible.
        if (focusedBookId) {

            const replacement = Array.from(
                list.querySelectorAll(".journeyBookStatus")
            ).find(select =>
                select.dataset.bookId === focusedBookId
            );

            (replacement || count).focus({
                preventScroll: true
            });

        }

    }


    /* CLEAR COLLECTION FILTERS */

    function clearJourneyFilters() {

        document.getElementById(
            "journeyBookSearch"
        ).value = "";

        document.getElementById(
            "journeyStatusFilter"
        ).value = "all";

        document.getElementById(
            "journeyCategoryFilter"
        ).value = "all";

        renderJourneyBooks();

    }

    /* OPEN A FILTERED COLLECTION FROM OVERVIEW */

    function openJourneyCollection(status = "all") {

        document.getElementById(
            "journeyBookSearch"
        ).value = "";

        document.getElementById(
            "journeyCategoryFilter"
        ).value = "all";

        document.getElementById(
            "journeyStatusFilter"
        ).value = status;

        showJourneySection("books");

        renderJourneyBooks();

        document.getElementById(
            "journeyBookSearch"
        ).focus();

    }
    /* ==========================================
       USER PREFERENCES
       ========================================== */

    let journeyNameDirty = false;
    let journeyPreferenceMessage = "";


    /* UPDATE THE CHARACTER COUNT */

    function updateJourneyNameCount() {

        const input = document.getElementById(
            "journeyDisplayName"
        );

        const count = document.getElementById(
            "journeyNameCount"
        );

        count.textContent =
            `${input.value.length}/80`;

    }


    /* DISPLAY SAVE AND ERROR MESSAGES */

    function renderJourneyProfileMessage() {

        const message = document.getElementById(
            "journeyProfileMessage"
        );

        message.hidden = !journeyPreferenceMessage;

        message.classList.toggle(
            "isError",
            journeyPreferenceMessage === "journey.profileSaveError" ||
            journeyPreferenceMessage === "journey.dataError"
        );

        message.textContent = journeyPreferenceMessage
            ? translateCosmereText(journeyPreferenceMessage)
            : "";

    }


    /* RENDER SAVED USER PREFERENCES */

    function renderJourneyPreferences() {

        const welcome = document.getElementById(
            "journeyWelcome"
        );

        const input = document.getElementById(
            "journeyDisplayName"
        );

        const saveButton = document.getElementById(
            "journeySaveProfile"
        );

        const languageOptions = page.querySelectorAll(
            'input[name="journeyLanguage"]'
        );

        let data;

        try {

            data = getWorldhopperData();

        } catch (error) {

            welcome.hidden = true;

            input.disabled = true;
            saveButton.disabled = true;

            languageOptions.forEach(option => {
                option.disabled = true;
            });

            journeyPreferenceMessage = "journey.dataError";

            renderJourneyProfileMessage();

            return;

        }


        /* PERSONALIZED GREETING */

        welcome.textContent = translateCosmereText(
            "journey.welcome",
            { name: data.profile.displayName }
        );

        welcome.hidden = false;


        /* DISPLAY NAME */

        input.disabled = false;
        saveButton.disabled = false;

        // Preserve unfinished edits during synchronization.
        if (!journeyNameDirty) {

            input.value = data.profile.displayName;

        }

        updateJourneyNameCount();


        /* LANGUAGE PREFERENCE */

        languageOptions.forEach(option => {

            option.disabled = false;

            option.checked =
                option.value === data.profile.language;

        });


        if (journeyPreferenceMessage === "journey.dataError") {

            journeyPreferenceMessage = "";

        }

        renderJourneyProfileMessage();

    }


    /* SAVE DISPLAY NAME */

    function saveJourneyProfile(event) {

        event.preventDefault();

        const input = document.getElementById(
            "journeyDisplayName"
        );

        const displayName =
            input.value.trim() || "Worldhopper";

        try {

            getWorldhopperData();

            WorldhopperStorage.update(data => {

                data.profile.displayName = displayName;

            });

            journeyNameDirty = false;

            journeyPreferenceMessage =
                "journey.profileSaved";

            document.dispatchEvent(
                new Event("worldhopper:personal-data-changed")
            );

        } catch (error) {

            console.warn(
                "Could not save Worldhopper display name:",
                error
            );

            journeyPreferenceMessage =
                "journey.profileSaveError";

            renderJourneyProfileMessage();

        }

    }


    /* PREFERENCES INITIALIZATION */

    function initializeJourneyPreferences() {

        const form = document.getElementById(
            "journeyProfileForm"
        );

        const input = document.getElementById(
            "journeyDisplayName"
        );


        form.addEventListener(
            "submit",
            saveJourneyProfile
        );


        input.addEventListener("input", () => {

            journeyNameDirty = true;

            journeyPreferenceMessage = "";

            updateJourneyNameCount();

            renderJourneyProfileMessage();

        });


        page.querySelectorAll(
            'input[name="journeyLanguage"]'
        ).forEach(option => {

            option.addEventListener("change", () => {

                if (option.checked) {

                    setCosmereLanguage(option.value);

                }

            });

        });

    }

    /* ==========================================
       PERSONAL DATA MANAGEMENT
       ========================================== */

    let journeyDataMessage = "";
    let journeyDataError = false;
    let journeyImportBusy = false;


    /* GET VALID BOOK IDENTIFIERS */

    function getJourneyCatalogIds() {

        return COSMERE_BOOKS.map(book => book.id);

    }


    /* DISPLAY OPERATION MESSAGES */

    function setJourneyDataMessage(key, isError = false) {

        journeyDataMessage = key;
        journeyDataError = isError;

        renderJourneyDataManagement();

    }


    /* RENDER STORAGE HEALTH AND BUTTON STATES */

    function renderJourneyDataManagement() {

        const status =
            WorldhopperStorage.getStorageStatus();

        const statusElement = document.getElementById(
            "journeyStorageStatus"
        );

        const message = document.getElementById(
            "journeyDataMessage"
        );

        statusElement.dataset.status = status;

        statusElement.textContent = translateCosmereText(
            `journey.storage_${status}`
        );


        document.getElementById(
            "journeyExportBackup"
        ).disabled =
            journeyImportBusy || status !== "ready";


        document.getElementById(
            "journeyImportBackup"
        ).disabled =
            journeyImportBusy ||
            !["ready", "missing", "damaged"].includes(status);


        document.getElementById(
            "journeyExportRecovery"
        ).disabled =
            journeyImportBusy || status === "unavailable";


        document.getElementById(
            "journeyResetData"
        ).disabled =
            journeyImportBusy || status !== "ready";


        message.hidden = !journeyDataMessage;

        message.classList.toggle(
            "isError",
            journeyDataError
        );

        message.textContent = journeyDataMessage
            ? translateCosmereText(journeyDataMessage)
            : "";

    }


    /* DOWNLOAD A JSON FILE */

    function downloadJourneyJSON(json, prefix) {

        const date = new Date()
            .toISOString()
            .slice(0, 10);

        const blob = new Blob(
            [json],
            { type: "application/json;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `${prefix}-${date}.json`;

        document.body.appendChild(link);

        try {

            link.click();

        } finally {

            link.remove();

            setTimeout(() => {

                URL.revokeObjectURL(url);

            }, 30000);

        }

    }


    /* EXPORT PERSONAL DATA */

    function exportJourneyBackup() {

        try {

            const json = WorldhopperStorage.exportBackup(
                getJourneyCatalogIds()
            );

            downloadJourneyJSON(
                json,
                "worldhopper-backup"
            );

            setJourneyDataMessage(
                "journey.backupExported"
            );

        } catch (error) {

            console.warn("Backup export failed:", error);

            setJourneyDataMessage(
                "journey.exportError",
                true
            );

        }

    }


    /* EXPORT ORIGINAL RECOVERY RECORDS */

    function exportJourneyRecovery() {

        try {

            const json =
                WorldhopperStorage.exportRecoveryData();

            downloadJourneyJSON(
                json,
                "worldhopper-recovery"
            );

            setJourneyDataMessage(
                "journey.recoveryExported"
            );

        } catch (error) {

            console.warn("Recovery export failed:", error);

            setJourneyDataMessage(
                "journey.exportError",
                true
            );

        }

    }


    /* REFRESH AFTER REPLACING PERSONAL DATA */

    function refreshJourneyAfterReplacement() {

        // Discard unfinished preference edits only
        // after a confirmed import or successful reset.

        journeyNameDirty = false;
        journeyPreferenceMessage = "";

        refreshWorldhopperPersonalData();

    }


    /* IMPORT OR RECOVER A BACKUP */

    async function importJourneyBackup(event) {

        const input = event.target;
        const file = input.files?.[0];

        if (!file || journeyImportBusy) return;

        journeyImportBusy = true;

        setJourneyDataMessage("");

        try {

            // Reject excessively large files before reading.
            if (file.size > 1000000) {

                throw new Error("Backup file is too large.");

            }

            const json = await file.text();

            const ids = getJourneyCatalogIds();


            // Validate without modifying saved data.
            const backup = WorldhopperStorage.inspectBackup(
                json,
                ids
            );


            const preview = translateCosmereText(
                "journey.importPreview",
                {
                    completed:
                        backup.reading.completedBooks.length,

                    reading:
                        backup.reading.currentlyReading.length
                }
            );


            const status =
                WorldhopperStorage.getStorageStatus();

            const recovering = status === "damaged";

            if (
                !["ready", "missing", "damaged"].includes(status)
            ) {

                throw new Error(
                    "Current storage cannot be replaced safely."
                );

            }


            const warning = translateCosmereText(
                recovering
                    ? "journey.confirmRecovery"
                    : "journey.confirmImport"
            );


            const confirmed = window.confirm(
                `${preview}\n\n${warning}`
            );

            if (!confirmed) return;


            if (recovering) {

                WorldhopperStorage.recoverFromBackup(
                    json,
                    ids,
                    true
                );

            } else {

                WorldhopperStorage.importBackup(
                    json,
                    ids,
                    true
                );

            }


            journeyDataMessage = recovering
                ? "journey.recoverySuccess"
                : "journey.importSuccess";

            journeyDataError = false;

            refreshJourneyAfterReplacement();


        } catch (error) {

            console.warn("Backup import failed:", error);

            setJourneyDataMessage(
                "journey.importError",
                true
            );

        } finally {

            journeyImportBusy = false;

            // Allow the same file to be selected again.
            input.value = "";

            renderJourneyDataManagement();

        }

    }


    /* RESET PERSONAL DATA */

    function resetJourneyData() {

        const confirmed = window.confirm(
            translateCosmereText("journey.confirmReset")
        );

        if (!confirmed) return;

        try {

            WorldhopperStorage.resetPersonalData(
                getJourneyCatalogIds(),
                true
            );

            journeyDataMessage = "journey.resetSuccess";
            journeyDataError = false;

            refreshJourneyAfterReplacement();

        } catch (error) {

            console.warn("Personal data reset failed:", error);

            setJourneyDataMessage(
                "journey.resetError",
                true
            );

            // Refresh in case the reset was partially completed.
            refreshWorldhopperPersonalData();

        }

    }


    /* INITIALIZE DATA MANAGEMENT CONTROLS */

    function initializeJourneyDataManagement() {

        document.getElementById(
            "journeyExportBackup"
        ).addEventListener(
            "click",
            exportJourneyBackup
        );


        document.getElementById(
            "journeyImportBackup"
        ).addEventListener("click", () => {

            document.getElementById(
                "journeyBackupFile"
            ).click();

        });


        document.getElementById(
            "journeyBackupFile"
        ).addEventListener(
            "change",
            importJourneyBackup
        );


        document.getElementById(
            "journeyExportRecovery"
        ).addEventListener(
            "click",
            exportJourneyRecovery
        );


        document.getElementById(
            "journeyResetData"
        ).addEventListener(
            "click",
            resetJourneyData
        );

    }

    /* ==========================================
       INITIALIZATION
       ========================================== */

    navigationButtons.forEach(button => {

        button.addEventListener("click", () => {

            showJourneySection(
                button.dataset.journeySection
            );

        });

    });

    /* COLLECTION FILTER EVENTS */

    document.getElementById(
        "journeyBookSearch"
    ).addEventListener(
        "input",
        renderJourneyBooks
    );

    document.getElementById(
        "journeyStatusFilter"
    ).addEventListener(
        "change",
        renderJourneyBooks
    );

    document.getElementById(
        "journeyCategoryFilter"
    ).addEventListener(
        "change",
        renderJourneyBooks
    );

    document.getElementById(
        "journeyClearFilters"
    ).addEventListener(
        "click",
        clearJourneyFilters
    );


    // Refresh both sections after personal data changes.
    document.addEventListener(
        "worldhopper:personal-data-changed",
        () => {

            renderJourneyOverview();
            renderJourneyBooks();
            renderJourneyPreferences();
            renderJourneyDataManagement();

        }
    );

    // Overview is the default section.
    showJourneySection("overview");

    // Initialize both dashboard sections.
    renderJourneyOverview();
    renderJourneyBooks();

    // Initialize and display personal preferences.
    initializeJourneyPreferences();
    renderJourneyPreferences();

    // Initialize personal data management.
    initializeJourneyDataManagement();
    renderJourneyDataManagement();

})();