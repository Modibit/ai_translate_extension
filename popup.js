const input = document.getElementById("inputText");
const resultDiv = document.getElementById("result");
const langSelect = document.getElementById("targetLang");
const translateBtn = document.getElementById("translateBtn");

/* ---------------------------
   Translate Function
--------------------------- */

function translate(text) {
  if (!text.trim()) {
    resultDiv.innerText = "Enter some text.";
    return;
  }

  resultDiv.innerText = "Translating...";

  chrome.runtime.sendMessage(
    {
      action: "translate",
      text: text,
      targetLang: langSelect.value
    },
    (res) => {
      if (chrome.runtime.lastError) {
        resultDiv.innerText = "Extension error occurred.";
        return;
      }

      if (res?.error) {
        resultDiv.innerText = res.error;
        return;
      }

      if (res?.translation) {
        resultDiv.innerText = res.translation;
        adjustDirection(res.translation);
      } else {
        resultDiv.innerText = "No result.";
      }
    }
  );
}

/* ---------------------------
   RTL / LTR Detection
--------------------------- */

function adjustDirection(text) {
  const rtlRegex = /[\u0600-\u06FF]/; // Arabic + Persian range

  if (rtlRegex.test(text)) {
    resultDiv.style.direction = "rtl";
    resultDiv.style.textAlign = "right";
  } else {
    resultDiv.style.direction = "ltr";
    resultDiv.style.textAlign = "left";
  }
}

/* ---------------------------
   Load Selected Text (Context Menu)
--------------------------- */

chrome.storage.local.get("pendingText", (data) => {
  if (data.pendingText) {
    input.value = data.pendingText;
    translate(data.pendingText);

    // remove after using
    chrome.storage.local.remove("pendingText");
  }
});

/* ---------------------------
   Manual Translate Button
--------------------------- */

translateBtn.onclick = () => {
  translate(input.value.trim());
};

/* ---------------------------
   Auto Resize Popup
--------------------------- */

function autoResize() {
  document.body.style.height = "auto";
  document.body.style.height = document.body.scrollHeight + "px";
}

const observer = new MutationObserver(autoResize);
observer.observe(document.body, {
  childList: true,
  subtree: true
});

window.onload = autoResize;
