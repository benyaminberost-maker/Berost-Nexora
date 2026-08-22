/* =========================================================
   BEROST NEXORA
   APP.JS
========================================================= */

"use strict";

/* =========================================================
   STORAGE
========================================================= */

const STORAGE_KEY = "berost_nexora_settings_v1";
const SHORTCUTS_KEY = "berost_nexora_shortcuts_v1";
const HISTORY_KEY = "berost_nexora_history_v1";


/* =========================================================
   DEFAULT SETTINGS
========================================================= */

const defaultSettings = {

    theme: "system",

    accentColor: "#5865f2",

    backgroundColor: "",

    glassOpacity: 78,

    searchEngine: "google",

    highPerformance: false,

    reduceMotion: false,

    searchSuggestions: true,

    historyEnabled: true,

    backgroundImage: "",

    profile: {
        loggedIn: false,
        provider: "",
        name: "مهمان",
        email: "",
        avatar: ""
    }

};


/* =========================================================
   SEARCH ENGINES
========================================================= */

const searchEngines = {

    google: {
        name: "Google",
        icon: "G",
        url: "https://www.google.com/search?q="
    },

    bing: {
        name: "Bing",
        icon: "B",
        url: "https://www.bing.com/search?q="
    },

    duckduckgo: {
        name: "DuckDuckGo",
        icon: "🦆",
        url: "https://duckduckgo.com/?q="
    },

    brave: {
        name: "Brave Search",
        icon: "🦁",
        url: "https://search.brave.com/search?q="
    },

    yahoo: {
        name: "Yahoo",
        icon: "Y",
        url: "https://search.yahoo.com/search?p="
    },

    ecosia: {
        name: "Ecosia",
        icon: "E",
        url: "https://www.ecosia.org/search?q="
    },

    startpage: {
        name: "Startpage",
        icon: "S",
        url: "https://www.startpage.com/sp/search?query="
    }

};


/* =========================================================
   DOM
========================================================= */

const $ = (selector) =>
    document.querySelector(selector);

const $$ = (selector) =>
    document.querySelectorAll(selector);


const searchInput =
    $("#searchInput");

const searchIconButton =
    $("#searchIconButton");

const voiceSearchButton =
    $("#voiceSearchButton");

const engineButton =
    $("#engineButton");

const engineMenu =
    $("#engineMenu");

const engineIcon =
    $("#engineIcon");

const engineName =
    $("#engineName");

const searchSuggestions =
    $("#searchSuggestions");

const themeButton =
    $("#themeButton");

const settingsButton =
    $("#settingsButton");

const profileButton =
    $("#profileButton");

const settingsPanel =
    $("#settingsPanel");

const profilePanel =
    $("#profilePanel");

const shortcutModal =
    $("#shortcutModal");

const themeStudioModal =
    $("#themeStudioModal");

const toast =
    $("#toast");

const toastMessage =
    $("#toastMessage");


/* =========================================================
   LOAD SETTINGS
========================================================= */

function loadSettings() {

    try {

        const saved =
            localStorage.getItem(STORAGE_KEY);

        if (!saved) {

            return structuredClone(defaultSettings);

        }

        const parsed =
            JSON.parse(saved);

        return {

            ...structuredClone(defaultSettings),

            ...parsed,

            profile: {

                ...defaultSettings.profile,

                ...(parsed.profile || {})

            }

        };

    } catch (error) {

        console.warn(
            "Nexora settings could not be loaded:",
            error
        );

        return structuredClone(defaultSettings);

    }

}


let settings =
    loadSettings();


/* =========================================================
   SAVE SETTINGS
========================================================= */

function saveSettings() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(settings)
        );

    } catch (error) {

        console.warn(
            "Nexora settings could not be saved:",
            error
        );

    }

}


/* =========================================================
   SHORTCUTS
========================================================= */

