chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateSelection",
    title: "Translate with AI",
    contexts: ["selection"]
  });
});
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action !== "translate") return;

  console.log("📩 Translate request received:", req);

  chrome.storage.sync.get("geminiKey", async (data) => {
    if (!data.geminiKey) {
      console.error("❌ No API key found");
      sendResponse({ error: "API key not set!" });
      return;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${data.geminiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Translate the following text to ${req.targetLang}. Only return the translated text:\n\n${req.text}`
                  }
                ]
              }
            ]
          })
        }
      );

      console.log("🌐 HTTP status:", response.status);

      const json = await response.json();
      console.log("📦 Gemini raw response:", json);

      if (!response.ok) {
        sendResponse({
          error: json.error?.message || "API request failed"
        });
        return;
      }

      const translation =
        json.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!translation) {
        sendResponse({ error: "No translation returned." });
        return;
      }

      sendResponse({ translation });

    } catch (err) {
      console.error("🔥 Network error:", err);
      sendResponse({ error: "Network error occurred." });
    }
  });

  return true; // required for async response
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "translateSelection") {
    chrome.storage.local.set({ pendingText: info.selectionText });
    chrome.action.openPopup();
  }
});
