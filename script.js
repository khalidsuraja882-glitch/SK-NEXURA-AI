
// ==========================================
// SK NEXORA AI
// MAIN JAVASCRIPT
// Powered by SK KHALEED STUDIO
// ==========================================

const $ = (selector) => document.querySelector(selector);

// ==========================================
// APPLICATION STATE
// ==========================================

const state = {
    user: JSON.parse(localStorage.getItem("sk_nexora_user") || "null"),
    history: JSON.parse(localStorage.getItem("sk_nexora_history") || "[]"),
    language: "English",
    darkMode: true,
    notifications: true,
    selectedImage: null,
    photo: ""
};

const views = [
    "welcome",
    "signup",
    "login",
    "workspace",
    "settings",
    "profile"
];

// ==========================================
// STORAGE
// ==========================================

function saveData() {
    localStorage.setItem(
        "sk_nexora_user",
        JSON.stringify(state.user)
    );

    localStorage.setItem(
        "sk_nexora_history",
        JSON.stringify(state.history)
    );

    localStorage.setItem(
        "sk_nexora_prefs",
        JSON.stringify({
            language: state.language,
            darkMode: state.darkMode,
            notifications: state.notifications,
            photo: state.photo
        })
    );
}

function loadData() {
    try {
        state.user = JSON.parse(
            localStorage.getItem("sk_nexora_user")
        ) || null;

        state.history = JSON.parse(
            localStorage.getItem("sk_nexora_history")
        ) || [];

        const prefs = JSON.parse(
            localStorage.getItem("sk_nexora_prefs")
        ) || {};

        state.language = prefs.language || "English";
        state.darkMode = prefs.darkMode !== false;
        state.notifications = prefs.notifications !== false;
        state.photo = prefs.photo || "";

    } catch (error) {
        console.error("Storage error:", error);
    }
}

// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(page) {
    views.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.classList.toggle(
                "active",
                id === page
            );
        }
    });

    const menu = $("#moreMenu");

    if (menu) menu.classList.add("hidden");

    window.scrollTo(0, 0);

    if (page === "settings") {
        refreshSettings();
    }

    if (page === "profile") {
        refreshProfile();
    }
}

// ==========================================
// NOTIFICATIONS
// ==========================================

function showToast(message) {
    const root = $("#toastRoot");

    if (!root) return;

    root.innerHTML = "";

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    root.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ==========================================
// MODAL
// ==========================================

function showModal(title, message, buttons = []) {
    const root = $("#modalRoot");

    if (!root) return;

    root.innerHTML = `
        <div class="modal-backdrop">
            <div class="modal">
                <h2></h2>
                <div class="modal-body"></div>
                <div class="modal-actions"></div>
            </div>
        </div>
    `;

    root.querySelector("h2").textContent = title;
    root.querySelector(".modal-body").textContent = message;

    const actions = root.querySelector(".modal-actions");

    buttons.forEach(button => {
        const element = document.createElement("button");

        element.textContent = button.label;
        element.className = button.class || "small-secondary";

        element.onclick = () => {
            root.innerHTML = "";

            if (button.action) {
                button.action();
            }
        };

        actions.appendChild(element);
    });

    root.querySelector(".modal-backdrop").onclick = event => {
        if (event.target.classList.contains("modal-backdrop")) {
            root.innerHTML = "";
        }
    };
}

// ==========================================
// PROFILE
// ==========================================

function setAvatar(element) {
    if (!element) return;

    element.innerHTML = "";

    if (state.photo) {
        const image = document.createElement("img");

        image.src = state.photo;
        image.alt = "Profile photo";

        element.appendChild(image);
    } else {
        element.textContent =
            (state.user?.name || "N")
            .charAt(0)
            .toUpperCase();
    }
}

function refreshSettings() {
    if ($("#settingsName")) {
        $("#settingsName").textContent =
            state.user?.name || "SK NEXORA AI";
    }

    setAvatar($("#settingsAvatar"));
}

function refreshProfile() {
    if ($("#profileName")) {
        $("#profileName").value =
            state.user?.name || "";
    }

    if ($("#profileEmail")) {
        $("#profileEmail").value =
            state.user?.email || "";
    }

    setAvatar($("#profileAvatar"));
}

// ==========================================
// SETTINGS
// ==========================================

function applySettings() {
    document.body.classList.toggle(
        "light",
        !state.darkMode
    );

    $("#themeToggle")?.classList.toggle(
        "on",
        state.darkMode
    );

    $("#notificationToggle")?.classList.toggle(
        "on",
        state.notifications
    );

    if ($("#themeValue")) {
        $("#themeValue").textContent =
            state.darkMode ? "Always on" : "Off";
    }

    if ($("#languageValue")) {
        $("#languageValue").textContent =
            state.language;
    }
}

// ==========================================
// CHAT HISTORY
// ==========================================

function addMessage(role, message, save = true) {
    const container = $("#messages");

    if (!container) return;

    const element = document.createElement("div");

    element.className =
        "message " +
        (role === "user" ? "user" : "ai");

    const name = document.createElement("div");

    name.className = "who";

    name.textContent =
        role === "user"
            ? (state.user?.name || "You")
            : "SK NEXORA AI";

    const content = document.createElement("div");

    content.textContent = message;

    element.appendChild(name);
    element.appendChild(content);

    container.appendChild(element);

    $("#chatWelcome")?.classList.add("hidden");

    element.scrollIntoView({
        behavior: "smooth",
        block: "end"
    });

    if (save) {
        state.history.push({
            role,
            text: message
        });

        saveData();
    }
}

function renderHistory() {
    const container = $("#messages");

    if (!container) return;

    container.innerHTML = "";

    state.history.forEach(message => {
        addMessage(
            message.role,
            message.text,
            false
        );
    });

    $("#chatWelcome")?.classList.toggle(
        "hidden",
        state.history.length > 0
    );
}

function createNewChat() {
    state.history = [];

    saveData();

    renderHistory();

    if ($("#messageInput")) {
        $("#messageInput").value = "";
    }

    showPage("workspace");
}

// ==========================================
// SIGN UP
// ==========================================

$("#getStarted")?.addEventListener("click", () => {
    showPage("signup");
});

$("#signupBack")?.addEventListener("click", () => {
    showPage("welcome");
});

$("#signupToLogin")?.addEventListener("click", () => {
    showPage("login");
});

$("#signupForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const name = $("#signupName").value.trim();
    const email = $("#signupEmail").value.trim().toLowerCase();
    const password = $("#signupPassword").value;

    if (!name || !email || password.length < 6) {
        showToast("Please complete all required fields.");
        return;
    }

    state.user = {
        name,
        email,
        password
    };

    localStorage.setItem(
        "sk_nexora_user",
        JSON.stringify(state.user)
    );

    saveData();

    showPage("workspace");
    renderHistory();

    showToast("Account created successfully.");
});