const defaultShortcuts = [

    {
        name: "Google",
        url: "https://www.google.com",
        icon: "G"
    },

    {
        name: "YouTube",
        url: "https://www.youtube.com",
        icon: "▶"
    },

    {
        name: "Gmail",
        url: "https://mail.google.com",
        icon: "✉"
    },

    {
        name: "Bing",
        url: "https://www.bing.com",
        icon: "B"
    },

    {
        name: "Microsoft",
        url: "https://www.microsoft.com",
        icon: "▦"
    },

    {
        name: "GitHub",
        url: "https://github.com",
        icon: "⌘"
    }

];


function loadShortcuts() {

    try {

        const saved =
            localStorage.getItem(
                SHORTCUTS_KEY
            );

        if (!saved) {

            return [
                ...defaultShortcuts
            ];

        }

        const parsed =
            JSON.parse(saved);

        if (!Array.isArray(parsed)) {

            return [
                ...defaultShortcuts
            ];

        }

        return parsed;

    } catch {

        return [
            ...defaultShortcuts
        ];

    }

}


let shortcuts =
    loadShortcuts();


function saveShortcuts() {

    localStorage.setItem(
        SHORTCUTS_KEY,
        JSON.stringify(shortcuts)
    );

}


/* =========================================================
   HISTORY
========================================================= */

function loadHistory() {

    try {

        const saved =
            localStorage.getItem(
                HISTORY_KEY
            );

        if (!saved) {
            return [];
        }

        const parsed =
            JSON.parse(saved);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch {

        return [];

    }

}


let history =
    loadHistory();


function saveHistory() {

    if (!settings.historyEnabled) {
        return;
    }

    localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history.slice(0, 100))
    );

}


function addHistory(query) {

    if (!settings.historyEnabled) {
        return;
    }

    query =
        String(query).trim();

    if (!query) {
        return;
    }

    history =
        history.filter(
            item =>
                item.query.toLowerCase() !==
                query.toLowerCase()
        );

    history.unshift({

        query,

        engine:
            settings.searchEngine,

        time:
            Date.now()

    });

    history =
        history.slice(0, 100);

    saveHistory();

}


/* =========================================================
   TOAST
========================================================= */

let toastTimer = null;


function showToast(message) {

    if (!toast || !toastMessage) {
        return;
    }

    toastMessage.textContent =
        message;

    toast.classList.add(
        "show"
    );

    clearTimeout(toastTimer);

    toastTimer =
        setTimeout(() => {

            toast.classList.remove(
                "show"
            );

        }, 2500);

}


/* =========================================================
   SEARCH
========================================================= */

function performSearch(value) {

    const query =
        String(value || "").trim();

    if (!query) {

        searchInput.focus();

        return;

    }

    addHistory(query);

    const engine =
        searchEngines[
            settings.searchEngine
        ] || searchEngines.google;

    const url =
        engine.url +
        encodeURIComponent(query);

    window.location.href =
        url;

}


searchInput?.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter"
        ) {

            event.preventDefault();

            performSearch(
                searchInput.value
            );

        }

    }
);


searchIconButton?.addEventListener(
    "click",
    () => {

        performSearch(
            searchInput.value
        );

    }
);


/* =========================================================
   ENGINE MENU
========================================================= */

function updateEngineUI() {

    const engine =
        searchEngines[
            settings.searchEngine
        ];

    if (!engine) {
        return;
    }

    engineIcon.textContent =
        engine.icon;

    engineName.textContent =
        engine.name;

}


function toggleEngineMenu() {

    if (!engineMenu) {
        return;
    }

    engineMenu.hidden =
        !engineMenu.hidden;

}


engineButton?.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        toggleEngineMenu();

    }
);


$$(
    "#engineMenu button"
).forEach(button => {

    button.addEventListener(
        "click",
        () => {

            const engine =
                button.dataset.engine;

            if (
                !searchEngines[engine]
            ) {
                return;
            }

            settings.searchEngine =
                engine;

            saveSettings();

            updateEngineUI();

            engineMenu.hidden =
                true;

            showToast(
                `موتور جست‌وجو: ${searchEngines[engine].name}`
            );

        }
    );

});


document.addEventListener(
    "click",
    event => {

        if (
            engineMenu &&
            !engineMenu.contains(event.target) &&
            !engineButton?.contains(event.target)
        ) {

            engineMenu.hidden =
                true;

        }

    }
);


