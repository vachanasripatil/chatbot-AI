let prompt = document.querySelector("#prompt");
let chatContainer = document.querySelector(".chat-container");
let imagebtn = document.querySelector("#image");
let imageinput = document.querySelector("#image input");
let submitBtn = document.querySelector("#submitBtn");
const api_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyCiMK4iWqGxMoA4EVFznMC1juvHeSfNlIs";

let user = {
  message: null,
  file: {
    mime_type: null,
    data: null
  }
};

async function generateResponse(aiChatBox) {
  let text = aiChatBox.querySelector(".ai-chat-area");
  let RequestOption = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        { parts: [{ text: user.message || "" }] }
      ]
    })
  };

  try {
    let response = await fetch(api_url, RequestOption);
    let data = await response.json();
    let apiResponse = data.candidates[0].content.parts[0].text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .trim();
    text.innerHTML = apiResponse;
    console.log(apiResponse);
  } catch (error) {
    console.log(error);
    text.innerHTML = "❌ Error: " + error.message;
  } finally {
    chatContainer.scroll({ top: chatContainer.scrollHeight, behavior: "smooth" });
    user.file = { mime_type: null, data: null };
  }
}

function CreateChatBox(html, classes) {
  let div = document.createElement("div");
  div.innerHTML = html;
  div.classList.add(classes);
  return div;
}

function handlechatResponse(usermessage) {
  user.message = usermessage;

  let userHtml = `
    <img src="user.png" alt="" id="userImage" width="50">
    <div class="user-chat-area">
      ${user.message || ""}
      ${user.file.data ? `<br><img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseimg" />` : ""}
    </div>
  `;

  prompt.value = "";
  let userChatBox = CreateChatBox(userHtml, "user-chat-box");
  chatContainer.appendChild(userChatBox);
  chatContainer.scroll({ top: chatContainer.scrollHeight, behavior: "smooth" });

  let aiHtml = `
    <img src="ai.png" alt="" id="aiImage" width="70">
    <div class="ai-chat-area">
      <img src="loading.webp" alt="Loading" class="load">
    </div>
  `;
  let aiChatBox = CreateChatBox(aiHtml, "ai-chat-box");
  chatContainer.appendChild(aiChatBox);

  generateResponse(aiChatBox);
}

prompt.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handlechatResponse(prompt.value);
  }
});

submitBtn.addEventListener("click", () => {
  handlechatResponse(prompt.value);
});

imageinput.addEventListener("change", () => {
  const file = imageinput.files[0];
  if (!file) return;
  let reader = new FileReader();
  reader.onload = (e) => {
    let base64string = e.target.result.split(",")[1];
    user.file = {
      mime_type: file.type,
      data: base64string
    };
    if (!prompt.value) handlechatResponse("");
  };
  reader.readAsDataURL(file);
});

imagebtn.addEventListener("click", () => {
  imagebtn.querySelector("input").click();
});