// ==========================================
// LOGIN
// ==========================================

$("#goLogin")?.addEventListener("click", () => {
    showPage("login");
});

$("#loginBack")?.addEventListener("click", () => {
    showPage("welcome");
});

$("#loginToSignup")?.addEventListener("click", () => {
    showPage("signup");
});

$("#loginForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const savedUser = JSON.parse(
        localStorage.getItem("sk_nexora_user") || "null"
    );

    const email = $("#loginEmail").value.trim().toLowerCase();
    const password = $("#loginPassword").value;

    if (
        !savedUser ||
        savedUser.email !== email ||
        savedUser.password !== password
    ) {
        showToast("Incorrect email or password.");
        return;
    }

    state.user = savedUser;

    saveData();

    showPage("workspace");
    renderHistory();

    showToast("Welcome back!");
});

// ==========================================
// NAVIGATION MENU
// ==========================================

$("#newChat")?.addEventListener("click", createNewChat);

$("#menuNewChat")?.addEventListener("click", createNewChat);

$("#menuButton")?.addEventListener("click", () => {
    $("#moreMenu")?.classList.toggle("hidden");
});

$("#menuSettings")?.addEventListener("click", () => {
    showPage("settings");
});

$("#menuProfile")?.addEventListener("click", () => {
    showPage("profile");
});

$("#menuHome")?.addEventListener("click", () => {
    showPage("welcome");
});

$("#menuLogout")?.addEventListener("click", () => {
    showModal(
        "Log out?",
        "Are you sure you want to log out?",
        [
            { label: "Cancel" },
            {
                label: "Log out",
                class: "small-danger",
                action: () => {
                    state.user = null;
                    showPage("welcome");
                }
            }
        ]
    );
});

// ==========================================
// SETTINGS PAGE
// ==========================================

$("#settingsBack")?.addEventListener("click", () => {
    showPage("workspace");
});

$("#settingsNewChat")?.addEventListener("click", createNewChat);

$("#profileSetting")?.addEventListener("click", () => {
    showPage("profile");
});

$("#editProfile")?.addEventListener("click", () => {
    showPage("profile");
});

$("#profileBack")?.addEventListener("click", () => {
    showPage("settings");
});

// ==========================================
// DARK MODE
// ==========================================

$("#themeToggle")?.addEventListener("click", () => {
    state.darkMode = !state.darkMode;

    applySettings();
    saveData();
});

// ==========================================
// NOTIFICATIONS
// ==========================================

$("#notificationToggle")?.addEventListener("click", () => {
    state.notifications = !state.notifications;

    applySettings();
    saveData();
});