/* =========================================================
   VOICE SEARCH
========================================================= */

let recognition = null;
let isListening = false;


function setupVoiceSearch() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        voiceSearchButton?.setAttribute(
            "title",
            "جست‌وجوی صوتی در این مرورگر پشتیبانی نمی‌شود"
        );

        return;

    }

    recognition =
        new SpeechRecognition();

    recognition.lang =
        document.documentElement.lang === "fa"
            ? "fa-IR"
            : "en-US";

    recognition.continuous =
        false;

    recognition.interimResults =
        true;

    recognition.maxAlternatives =
        1;


    recognition.onstart = () => {

        isListening = true;

        voiceSearchButton
            ?.classList
            .add("listening");

        showToast(
            "در حال شنیدن..."
        );

    };


    recognition.onresult =
        event => {

            let text = "";

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {

                text +=
                    event.results[i][0].transcript;

            }

            searchInput.value =
                text.trim();

        };


    recognition.onend = () => {

        isListening = false;

        voiceSearchButton
            ?.classList
            .remove("listening");

        if (
            searchInput.value.trim()
        ) {

            performSearch(
                searchInput.value
            );

        }

    };


    recognition.onerror =
        event => {

            isListening = false;

            voiceSearchButton
                ?.classList
                .remove("listening");

            if (
                event.error ===
                "not-allowed"
            ) {

                showToast(
                    "دسترسی میکروفون مجاز نیست"
                );

            } else {

                showToast(
                    "جست‌وجوی صوتی با مشکل مواجه شد"
                );

            }

        };

}


voiceSearchButton?.addEventListener(
    "click",
    () => {

        if (!recognition) {

            showToast(
                "مرورگر شما از جست‌وجوی صوتی پشتیبانی نمی‌کند"
            );

            return;

        }

        if (isListening) {

            recognition.stop();

        } else {

            try {

                recognition.start();

            } catch {

                // جلوگیری از خطای شروع دوباره
            }

        }

    }
);


/* =========================================================
   THEME
========================================================= */

function applyTheme() {

    document.body.classList.remove(
        "dark",
        "gaming"
    );

    let activeTheme =
        settings.theme;


    if (activeTheme === "system") {

        const prefersDark =
            window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;

        activeTheme =
            prefersDark
                ? "dark"
                : "light";

    }


    if (
        activeTheme === "dark"
    ) {

        document.body.classList.add(
            "dark"
        );

        if (themeButton) {

            themeButton.innerHTML =
                '<i class="fa-solid fa-sun"></i>';

        }

    } else if (
        activeTheme === "gaming"
    ) {

        document.body.classList.add(
            "gaming"
        );

        if (themeButton) {

            themeButton.innerHTML =
                '<i class="fa-solid fa-gamepad"></i>';

        }

    } else {

        if (themeButton) {

            themeButton.innerHTML =
                '<i class="fa-solid fa-moon"></i>';

        }

    }


    if (
        settings.reduceMotion
    ) {

        document.body.classList.add(
            "reduce-motion"
        );

    } else {

        document.body.classList.remove(
            "reduce-motion"
        );

    }


    if (
        settings.highPerformance
    ) {

        document.body.classList.add(
            "performance-mode"
        );

    } else {

        document.body.classList.remove(
            "performance-mode"
        );

    }


    applyCustomTheme();

}


function applyCustomTheme() {

    const root =
        document.documentElement;

    if (settings.accentColor) {

        root.style.setProperty(
            "--accent",
            settings.accentColor
        );

    }


    if (settings.backgroundColor) {

        root.style.setProperty(
            "--bg",
            settings.backgroundColor
        );

    }


    if (
        settings.backgroundImage
    ) {

        document.body.style.backgroundImage =
            `url("${settings.backgroundImage}")`;

        document.body.style.backgroundSize =
            "cover";

        document.body.style.backgroundAttachment =
            "fixed";

    } else {

        document.body.style.backgroundImage =
            "";

    }


    const opacity =
        Math.max(
            0,
            Math.min(
                100,
                Number(
                    settings.glassOpacity
                )
            )
        ) / 100;

    root.style.setProperty(
        "--glass-opacity",
        opacity
    );

}


