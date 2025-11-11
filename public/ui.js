const consoleBox = document.getElementById("console");
const input = document.getElementById("input");
const btnRandom = document.getElementById("btnRandom");
const btnClear = document.getElementById("btnClear");
const btnKey = document.getElementById("btnKey");
const btnCopy = document.getElementById("btnCopy");
const apiKeyBox = document.getElementById("apiKeyBox");

let lastGeneratedKey = null;

function printToConsole(text, color = "#00fff0") {
  const line = document.createElement("div");
  line.innerHTML = `<span style="color:${color}">${text}</span>`;
  consoleBox.appendChild(line);
  consoleBox.scrollTop = consoleBox.scrollHeight;
}

async function fetchAPI(endpoint) {
  try {
    const res = await fetch(endpoint);
    const data = await res.json();
    printToConsole(`Response from ${endpoint}:`, "#00ff88");
    printToConsole(JSON.stringify(data, null, 2), "#ffffff");
    return data;
  } catch (err) {
    printToConsole(`Error: ${err.message}`, "#ff4444");
  }
}

function handleCommand(cmd) {
  const command = cmd.trim().toLowerCase();
  if (!command) return;

  printToConsole(`> ${command}`, "#ff007c");

  if (command === "help") {
    printToConsole("Commands: help, about, clear, time, testapi /api/test, testapi /api/random");
  } else if (command === "about") {
    printToConsole("UwUntu Cyber Console v2.0 — API Key Generator Interface.");
  } else if (command === "time") {
    printToConsole(`System time: ${new Date().toLocaleTimeString()}`);
  } else if (command === "clear") {
    consoleBox.innerHTML = "";
  } else if (command.startsWith("testapi")) {
    const endpoint = command.split(" ")[1] || "/api/test";
    fetchAPI(endpoint);
  } else {
    printToConsole(`Unknown command: ${command}`, "#ff0044");
  }
}

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleCommand(input.value);
    input.value = "";
  }
});

btnRandom.addEventListener("click", () => {
  printToConsole("> ⚡ Generating random data...", "#ff007c");
  fetchAPI("/api/random");
});

btnKey.addEventListener("click", async () => {
  printToConsole("> 🔑 Generating UwUntu API Key...", "#ff007c");
  const data = await fetchAPI("/api/generate-key");
  if (data && data.apiKey) {
    lastGeneratedKey = data.apiKey;
    apiKeyBox.innerText = data.apiKey;
  }
});

btnCopy.addEventListener("click", async () => {
  if (!lastGeneratedKey) {
    printToConsole("> ❌ No API key to copy!", "#ff4444");
    return;
  }
  await navigator.clipboard.writeText(lastGeneratedKey);
  printToConsole("> ✅ API key copied to clipboard!", "#00ff88");
});

btnClear.addEventListener("click", () => {
  consoleBox.innerHTML = "";
  printToConsole("> Console cleared.", "#00fff0");
});

window.addEventListener("load", () => {
  printToConsole("> Booting UwUntu Cyber Console...");
  setTimeout(() => printToConsole("> Type 'help' or use the buttons below."), 1000);
});
