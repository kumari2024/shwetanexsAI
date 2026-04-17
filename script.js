const API_KEY = "AIzaSyDyg9pvsJpU_umZj67CKYSThuzU8UgAK1A";
const input = document.getElementById("user-input");
const output = document.getElementById("chat-window");
const sendBtn = document.getElementById("send-btn");

let imageBase64 = "";

// ================= AI FUNCTION =================

async function callGemini(prompt) {

    if (!prompt.trim()) {
        return;
    }

    const userMessage = document.createElement("div");
    userMessage.className = "user-msg";
    userMessage.innerText = prompt;
    output.appendChild(userMessage);

    input.value = "";

    const aiMessage = document.createElement("div");
    aiMessage.className = "ai-msg";
    aiMessage.innerText = "Thinking...";
    output.appendChild(aiMessage);

    try {

        const bodyData = {
            contents: [
                {
                    parts: [
                        { text: prompt }
                    ]
                }
            ]
        };

        if (imageBase64) {
            bodyData.contents[0].parts.push({
                inline_data: {
                    mime_type: "image/jpeg",
                    data: imageBase64
                }
            });
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bodyData)
            }
        );

        const data = await response.json();

        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI";

        aiMessage.innerText = text;

    } catch (error) {
        aiMessage.innerText = "Error fetching response";
        console.error(error);
    }

}

// ================= SEND BUTTON =================

if (sendBtn) {
    sendBtn.addEventListener("click", function () {
        callGemini(input.value);
    });
}

// ENTER KEY SUPPORT

if (input) {
    input.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            callGemini(input.value);
        }
    });
}

// ================= VOICE INPUT =================

function startVoice() {

    const recognition = new webkitSpeechRecognition();

    recognition.lang = "en-US";

    recognition.onresult = function (event) {
        const speech = event.results[0][0].transcript;
        input.value = speech;
    };

    recognition.start();
}

// ================= IMAGE UPLOAD =================

function uploadImage() {
    document.getElementById("imageUpload").click();
}

const imageUpload = document.getElementById("imageUpload");
const preview = document.getElementById("preview");

if (imageUpload) {

    imageUpload.addEventListener("change", function () {

        const file = this.files[0];

        if (file) {

            const reader = new FileReader();

            reader.onload = function (e) {

                imageBase64 = e.target.result.split(",")[1];

                if (preview) {
                    preview.src = e.target.result;
                }

            };

            reader.readAsDataURL(file);

        }

    });

}

// ================= LOGIN SYSTEM =================

function signup() {

    let user = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let pass = document.getElementById("password").value;

    localStorage.setItem("username", user);
    localStorage.setItem("email", email);
    localStorage.setItem("password", pass);

    alert("Signup Successful!");

    window.location.href = "index.html";
}

function login() {

    let email = document.getElementById("email").value;
    let pass = document.getElementById("password").value;

    let storedEmail = localStorage.getItem("email");
    let storedPass = localStorage.getItem("password");

    if (email === storedEmail && pass === storedPass) {

        alert("Login Successful!");

        window.location.href = "home.html";

    } else {

        alert("Invalid Login");

    }

}

const newChatBtn = document.querySelector(".new-chat");

if(newChatBtn){
    newChatBtn.addEventListener("click", function(){

        const chatWindow = document.getElementById("chat-window");

        // chat clear karega
        chatWindow.innerHTML = "";

        // input bhi clear
        document.getElementById("user-input").value = "";

    });
}

function goHome(){
window.location.href = "home.html";
}

function logout(){
alert("Logout successful");
window.location.href = "index.html";
}

function goToChat(){
window.location.href = "chat.html";
}


/* =========================
   CHAT HISTORY (localStorage)
========================= */

let chatHistory = JSON.parse(localStorage.getItem("nexus_chat")) || [];

function saveChat() {
    localStorage.setItem("nexus_chat", JSON.stringify(chatHistory));
}

function loadChat() {
    chatHistory.forEach(msg => {
        addMessage(msg.role, msg.content);
    });
}

loadChat();


/* =========================
   ADD MESSAGE
========================= */

function addMessage(role, text) {

    const msg = document.createElement("div");
    msg.classList.add("message", role);

    msg.innerHTML = formatCode(text);

    chatWindow.appendChild(msg);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}


/* =========================
   CODE BLOCK FORMAT
========================= */

function formatCode(text) {

    return text.replace(/```(.*?)```/gs, function(match, code){

        return `
        <pre class="code-block">
<code>${code}</code>
<button class="copy-btn" onclick="copyCode(this)">Copy</button>
</pre>`;
    });

}

function copyCode(btn){
    const code = btn.parentElement.querySelector("code").innerText;
    navigator.clipboard.writeText(code);
}


/* =========================
   AI TYPING EFFECT
========================= */

function aiTyping(text){

    const msg = document.createElement("div");
    msg.classList.add("message","ai");
    chatWindow.appendChild(msg);

    let i = 0;

    const interval = setInterval(()=>{

        msg.innerHTML = text.substring(0,i);

        i++;

        if(i > text.length){
            clearInterval(interval);
        }

    },20);

}


/* =========================
   IMAGE GENERATION
========================= */

function generateImage(prompt){

    const img = document.createElement("img");

    img.src = `https://image.pollinations.ai/prompt/${prompt}`;
    img.style.width = "300px";
    img.style.borderRadius = "10px";

    const msg = document.createElement("div");
    msg.classList.add("message","ai");

    msg.appendChild(img);

    chatWindow.appendChild(msg);
}


/* =========================
   SEND MESSAGE
========================= */

sendBtn.onclick = sendMessage;
input.addEventListener("keypress",e=>{
    if(e.key==="Enter") sendMessage();
});


function sendMessage(){

    const text = input.value.trim();

    if(!text) return;

    addMessage("user",text);

    chatHistory.push({role:"user",content:text});
    saveChat();

    input.value="";


    /* IMAGE PROMPT */

    if(text.startsWith("image")){
        const prompt = text.replace("image","");
        generateImage(prompt);
        return;
    }


    /* AI RESPONSE (demo) */

    const aiResponse = "This is NexusAI response.";

    setTimeout(()=>{
        aiTyping(aiResponse);

        chatHistory.push({role:"ai",content:aiResponse});
        saveChat();

    },500);

}


/* =========================
   VOICE CHAT
========================= */

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();

recognition.onresult = function(event){

    const text = event.results[0][0].transcript;

    input.value = text;

}

function startVoice(){

    recognition.start();

}

const fileInput = document.getElementById("file-upload");
const chatWindow = document.getElementById("chat-window");

fileInput.addEventListener("change", function () {

const file = this.files[0];
if(!file) return;

const url = URL.createObjectURL(file);

const message = document.createElement("div");
message.className = "message user";

if(file.type.startsWith("image")){

message.innerHTML = `<img src="${url}" class="chat-image">`;

}
else if(file.type.startsWith("video")){

message.innerHTML = `
<video controls class="chat-video">
<source src="${url}">
</video>
`;

}

chatWindow.appendChild(message);
chatWindow.scrollTop = chatWindow.scrollHeight;

});