function setTheme(theme) {

    const allowed = [
        "system",
        "light",
        "dark",
        "gaming"
    ];

    if (!allowed.includes(theme)) {
        return;
    }

    settings.theme =
        theme;

    saveSettings();

    applyTheme();

    showToast(
        `تم ${themeLabel(theme)} فعال شد`
    );

}


function themeLabel(theme) {

    const labels = {

        system: "سیستم",

        light: "روشن",

        dark: "تاریک",

        gaming: "گیمینگ"

    };

    return labels[theme] ||
        theme;

}


themeButton?.addEventListener(
    "click",
    () => {

        const order = [
            "system",
            "light",
            "dark",
            "gaming"
        ];

        const current =
            order.indexOf(
                settings.theme
            );

        const next =
            order[
                (current + 1) %
                order.length
            ];

        setTheme(next);

    }
);


/* =========================================================
   SETTINGS PANEL
========================================================= */

function openPanel(panel) {

    if (!panel) {
        return;
    }

    panel.hidden =
        false;

}


function closePanel(panel) {

    if (!panel) {
        return;
    }

    panel.hidden =
        true;

}


settingsButton?.addEventListener(
    "click",
    () => {

        closePanel(profilePanel);

        openPanel(settingsPanel);

    }
);


$("#closeSettingsButton")
    ?.addEventListener(
        "click",
        () => {

            closePanel(
                settingsPanel
            );

        }
    );


profileButton?.addEventListener(
    "click",
    () => {

        closePanel(settingsPanel);

        openPanel(profilePanel);

    }
);


$("#closeProfileButton")
    ?.addEventListener(
        "click",
        () => {

            closePanel(
                profilePanel
            );

        }
    );


document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape"
        ) {

            closePanel(
                settingsPanel
            );

            closePanel(
                profilePanel
            );

            closeModal(
                shortcutModal
            );

            closeModal(
                themeStudioModal
            );

            if (engineMenu) {
                engineMenu.hidden = true;
            }

        }

    }
);


/* =========================================================
   SETTING ROWS
========================================================= */

$$(
    ".setting-row[data-setting]"
).forEach(button => {

    button.addEventListener(
        "click",
        () => {

            setTheme(
                button.dataset.setting
            );

        }
    );

});


/* =========================================================
   SETTINGS SWITCHES
========================================================= */

const highPerformance =
    $("#highPerformance");

const reduceMotion =
    $("#reduceMotion");

const searchSuggestionsEnabled =
    $("#searchSuggestionsEnabled");

const historyEnabled =
    $("#historyEnabled");


function loadSettingsUI() {

    if (highPerformance) {

        highPerformance.checked =
            !!settings.highPerformance;

    }

    if (reduceMotion) {

        reduceMotion.checked =
            !!settings.reduceMotion;

    }

    if (searchSuggestionsEnabled) {

        searchSuggestionsEnabled.checked =
            !!settings.searchSuggestions;

    }

    if (historyEnabled) {

        historyEnabled.checked =
            !!settings.historyEnabled;

    }

}


highPerformance?.addEventListener(
    "change",
    () => {

        settings.highPerformance =
            highPerformance.checked;

        saveSettings();

        applyTheme();

    }
);


reduceMotion?.addEventListener(
    "change",
    () => {

        settings.reduceMotion =
            reduceMotion.checked;

        saveSettings();

        applyTheme();

    }
);


searchSuggestionsEnabled?.addEventListener(
    "change",
    () => {

        settings.searchSuggestions =
            searchSuggestionsEnabled.checked;

        saveSettings();

    }
);


historyEnabled?.addEventListener(
    "change",
    () => {

        settings.historyEnabled =
            historyEnabled.checked;

        saveSettings();

    }
);


/* =========================================================
   QUICK ACCESS
========================================================= */

