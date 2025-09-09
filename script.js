let prompt = document.querySelector("#prompt");
let chatContainer = document.querySelector(".chat-container");

const Api_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyADAYfvE2SDlVJk6j2byexG283K-iiugmI";

let user = { data: null };

// ✅ File upload handling
let imageBtn = document.querySelector("#image");
let fileInput = document.querySelector("#fileInput"); // moved outside <button> in HTML

imageBtn.addEventListener("click", () => {
  fileInput.click(); // opens file picker
});

fileInput.addEventListener("change", () => {
  if (fileInput.files.length > 0) {
    let file = fileInput.files[0];

    // Show preview in chat
    let imgURL = URL.createObjectURL(file);

    let html = `<img src="user.jpg" alt="User" class="user-icon" width="50">
      <div class="user-chat-area">
        <img src="${imgURL}" alt="Uploaded" class="uploaded-img" style="max-width:150px; border-radius:10px;">
      </div>`;

    let userChatBox = createchatbox(html, "user-chat-box");
    chatContainer.appendChild(userChatBox);

    chatContainer.scrollTo(0, chatContainer.scrollHeight);

    console.log("Uploading file:", file.name);
  }
});

// --- API Response ---
async function generateResponse(aiChatBox) {
  let RequestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: user.data }]
        }
      ]
    })
  };

  try {
    let response = await fetch(Api_url, RequestOptions);
    let data = await response.json();

    // ✅ fixed JSON path
    let apiResponse = data.candidates[0].content.parts[0].text
      .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");

    aiChatBox.querySelector(".ai-chat-area").innerHTML = apiResponse;
  } catch (error) {
    console.error("Error:", error);
    aiChatBox.querySelector(".ai-chat-area").innerHTML = "⚠️ Error fetching response.";
  } finally {
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
  }
}

function createchatbox(html, classes) {
  let div = document.createElement("div");
  div.innerHTML = html;
  div.classList.add(classes);
  return div;
}

function handlechatResponse(message) {
  user.data = message;

  let html = `<img src="user.jpg" alt="User" class="user-icon" width="50">
    <div class="user-chat-area">
      ${user.data}
    </div>`;
  prompt.value = ""; // clear input
  let userChatBox = createchatbox(html, "user-chat-box");
  chatContainer.appendChild(userChatBox);

  chatContainer.scrollTo(0, chatContainer.scrollHeight);

  // Create AI box first with "loading..."
  let aiHtml = `<img src="ai.jpg" alt="AI" class="ai-icon" width="50">
    <div class="ai-chat-area">⌛ Thinking...</div>`;
  let aiChatBox = createchatbox(aiHtml, "ai-chat-box");
  chatContainer.appendChild(aiChatBox);

  generateResponse(aiChatBox);
}

prompt.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && prompt.value.trim() !== "") {
    handlechatResponse(prompt.value);
  }
});
