// MR ChatBot AJ — VIP Final Edition (script.js)
document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const chatArea = document.getElementById("chat-area");
  const msgForm = document.getElementById("message-form");
  const msgInput = document.getElementById("message-input");
  const clearBtn = document.getElementById("clear-chat");
  const changeUserBtn = document.getElementById("change-user");
  const currentUserLabel = document.getElementById("current-user");

  const usernameModal = document.getElementById("username-modal");
  const usernameForm = document.getElementById("username-form");
  const usernameInput = document.getElementById("username-input");

  const confirmModal = document.getElementById("confirm-modal");
  const confirmYes = document.getElementById("confirm-yes");
  const confirmNo = document.getElementById("confirm-no");

  // Storage key for stored user name
  const USER_KEY = "chat_user_vip";
  let user = null;
  let messages = [];

  // Get storage key per user
  function getStorageKey() {
    return `chat_messages_${user || "default"}`;
  }

  // Auto-scroll helper (use after DOM updates)
  function scrollToBottomSmooth() {
    // Use requestAnimationFrame to ensure layout is painted
    requestAnimationFrame(() => {
      chatArea.scrollTop = chatArea.scrollHeight;
    });
  }

  // Bot replies (simple rules)
  function botReply(text) {
    const t = (text || "").toLowerCase();
    const rules = [
      [/^(hi|hello|hey|salam|assalam)/, (n) => `Hey ${n || "there"}! 👋`],
      [/how are you|kese ho/, "I'm chill bro 😎 — you?"],
      [/time/, `Time now: ${new Date().toLocaleTimeString()}`],
      [/date/, `Today: ${new Date().toLocaleDateString()}`],
      [/joke/, "Computer ne coffee pi kyun? Kyunki usay Java chahiye thi 😂"],
      [/creator|made you/, "I was made by Asad Ullah 👨‍💻"],
    ];
    for (let [re, reply] of rules) {
      if (re.test(t)) return typeof reply === "function" ? reply(user) : reply;
    }
    const fallbacks = ["Nice 👍", "Bata aur bro...", "I'm still learning 😅"];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  // Save / Load
  function saveData() {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(messages));
    } catch (e) { console.warn("Storage save failed", e); }
  }
  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(getStorageKey())) || [];
    } catch {
      return [];
    }
  }

  // Time formatting
  function formatTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // Render messages to DOM
  function renderMessages() {
    chatArea.innerHTML = "";
    if (!messages.length) {
      const empty = document.createElement("div");
      empty.className = "msg-row justify-start";
      empty.innerHTML = `<div class="msg-bubble bot-msg"><div class="msg-meta">MR ChatBot • ${formatTime()}</div><div>Welcome! Type something to start 🙌</div></div>`;
      chatArea.appendChild(empty);
      scrollToBottomSmooth();
      return;
    }

    for (const m of messages) {
      const row = document.createElement("div");
      row.className = `msg-row ${m.name === user ? "justify-end" : "justify-start"}`;

      const bubble = document.createElement("div");
      bubble.className = `msg-bubble ${m.name === user ? "user-msg" : "bot-msg"}`;

      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.textContent = `${m.name} • ${m.time}`;

      const text = document.createElement("div");
      text.textContent = m.text;

      bubble.appendChild(meta);
      bubble.appendChild(text);
      row.appendChild(bubble);
      chatArea.appendChild(row);
    }
    scrollToBottomSmooth();
  }

  // Add message to store + UI
  function addMessage(name, text) {
    if (!name) name = "You";
    const msg = { name, text, time: formatTime() };
    messages.push(msg);
    saveData();
    renderMessages();
  }

  // Show typing indicator (returns element to remove later)
  function showTypingIndicator() {
    const row = document.createElement("div");
    row.className = "msg-row justify-start";
    row.innerHTML = `<div class="msg-bubble bot-msg"><div class="msg-meta">MR ChatBot • ${formatTime()}</div><div class="typing"><span></span><span></span><span></span></div></div>`;
    chatArea.appendChild(row);
    scrollToBottomSmooth();
    return row;
  }

  // Form submit (user message)
  msgForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = msgInput.value.trim();
    if (!text) return;
    addMessage(user, text);
    msgInput.value = "";
    msgInput.focus();

    // Show typing, then reply
    const typing = showTypingIndicator();
    setTimeout(() => {
      typing.remove();
      addMessage("MR ChatBot", botReply(text));
    }, 800 + Math.floor(Math.random() * 500));
  });

  // Clear chat: open confirm modal
  clearBtn.addEventListener("click", () => {
    confirmModal.style.display = "flex";
  });

  // Confirm clear
  confirmYes.addEventListener("click", () => {
    try { localStorage.removeItem(getStorageKey()); } catch {}
    messages = [];
    renderMessages();
    // give feedback
    setTimeout(() => addMessage("MR ChatBot", "Chat cleared 🧹"), 200);
    confirmModal.style.display = "none";
  });

  // Cancel clear
  confirmNo.addEventListener("click", () => { confirmModal.style.display = "none"; });

  // Change user
  changeUserBtn.addEventListener("click", () => {
    const newName = prompt("Enter a new display name:", user || "You");
    if (!newName) return;
    saveUser(newName);
    messages = loadData();
    renderMessages();
  });

  // Username modal submit
  usernameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = usernameInput.value.trim();
    if (!name) return alert("Enter a name");
    saveUser(name);
    usernameModal.style.display = "none";
    messages = loadData();
    renderMessages();
  });

  // Save user helper
  function saveUser(name) {
    user = name;
    currentUserLabel.textContent = `👤 ${name}`;
    try { localStorage.setItem(USER_KEY, name); } catch {}
  }

  // Init
  (function init() {
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
      saveUser(stored);
    } else {
      // default and show modal
      saveUser("You");
      usernameModal.style.display = "flex";
    }
    messages = loadData();
    renderMessages();
  })();

});