function renderShortcuts() {

    const grid =
        $("#quickAccessGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";


    shortcuts.forEach(
        (shortcut, index) => {

            const button =
                document.createElement(
                    "button"
                );

            button.className =
                "quick-card";

            button.dataset.index =
                index;

            button.innerHTML = `

                <div class="quick-icon">
                    ${escapeHTML(
                        shortcut.icon ||
                        getInitial(
                            shortcut.name
                        )
                    )}
                </div>

                <span>
                    ${escapeHTML(
                        shortcut.name
                    )}
                </span>

            `;


            button.addEventListener(
                "click",
                () => {

                    openShortcut(
                        shortcut.url
                    );

                }
            );


            button.addEventListener(
                "contextmenu",
                event => {

                    event.preventDefault();

                    removeShortcut(
                        index
                    );

                }
            );


            grid.appendChild(
                button
            );

        }
    );


    const addCard =
        document.createElement(
            "button"
        );

    addCard.id =
        "quickAddCard";

    addCard.className =
        "quick-card add-shortcut-card";

    addCard.innerHTML = `

        <div class="quick-icon">
            <i class="fa-solid fa-plus"></i>
        </div>

        <span>افزودن</span>

    `;


    addCard.addEventListener(
        "click",
        openShortcutModal
    );


    grid.appendChild(
        addCard
    );

}


function openShortcut(url) {

    if (!url) {
        return;
    }

    window.location.href =
        url;

}


function getInitial(name) {

    return String(name || "N")
        .trim()
        .charAt(0)
        .toUpperCase();

}


function escapeHTML(value) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        value;

    return div.innerHTML;

}


function removeShortcut(index) {

    if (
        index < 0 ||
        index >= shortcuts.length
    ) {
        return;
    }

    const name =
        shortcuts[index].name;

    shortcuts.splice(
        index,
        1
    );

    saveShortcuts();

    renderShortcuts();

    showToast(
        `${name} حذف شد`
    );

}


/* =========================================================
   SHORTCUT MODAL
========================================================= */

function openShortcutModal() {

    shortcutModal.hidden =
        false;

    $("#shortcutName").value =
        "";

    $("#shortcutUrl").value =
        "";

    setTimeout(
        () => {
            $("#shortcutName")?.focus();
        },
        50
    );

}


function closeModal(modal) {

    if (modal) {
        modal.hidden = true;
    }

}


$("#addShortcutButton")
    ?.addEventListener(
        "click",
        openShortcutModal
    );


$("#quickAddCard")
    ?.addEventListener(
        "click",
        openShortcutModal
    );


$("#closeShortcutModal")
    ?.addEventListener(
        "click",
        () => {

            closeModal(
                shortcutModal
            );

        }
    );


$("#saveShortcutButton")
    ?.addEventListener(
        "click",
        () => {

            const name =
                $("#shortcutName")
                    .value
                    .trim();

            let url =
                $("#shortcutUrl")
                    .value
                    .trim();


            if (!name || !url) {

                showToast(
                    "نام و آدرس سایت را وارد کنید"
                );

                return;

            }


            if (
                !/^https?:\/\//i.test(
                    url
                )
            ) {

                url =
                    "https://" + url;

            }


            try {

                new URL(url);

            } catch {

                showToast(
                    "آدرس سایت معتبر نیست"
                );

                return;

            }


            shortcuts.push({

                name,

                url,

                icon:
                    getInitial(name)

            });


            saveShortcuts();

            renderShortcuts();

            closeModal(
                shortcutModal
            );

            showToast(
                "سایت اضافه شد"
            );

        }
    );


/* =========================================================
   THEME STUDIO
========================================================= */

$("#themeStudioButton")
    ?.addEventListener(
        "click",
        () => {

            themeStudioModal.hidden =
                false;

            $("#accentColor").value =
                settings.accentColor ||
                "#5865f2";

            $("#backgroundColor").value =
                settings.backgroundColor ||
                "#080a0f";

            $("#glassOpacity").value =
                settings.glassOpacity ||
                78;

        }
    );


$("#closeThemeStudio")
    ?.addEventListener(
        "click",
        () => {

            closeModal(
                themeStudioModal
            );

        }
    );


