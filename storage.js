"use strict";

/* COSMERE WORLDHOPPER — PERSONAL DATA SYSTEM */
(function () {
    const STORAGE_KEY = "cosmereworldhopper_personal_data";
    const SCHEMA_VERSION = 1;
    const LEGACY_PROGRESS_KEY = "fantasyworldguide_cosmere_progress";
    const LEGACY_LANGUAGE_KEY = "cosmereworldhopper_language";

    function createDefault() {
        return {
            schemaVersion: SCHEMA_VERSION,
            profile: { displayName: "Worldhopper", language: "en" },
            reading: { completedBooks: [], currentlyReading: [], completionDates: {} },
            passport: { unlockedWorlds: [], unlockDates: {} },
            releaseWatchlist: []
        };
    }

    function requireValid(condition, message) {
        if (!condition) throw new Error(message);
    }

    function isRecord(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value)
            && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
    }

    function hasFields(value, fields) {
        return isRecord(value) && Object.keys(value).length === fields.length
            && fields.every(field => Object.hasOwn(value, field));
    }

    function isId(value) {
        return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,127}$/.test(value)
            && !["constructor", "prototype", "__proto__"].includes(value);
    }

    function isIdList(value) {
        return Array.isArray(value) && Array.from(value).every(isId)
            && new Set(value).size === value.length;
    }

    function isDateMap(value, ids) {
        return isRecord(value) && Object.entries(value).every(([id, date]) => {
            if (!ids.includes(id) || typeof date !== "string") return false;
            const parsed = new Date(date);
            return Number.isFinite(parsed.getTime()) && parsed.toISOString() === date;
        });
    }

    // Reject invalid records rather than silently discarding data.
    function validate(data) {
        requireValid(isRecord(data) && data.schemaVersion === SCHEMA_VERSION,
            "Unsupported personal data schema.");
        requireValid(hasFields(data, ["schemaVersion", "profile", "reading", "passport", "releaseWatchlist"]),
            "Invalid personal data structure.");
        requireValid(hasFields(data.profile, ["displayName", "language"])
            && typeof data.profile.displayName === "string"
            && data.profile.displayName.trim().length > 0
            && data.profile.displayName.length <= 80
            && ["en", "ar"].includes(data.profile.language), "Invalid profile.");
        requireValid(hasFields(data.reading, ["completedBooks", "currentlyReading", "completionDates"])
            && isIdList(data.reading.completedBooks) && isIdList(data.reading.currentlyReading)
            && !data.reading.currentlyReading.some(id => data.reading.completedBooks.includes(id))
            && isDateMap(data.reading.completionDates, data.reading.completedBooks), "Invalid reading data.");
        requireValid(hasFields(data.passport, ["unlockedWorlds", "unlockDates"])
            && isIdList(data.passport.unlockedWorlds)
            && isDateMap(data.passport.unlockDates, data.passport.unlockedWorlds), "Invalid passport data.");
        requireValid(isIdList(data.releaseWatchlist), "Invalid release watchlist.");
        return true;
    }

    // A separate storage adapter can be supplied for testing.
    function create(storageAdapter) {
        function getStorage() {
            return storageAdapter ?? globalThis.localStorage;
        }

        // null means no saved record; errors are never treated as empty data.
        function readSaved() {
            const raw = getStorage().getItem(STORAGE_KEY);
            if (raw === null) return null;
            const data = JSON.parse(raw);
            validate(data);
            return data;
        }

        // Loading defaults does not write anything to localStorage.
        function load() {
            return readSaved() ?? createDefault();
        }

        function save(data) {
            validate(data);
            // Do not overwrite corrupted data or an unsupported schema.
            readSaved();
            getStorage().setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        }

        // Read the latest data before applying a synchronous change.
        function update(change) {
            requireValid(typeof change === "function", "Expected an update function.");
            const data = load();
            const result = change(data);
            requireValid(result === undefined, "Update functions must modify the data directly and return nothing.");
            save(data);
            return data;
        }

        // Migrate legacy data once, without deleting the original records.
        function migrateLegacy(validBookIds) {
            const existing = readSaved();
            if (existing !== null) return existing;

            requireValid(isIdList(validBookIds), "Invalid book catalog.");
            const knownIds = new Set(validBookIds);
            const storage = getStorage();
            const rawProgress = storage.getItem(LEGACY_PROGRESS_KEY);
            const rawLanguage = storage.getItem(LEGACY_LANGUAGE_KEY);
            const data = createDefault();

            if (rawProgress !== null) {
                const ids = JSON.parse(rawProgress);

                requireValid(
                    Array.isArray(ids) &&
                    ids.every(id => knownIds.has(id)),
                    "Invalid or unknown book IDs in legacy reading progress."
                );

                data.reading.completedBooks = [...new Set(ids)];
            }

            if (rawLanguage !== null) {
                requireValid(
                    ["en", "ar"].includes(rawLanguage),
                    "Invalid legacy language preference."
                );

                data.profile.language = rawLanguage;
            }

            // Do not invent completion dates or remove the legacy keys.
            save(data);
            return data;
        }

        /* ==========================================
   BACKUP, RESTORE AND RESET
   ========================================== */

        // Export a validated personal-data record as JSON.
        function exportBackup(validBookIds) {
            const data = migrateLegacy(validBookIds);

            return JSON.stringify(data, null, 4);
        }


        // Validate a backup without changing any saved data.
        function inspectBackup(jsonText, validBookIds) {

            requireValid(
                typeof jsonText === "string" &&
                jsonText.length <= 1000000,
                "Invalid or oversized backup."
            );

            requireValid(
                isIdList(validBookIds),
                "Invalid book catalog."
            );

            const data = JSON.parse(jsonText);

            validate(data);

            const knownIds = new Set(validBookIds);

            requireValid(
                [
                    ...data.reading.completedBooks,
                    ...data.reading.currentlyReading
                ].every(id => knownIds.has(id)),
                "Backup contains unknown book IDs."
            );

            return data;
        }


        // Replace personal data only after validation and confirmation.
        function importBackup(
            jsonText,
            validBookIds,
            confirmed = false
        ) {

            requireValid(
                confirmed === true,
                "Import requires confirmation."
            );

            const data = inspectBackup(
                jsonText,
                validBookIds
            );

            save(data);

            return data;
        }


        // Reset only Worldhopper's personal and legacy storage keys.
        function resetPersonalData(
            validBookIds,
            confirmed = false
        ) {

            requireValid(
                confirmed === true,
                "Reset requires confirmation."
            );

            // Ensure a valid current record exists before removing legacy data.
            migrateLegacy(validBookIds);

            const storage = getStorage();
            const data = createDefault();

            // Save the empty record before removing legacy data.
            save(data);

            // Remove legacy records only after saving succeeds.
            storage.removeItem(LEGACY_PROGRESS_KEY);
            storage.removeItem(LEGACY_LANGUAGE_KEY);

            return data;
        }


        /* ==========================================
   STORAGE HEALTH AND DATA RECOVERY
   ========================================== */

        // Check the current personal record without modifying it.
        function getStorageStatus() {

            let raw;

            try {
                raw = getStorage().getItem(STORAGE_KEY);
            } catch {
                return "unavailable";
            }

            if (raw === null) return "missing";

            try {

                const data = JSON.parse(raw);

                if (
                    isRecord(data) &&
                    Object.hasOwn(data, "schemaVersion") &&
                    data.schemaVersion !== SCHEMA_VERSION
                ) {
                    return "unsupported";
                }

                validate(data);

                return "ready";

            } catch {
                return "damaged";
            }
        }


        // Export original records, including damaged data,
        // without modifying or deleting anything.
        function exportRecoveryData() {

            const storage = getStorage();

            return JSON.stringify({
                recoveryFormat: 1,

                records: {
                    [STORAGE_KEY]:
                        storage.getItem(STORAGE_KEY),

                    [LEGACY_PROGRESS_KEY]:
                        storage.getItem(LEGACY_PROGRESS_KEY),

                    [LEGACY_LANGUAGE_KEY]:
                        storage.getItem(LEGACY_LANGUAGE_KEY)
                }

            }, null, 4);
        }


        // Explicitly replace a damaged record with a valid backup.
        function recoverFromBackup(
            jsonText,
            validBookIds,
            confirmed = false
        ) {

            requireValid(
                confirmed === true,
                "Recovery requires confirmation."
            );

            const data = inspectBackup(
                jsonText,
                validBookIds
            );

            requireValid(
                getStorageStatus() === "damaged",
                "Recovery requires a damaged personal record."
            );

            getStorage().setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            return data;
        }


        return Object.freeze({
            createDefault,
            validate,
            readSaved,
            load,
            save,
            update,
            migrateLegacy,
            exportBackup,
            inspectBackup,
            importBackup,
            resetPersonalData,
            getStorageStatus,
            exportRecoveryData,
            recoverFromBackup
        });
    }

    // Expose the API without reading or writing browser storage on startup.
    globalThis.WorldhopperStorage = Object.freeze({
        key: STORAGE_KEY,
        version: SCHEMA_VERSION,
        ...create(),
        create
    });
})();