// ==========================================
// LANGUAGE
// ==========================================

$("#languageSetting")?.addEventListener("click", () => {
    showModal(
        "Language",
        "Choose your preferred interface language: English, Hausa (Nigeria), or Arabic.",
        [
            { label: "Cancel" },
            {
                label: "English",
                action: () => {
                    state.language = "English";
                    applySettings();
                    saveData();
                }
            },
            {
                label: "Hausa (Nigeria)",
                action: () => {
                    state.language = "Hausa (Nigeria)";
                    applySettings();
                    saveData();
                }
            }
        ]
    );
});

// ==========================================
// CLEAR CHAT HISTORY
// ==========================================

$("#clearHistory")?.addEventListener("click", () => {
    showModal(
        "Clear Chat History?",
        "All saved conversations will be deleted from this browser.",
        [
            { label: "Cancel" },
            {
                label: "Clear history",
                class: "small-danger",
                action: () => {
                    state.history = [];

                    saveData();
                    renderHistory();

                    showToast("Chat history cleared.");
                }
            }
        ]
    );
});

// ==========================================
// ABOUT
// ==========================================

$("#aboutSetting")?.addEventListener("click", () => {
    showModal(
        "About SK NEXORA AI",
        "Version 1.0.0 | Intelligence That Builds the Future. | Powered by SK KHALEED STUDIO",
        [
            { label: "Close" }
        ]
    );
});

// ==========================================
// UPDATE PROFILE
// ==========================================

$("#saveProfile")?.addEventListener("click", () => {
    if (!state.user) return;

    state.user.name =
        $("#profileName").value.trim() ||
        "SK NEXORA AI";

    saveData();

    refreshSettings();

    showToast("Profile updated.");
});

// ==========================================
// PROFILE PHOTO
// ==========================================

$("#photoInput")?.addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
        showToast("Photo must be smaller than 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        state.photo = reader.result;

        saveData();

        setAvatar($("#profileAvatar"));
        setAvatar($("#settingsAvatar"));

        showToast("Profile photo updated.");
    };

    reader.readAsDataURL(file);
});

// ==========================================
// IMAGE ATTACHMENT
// ==========================================

$("#attachButton")?.addEventListener("click", () => {
    $("#imageInput")?.click();
});

$("#imageInput")?.addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
        showToast("Image must be 3 MB or smaller.");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        state.selectedImage = {
            name: file.name,
            data: reader.result
        };

        showToast("Image attached successfully.");
    };

    reader.readAsDataURL(file);
});

// ==========================================
// VOICE INPUT
// ==========================================

$("#voiceButton")?.addEventListener("click", () => {
    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!Recognition) {
        showToast("Voice input is not supported by this browser.");
        return;
    }

    const recognition = new Recognition();

    recognition.lang =
        state.language.startsWith("Hausa")
            ? "ha-NG"
            : "en-US";

    recognition.onresult = event => {
        $("#messageInput").value +=
            event.results[0][0].transcript;
    };

    recognition.onerror = () => {
        showToast("Voice recognition failed.");
    };

    recognition.start();
});

// ==========================================
// CHAT INPUT
// ==========================================

$("#messageInput")?.addEventListener("input", event => {
    const input = event.target;

    input.style.height = "auto";

    input.style.height =
        Math.min(input.scrollHeight, 140) + "px";
});

// ==========================================
// SEND MESSAGE TO AI
// ==========================================

$("#chatForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const input = $("#messageInput");

    const message = input.value.trim();

    const image = state.selectedImage;

    if (!message && !image) return;

    const userMessage =
        message ||
        "Please look at this image.";

    addMessage(
        "user",
        userMessage +
        (image ? "\n[Image attached: " + image.name + "]" : "")
    );

    input.value = "";
    input.style.height = "44px";

    state.selectedImage = null;

    $("#imageInput").value = "";

    $("#typing")?.classList.remove("hidden");

    try {
        const payload = {
            message: userMessage
        };

        if (image) {
            payload.image = image.data;
        }

        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "AI service request failed."
            );
        }

        const answer =
            data.reply ||
            data.response ||
            data.text ||
            data.message ||
            "I received your message.";

        addMessage("ai", answer);

    } catch (error) {
        console.error("NEXORA API Error:", error);

        addMessage(
            "ai",
            "Sorry, I could not connect to SK NEXORA AI. Please try again later."
        );

    } finally {
        $("#typing")?.classList.add("hidden");
    }
});

// ==========================================
// APPLICATION START
// ==========================================

loadData();
applySettings();

if (state.user) {
    showPage("workspace");
    renderHistory();
} else {
    showPage("welcome");
}

// ==========================================
// END OF SK NEXORA AI
// Powered by SK KHALEED STUDIO
// ==========================================