$("#saveThemeButton")
    ?.addEventListener(
        "click",
        () => {

            settings.accentColor =
                $("#accentColor").value;

            settings.backgroundColor =
                $("#backgroundColor").value;

            settings.glassOpacity =
                Number(
                    $("#glassOpacity").value
                );

            saveSettings();

            applyTheme();

            closeModal(
                themeStudioModal
            );

            showToast(
                "تم اختصاصی ذخیره شد"
            );

        }
    );


/* =========================================================
   BACKGROUND IMAGE
========================================================= */

const backgroundFileInput =
    $("#backgroundFileInput");


$("#backgroundButton")
    ?.addEventListener(
        "click",
        () => {

            backgroundFileInput?.click();

        }
    );


backgroundFileInput?.addEventListener(
    "change",
    event => {

        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }


        if (
            !file.type.startsWith(
                "image/"
            )
        ) {

            showToast(
                "لطفاً یک تصویر انتخاب کنید"
            );

            return;

        }


        const reader =
            new FileReader();


        reader.onload =
            () => {

                settings.backgroundImage =
                    reader.result;

                saveSettings();

                applyTheme();

                showToast(
                    "پس‌زمینه ذخیره شد"
                );

            };


        reader.readAsDataURL(
            file
        );

    }
);


/* =========================================================
   EXPORT SETTINGS
========================================================= */

$("#exportSettingsButton")
    ?.addEventListener(
        "click",
        () => {

            const data = {

                version: 1,

                exportedAt:
                    new Date().toISOString(),

                settings,

                shortcuts,

                history:
                    settings.historyEnabled
                        ? history
                        : []

            };


            const blob =
                new Blob(
                    [
                        JSON.stringify(
                            data,
                            null,
                            2
                        )
                    ],
                    {
                        type:
                            "application/json"
                    }
                );


            const url =
                URL.createObjectURL(
                    blob
                );


            const a =
                document.createElement(
                    "a"
                );

            a.href =
                url;

            a.download =
                "nexora-backup.json";

            a.click();


            URL.revokeObjectURL(
                url
            );


            showToast(
                "پشتیبان تنظیمات ساخته شد"
            );

        }
    );


/* =========================================================
   IMPORT SETTINGS
========================================================= */

const themeImportInput =
    $("#themeImportInput");


$("#importSettingsButton")
    ?.addEventListener(
        "click",
        () => {

            themeImportInput?.click();

        }
    );


themeImportInput?.addEventListener(
    "change",
    event => {

        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }


        const reader =
            new FileReader();


        reader.onload =
            () => {

                try {

                    const data =
                        JSON.parse(
                            reader.result
                        );


                    if (
                        data.settings
                    ) {

                        settings = {

                            ...structuredClone(
                                defaultSettings
                            ),

                            ...data.settings,

                            profile: {

                                ...defaultSettings.profile,

                                ...(data.settings.profile || {})

                            }

                        };

                    }


                    if (
                        Array.isArray(
                            data.shortcuts
                        )
                    ) {

                        shortcuts =
                            data.shortcuts;

                    }


                    if (
                        Array.isArray(
                            data.history
                        )
                    ) {

                        history =
                            data.history;

                    }


                    saveSettings();

                    saveShortcuts();

                    saveHistory();

                    applyTheme();

                    loadSettingsUI();

                    renderShortcuts();

                    updateProfileUI();

                    showToast(
                        "تنظیمات بازیابی شد"
                    );


                } catch {

                    showToast(
                        "فایل تنظیمات معتبر نیست"
                    );

                }

            };


        reader.readAsText(
            file
        );

    }
);


/* =========================================================
   PROFILE
========================================================= */

