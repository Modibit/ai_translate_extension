let icon;

document.addEventListener("mouseup", (e) => {
  const text = window.getSelection().toString().trim();
  if (!text) return;

  if (icon) icon.remove();

  icon = document.createElement("div");
  icon.className = "ai-floating-btn";
  icon.innerText = "🌍";
  icon.style.top = e.pageY + "px";
  icon.style.left = e.pageX + "px";

  icon.onclick = () => openOverlay(text);

  document.body.appendChild(icon);
});

function openOverlay(text) {
  const overlay = document.createElement("div");
  overlay.className = "ai-overlay";

  overlay.innerHTML = `
    <div class="ai-modal">
      <div class="ai-header">
        <span>Translate</span>
        <button class="ai-close">×</button>
      </div>

      <select id="targetLang">
        <option value="Persian">Persian</option>
        <option value="English">English</option>
        <option value="Arabic">Arabic</option>
        <option value="German">German</option>
        <option value="French">French</option>
      </select>

      <div class="ai-content">
        <div class="ai-loading">Translating...</div>
      </div>
    </div>
  `;

  overlay.querySelector(".ai-close").onclick = () => overlay.remove();

  document.body.appendChild(overlay);

  const select = overlay.querySelector("#targetLang");
  translate(text, select.value, overlay);

  select.onchange = () => {
    translate(text, select.value, overlay);
  };
}

function translate(text, lang, overlay) {
  const content = overlay.querySelector(".ai-content");
  content.innerHTML = `<div class="ai-loading">Translating...</div>`;

  chrome.runtime.sendMessage(
    { action: "translate", text, targetLang: lang },
    (res) => {
      if (res.error) {
        content.innerHTML = `<div class="ai-error">${res.error}</div>`;
      } else {
        content.innerHTML = `<div class="ai-result">${res.translation}</div>`;
      }
    }
  );
}