function updateProfileUI() {

    const name =
        settings.profile?.name ||
        "مهمان";

    const email =
        settings.profile?.email ||
        "برای اتصال حساب وارد شوید";


    $("#profileName").textContent =
        name;

    $("#accountName").textContent =
        name;

    $("#accountEmail").textContent =
        email;


    const avatar =
        settings.profile?.avatar;


    const smallAvatar =
        $("#profileAvatar");

    const largeAvatar =
        $("#largeProfileAvatar");


    if (avatar) {

        smallAvatar.innerHTML =
            `<img src="${escapeAttribute(avatar)}"
                  alt="Profile"
                  style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`;

        largeAvatar.innerHTML =
            `<img src="${escapeAttribute(avatar)}"
                  alt="Profile"
                  style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`;

    } else {

        smallAvatar.innerHTML =
            '<i class="fa-solid fa-user"></i>';

        largeAvatar.innerHTML =
            '<i class="fa-solid fa-user"></i>';

    }


    const services =
        $("#accountServices");


    if (
        services &&
        settings.profile.loggedIn
    ) {

        services.hidden =
            false;

    } else if (services) {

        services.hidden =
            true;

    }

}


function escapeAttribute(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

}


/* =========================================================
   GOOGLE / MICROSOFT PLACEHOLDER
========================================================= */

$("#googleLoginButton")
    ?.addEventListener(
        "click",
        () => {

            /*
                OAuth واقعی در نسخه بعدی
                با Backend / Supabase
                پیاده‌سازی می‌شود.

                اینجا فعلاً کاربر را
                به صفحه رسمی Google می‌بریم.
            */

            window.open(
                "https://accounts.google.com/",
                "_blank",
                "noopener,noreferrer"
            );

        }
    );


$("#microsoftLoginButton")
    ?.addEventListener(
        "click",
        () => {

            window.open(
                "https://login.microsoftonline.com/",
                "_blank",
                "noopener,noreferrer"
            );

        }
    );


/* =========================================================
   CLOCK
========================================================= */

function updateClock() {

    const now =
        new Date();


    const clock =
        $("#clock");

    const date =
        $("#date");


    if (clock) {

        clock.textContent =
            now.toLocaleTimeString(
                "fa-IR",
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

    }


    if (date) {

        date.textContent =
            now.toLocaleDateString(
                "fa-IR",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long"
                }
            );

    }

}


updateClock();

setInterval(
    updateClock,
    1000
);


/* =========================================================
   NETWORK
========================================================= */

function updateNetworkStatus() {

    const status =
        $("#networkStatus");

    if (!status) {
        return;
    }

    if (navigator.onLine) {

        status.textContent =
            "آنلاین";

    } else {

        status.textContent =
            "آفلاین";

    }

}


window.addEventListener(
    "online",
    () => {

        updateNetworkStatus();

        showToast(
            "اتصال اینترنت برقرار شد"
        );

    }
);


window.addEventListener(
    "offline",
    () => {

        updateNetworkStatus();

        showToast(
            "اتصال اینترنت قطع شد"
        );

    }
);


/* =========================================================
   NAVIGATION
========================================================= */

function showPage(pageName) {

    const pages = {

        home:
            $("#homePage"),

        bookmarks:
            $("#bookmarksPage"),

        history:
            $("#historyPage")

    };


    Object.entries(pages)
        .forEach(
            ([name, page]) => {

                if (!page) {
                    return;
                }

                const active =
                    name === pageName;

                page.hidden =
                    !active;

                page.classList.toggle(
                    "active-page",
                    active
                );

            }
        );


    $$(
        ".nav-button, .mobile-nav-button"
    ).forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page ===
            pageName
        );

    });


    if (
        pageName === "history"
    ) {

        renderHistory();

    }


    if (
        pageName === "bookmarks"
    ) {

        renderBookmarks();

    }

}


$$(
    ".nav-button[data-page], .mobile-nav-button[data-page]"
).forEach(button => {

    button.addEventListener(
        "click",
        () => {

            showPage(
                button.dataset.page
            );

        }
    );

});


$("#mobileSearchButton")
    ?.addEventListener(
        "click",
        () => {

            showPage("home");

            setTimeout(
                () => {

                    searchInput?.focus();

                    window.scrollTo({
                        top: 0,
                        behavior: "smooth"
                    });

                },
                50
            );

        }
    );


$("#mobileSettingsButton")
    ?.addEventListener(
        "click",
        () => {

            openPanel(
                settingsPanel
            );

        }
    );


/* =========================================================
   BOOKMARKS
========================================================= */

function renderBookmarks() {

    const container =
        $("#bookmarksContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";


    shortcuts.forEach(
        shortcut => {

            const card =
                document.createElement(
                    "button"
                );

            card.className =
                "quick-card";

            card.innerHTML = `

                <div class="quick-icon">
                    ${escapeHTML(
                        shortcut.icon ||
                        getInitial(shortcut.name)
                    )}
                </div>

                <span>
                    ${escapeHTML(
                        shortcut.name
                    )}
                </span>

            `;


            card.addEventListener(
                "click",
                () => {

                    openShortcut(
                        shortcut.url
                    );

                }
            );


            container.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   HISTORY UI
========================================================= */

function renderHistory() {

    const container =
        $("#historyContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";


    if (!history.length) {

        container.innerHTML = `

            <div class="widget">
                <i class="fa-solid fa-clock"></i>

                <div>
                    <strong>
                        تاریخچه‌ای وجود ندارد
                    </strong>

                    <span>
                        جست‌وجوهای شما اینجا نمایش داده می‌شوند.
                    </span>
                </div>
            </div>

        `;

        return;

    }


    history.forEach(
        item => {

            const row =
                document.createElement(
                    "button"
                );

            row.style.cssText = `

                width:100%;
                display:flex;
                align-items:center;
                gap:12px;
                padding:14px;
                border:1px solid var(--border);
                border-radius:14px;
                background:var(--surface);
                color:var(--text);
                cursor:pointer;
                text-align:right;

            `;


            const time =
                new Date(
                    item.time
                ).toLocaleString(
                    "fa-IR",
                    {
                        dateStyle: "short",
                        timeStyle: "short"
                    }
                );


            row.innerHTML = `

                <i class="fa-solid fa-magnifying-glass"></i>

                <div style="display:flex;flex-direction:column;gap:4px;flex:1;">

                    <strong>
                        ${escapeHTML(item.query)}
                    </strong>

                    <small style="color:var(--text-soft);">
                        ${escapeHTML(time)}
                    </small>

                </div>

            `;


            row.addEventListener(
                "click",
                () => {

                    showPage("home");

                    searchInput.value =
                        item.query;

                    performSearch(
                        item.query
                    );

                }
            );


            container.appendChild(
                row
            );

        }
    );

}


$("#clearHistoryButton")
    ?.addEventListener(
        "click",
        () => {

            history = [];

            localStorage.removeItem(
                HISTORY_KEY
            );

            renderHistory();

            showToast(
                "تاریخچه پاک شد"
            );

        }
    );


/* =========================================================
   KEYBOARD SHORTCUTS
========================================================= */

document.addEventListener(
    "keydown",
    event => {

        /*
            Ctrl + K
            تمرکز روی جست‌وجو
        */

        if (
            (event.ctrlKey ||
             event.metaKey) &&
            event.key.toLowerCase() === "k"
        ) {

            event.preventDefault();

            searchInput?.focus();

            searchInput?.select();

        }


        /*
            /
            تمرکز سریع
        */

        if (
            event.key === "/" &&
            document.activeElement !== searchInput &&
            !event.ctrlKey &&
            !event.metaKey
        ) {

            event.preventDefault();

            searchInput?.focus();

        }

    }
);


/* =========================================================
   SYSTEM THEME LISTENER
========================================================= */

const systemTheme =
    window.matchMedia(
        "(prefers-color-scheme: dark)"
    );


systemTheme.addEventListener?.(
    "change",
    () => {

        if (
            settings.theme === "system"
        ) {

            applyTheme();

        }

    }
);


/* =========================================================
   INITIALIZATION
========================================================= */

function initializeNexora() {

    updateEngineUI();

    loadSettingsUI();

    applyTheme();

    renderShortcuts();

    updateProfileUI();

    updateNetworkStatus();

    setupVoiceSearch();

    showPage("home");

}


initializeNexora();


/* =========================================================
   DEBUG API
   برای توسعه‌دهنده
========================================================= */

window.Nexora = {

    settings,

    searchEngines,

    performSearch,

    setTheme,

    showToast,

    saveSettings,

    renderShortcuts

};