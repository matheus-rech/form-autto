{\rtf1\ansi\ansicpg1252\cocoartf2860
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica-Bold;\f1\fswiss\fcharset0 Helvetica;\f2\fswiss\fcharset0 Helvetica-Oblique;
}
{\colortbl;\red255\green255\blue255;\red0\green0\blue0;}
{\*\expandedcolortbl;;\cssrgb\c0\c0\c0;}
{\*\listtable{\list\listtemplateid1\listhybrid{\listlevel\levelnfc0\levelnfcn0\leveljc0\leveljcn0\levelfollow0\levelstartat1\levelspace360\levelindent0{\*\levelmarker \{decimal\}}{\leveltext\leveltemplateid1\'01\'00;}{\levelnumbers\'01;}\fi-360\li720\lin720 }{\listname ;}\listid1}}
{\*\listoverridetable{\listoverride\listid1\listoverridecount0\ls1}}
\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\deftab720
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 \expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Chrome Extension: Intelligent Form Automator\
\pard\pardeftab720\sa240\partightenfactor0

\f1\b0\fs24 \cf0 Here are the files needed to run the application as a Chrome Extension.\
\pard\pardeftab720\sa319\partightenfactor0

\f0\b \cf0 Instructions:\
\pard\tx220\tx720\pardeftab720\li720\fi-720\sa240\partightenfactor0
\ls1\ilvl0
\f1\b0 \cf0 \kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	1	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Create a new folder named automator-extension.\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	2	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Inside that folder, create another folder named popup.\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	3	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Save each of the code blocks below as a file with the specified name inside the automator-extension folder (or popup folder as indicated).\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	4	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Open Chrome and navigate to chrome://extensions.\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	5	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Enable "Developer mode" (usually a toggle in the top-right corner).\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	6	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 Click "Load unpacked" and select your automator-extension folder.\
\ls1\ilvl0\kerning1\expnd0\expndtw0 \outl0\strokewidth0 {\listtext	7	}\expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 The extension icon will appear in your toolbar. Click it on any webpage to start the agent.\
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 1. manifest.json\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i\b0\fs24 \cf0 (Save in the automator-extension folder)
\f1\i0 \
This file is the blueprint for the extension. It defines the necessary permissions and tells Chrome where to find the other files.\
\pard\pardeftab720\partightenfactor0
\cf0 \{\
  "manifest_version": 3,\
  "name": "Intelligent Form Automator",\
  "version": "1.0",\
  "description": "An AI agent to automate web forms.",\
  "permissions": [\
    "activeTab",\
    "scripting",\
    "storage"\
  ],\
  "host_permissions": [\
    "https://generativelanguage.googleapis.com/*"\
  ],\
  "action": \{\
    "default_popup": "popup/popup.html",\
    "default_icon": \{\
      "16": "popup/icon16.png",\
      "48": "popup/icon48.png",\
      "128": "popup.icon128.png"\
    \}\
  \},\
  "background": \{\
    "service_worker": "background.js"\
  \},\
  "content_scripts": [\
    \{\
      "matches": ["<all_urls>"],\
      "js": ["content_script.js"]\
    \}\
  ],\
  "icons": \{\
    "16": "popup/icon16.png",\
    "48": "popup/icon48.png",\
    "128": "popup/icon128.png"\
  \}\
\}\
\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i \cf0 (Note: You will need to create placeholder icon16.png, icon48.png, and icon128.png files for the extension to load correctly.)
\f1\i0 \
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 2. popup/popup.html\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i\b0\fs24 \cf0 (Save in the popup folder)
\f1\i0 \
This is the user interface for the extension's popup window. It's adapted directly from the original app's control panel.\
\pard\pardeftab720\partightenfactor0
\cf0 <!DOCTYPE html>\
<html lang="en">\
<head>\
    <meta charset="UTF-8">\
    <title>Intelligent Form Automator</title>\
    <script src="https://cdn.tailwindcss.com"></script>\
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">\
    <style>\
        body \{ font-family: 'Inter', sans-serif; width: 400px; \}\
        ::-webkit-scrollbar \{ width: 6px; \}\
        ::-webkit-scrollbar-track \{ background: #f1f1f1; \}\
        ::-webkit-scrollbar-thumb \{ background: #888; border-radius: 3px; \}\
        ::-webkit-scrollbar-thumb:hover \{ background: #555; \}\
    </style>\
</head>\
<body class="bg-gray-100 text-gray-800 p-4">\
    <div class="space-y-4">\
        <header class="flex items-center justify-between">\
            <h1 class="text-xl font-bold text-gray-700">Form Automator</h1>\
            <div id="agent-status" class="flex items-center space-x-2">\
                <div class="w-3 h-3 rounded-full bg-gray-400" id="status-indicator"></div>\
                <span id="status-text" class="text-gray-600 font-medium text-sm">Idle</span>\
            </div>\
        </header>\
\
        <div>\
            <h2 class="text-md font-semibold text-gray-700 mb-1">1. Persona</h2>\
            <div class="bg-gray-50 p-2 rounded-lg h-32 overflow-y-auto border text-xs">\
                <pre id="persona-display" class="whitespace-pre-wrap"></pre>\
            </div>\
        </div>\
        \
        <div>\
            <h2 class="text-md font-semibold text-gray-700 mb-1">2. Goal</h2>\
            <textarea id="goal-input" rows="2" class="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="e.g., Sign me up for the newsletter."></textarea>\
        </div>\
\
        <div>\
            <button id="start-agent-btn" class="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400">\
                Start Agent on This Page\
            </button>\
        </div>\
\
        <div>\
            <h2 class="text-md font-semibold text-gray-700 mb-1">3. Agent Log</h2>\
            <div id="logs" class="bg-gray-900 text-white p-2 rounded-lg h-48 overflow-y-auto font-mono text-xs space-y-1">\
               <!-- Logs will appear here -->\
            </div>\
        </div>\
    </div>\
    <script src="popup.js"></script>\
</body>\
</html>\
\
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 3. popup/popup.js\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i\b0\fs24 \cf0 (Save in the popup folder)
\f1\i0 \
This script powers the popup.html UI. It saves the persona, gets the user's goal, and sends the "start" message to the background script. It also listens for log updates.\
\pard\pardeftab720\partightenfactor0
\cf0 // --- DOM Elements ---\
const personaDisplay = document.getElementById('persona-display');\
const goalInput = document.getElementById('goal-input');\
const startAgentBtn = document.getElementById('start-agent-btn');\
const logsContainer = document.getElementById('logs');\
const statusIndicator = document.getElementById('status-indicator');\
const statusText = document.getElementById('status-text');\
\
// --- Persona Definition ---\
const persona = \{\
    profile: \{\
        name: \{ first: "Alex", last: "Doe" \},\
        contact: \{\
            email: \{ personal: "alex.doe.home@email.com", work: "alex.doe@workplace.inc" \},\
            phone: "555-123-4567"\
        \},\
        location: \{ address: "123 Main St", city: "Anytown", zip_code: "12345", country: "USA" \},\
        professional: \{ company: "Big Tech Corp", role: "Software Engineer" \}\
    \}\
\};\
\
// --- Initialization ---\
function initialize() \{\
    // Display persona and save to chrome storage for the background script\
    personaDisplay.textContent = JSON.stringify(persona, null, 2);\
    chrome.storage.local.set(\{ persona \});\
\
    goalInput.value = "Sign up using my work email and a secure password. My name is Alex Doe.";\
    log("System", "Ready. Define a goal and start the agent.");\
\}\
\
// --- Logging ---\
function log(source, message, data = '') \{\
    const timestamp = new Date().toLocaleTimeString().split(" ")[0];\
    const dataStr = data ? `<pre class="bg-gray-800 p-1 rounded mt-1 text-xs whitespace-pre-wrap">$\{JSON.stringify(data, null, 2)\}</pre>` : '';\
    logsContainer.innerHTML += `\
        <div class="log-entry">\
            <p><span class="text-green-400">$\{timestamp\}</span> [<span class="text-yellow-400">$\{source\}</span>]: $\{message\}</p>\
            $\{dataStr\}\
        </div>`;\
    logsContainer.scrollTop = logsContainer.scrollHeight;\
\}\
\
// --- Agent Status ---\
function setAgentStatus(status, color) \{\
    statusText.textContent = status;\
    statusIndicator.className = `w-3 h-3 rounded-full $\{color\}`;\
\}\
\
// --- Event Listeners ---\
startAgentBtn.addEventListener('click', () => \{\
    const goal = goalInput.value;\
    if (!goal) \{\
        alert("Please provide an Objective.");\
        return;\
    \}\
    \
    startAgentBtn.disabled = true;\
    log("System", "Sending start signal to agent...");\
    setAgentStatus("Running", "bg-green-500");\
\
    // Send a message to the background script to start the process\
    chrome.runtime.sendMessage(\{\
        type: "START_AGENT",\
        goal: goal\
    \});\
\});\
\
// Listen for messages from the background script (e.g., logs)\
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => \{\
    if (request.type === "LOG") \{\
        log(request.source, request.message, request.data);\
    \} else if (request.type === "STATUS_UPDATE") \{\
        setAgentStatus(request.status, request.color);\
        if (["Finished", "Error", "Stopped"].includes(request.status)) \{\
            startAgentBtn.disabled = false;\
        \}\
    \}\
\});\
\
// --- Initial Load ---\
document.addEventListener('DOMContentLoaded', initialize);\
\
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 4. background.js\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i\b0\fs24 \cf0 (Save in the automator-extension folder)
\f1\i0 \
This is the service worker, the brain of the extension. It contains the VisionAgent class and runs the main see-think-act loop. It's completely detached from the UI.\
\pard\pardeftab720\partightenfactor0
\cf0 class VisionAgent \{\
    constructor(goal, persona, tabId) \{\
        this.goal = goal;\
        this.persona = persona;\
        this.tabId = tabId;\
        this.history = [];\
        this.maxSteps = 10;\
        this.agentRunning = false;\
    \}\
\
    log(source, message, data = '') \{\
        chrome.runtime.sendMessage(\{ type: "LOG", source, message, data \});\
    \}\
\
    setStatus(status, color) \{\
        chrome.runtime.sendMessage(\{ type: "STATUS_UPDATE", status, color \});\
    \}\
\
    async run() \{\
        this.agentRunning = true;\
        this.setStatus("Running", "bg-green-500");\
        this.log("Agent", `Starting with goal: "$\{this.goal\}"`);\
\
        for (let i = 0; i < this.maxSteps; i++) \{\
            if (!this.agentRunning) \{\
                this.log("Agent", "Process stopped.");\
                break;\
            \}\
            \
            this.log("Agent", `Step $\{i + 1\}: Analyzing page...`);\
\
            try \{\
                const screenshotB64 = await this.captureScreenshot();\
                const pageContent = await this.getPageContent();\
\
                const actionCommand = await this.getNextAction(screenshotB64, pageContent);\
                this.history.push(\{ action: actionCommand \});\
\
                this.log("LLM", "Decided next action:", actionCommand);\
                \
                if (actionCommand.action === 'finish') \{\
                    this.log("Agent", "Goal achieved successfully!");\
                    this.setStatus("Finished", "bg-blue-500");\
                    this.agentRunning = false;\
                    break;\
                \}\
\
                const result = await this.executeAction(actionCommand);\
                this.log("Browser", `Action executed. Result: $\{result\}`);\
\
                await new Promise(resolve => setTimeout(resolve, 2000));\
\
            \} catch (error) \{\
                console.error("Agent step failed:", error);\
                this.log("Error", `Agent step failed: $\{error.message\}`);\
                this.setStatus("Error", "bg-red-500");\
                this.agentRunning = false;\
                break;\
            \}\
        \}\
        \
        if (this.agentRunning) \{\
            this.log("Agent", "Max steps reached. Stopping.");\
            this.setStatus("Stopped", "bg-yellow-500");\
        \}\
    \}\
    \
    async captureScreenshot() \{\
        try \{\
            const dataUrl = await chrome.tabs.captureVisibleTab(this.tabId, \{ format: "png" \});\
            return dataUrl.split(',')[1];\
        \} catch (e) \{\
            this.log("Error", "Failed to capture screenshot. Make sure the tab is active.");\
            throw e;\
        \}\
    \}\
\
    async getPageContent() \{\
        const results = await chrome.scripting.executeScript(\{\
            target: \{ tabId: this.tabId \},\
            func: () => document.body.innerText.substring(0, 4000)\
        \});\
        return results[0].result;\
    \}\
\
    async getNextAction(screenshotB64, pageContent) \{\
        const apiKey = ""; // Gemini API key will be injected by the environment\
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=$\{apiKey\}`;\
        \
        const promptText = `You are an intelligent web agent. Your high-level goal is: "$\{this.goal\}".\
        Your persona is: $\{JSON.stringify(this.persona, null, 2)\}.\
        Your action history is: $\{JSON.stringify(this.history)\}.\
        Analyze the current page content and screenshot to determine the single next best action.\
        Available actions: fill(selector, value), click(selector), finish().\
        Current page text content (first 4000 chars):\
        \\`\\`\\`\
        $\{pageContent\}\
        \\`\\`\\`\
        Respond with ONLY a single JSON object describing the action. Example: \{"action": "fill", "args": ["input[name='email']", "alex.doe@workplace.inc"]\}`;\
\
        const payload = \{\
            contents: [\{\
                role: "user",\
                parts: [\
                    \{ text: promptText \},\
                    \{ inlineData: \{ mimeType: "image/png", data: screenshotB64 \} \}\
                ]\
            \}]\
        \};\
\
        const response = await fetch(apiUrl, \{\
            method: 'POST',\
            headers: \{ 'Content-Type': 'application/json' \},\
            body: JSON.stringify(payload)\
        \});\
\
        if (!response.ok) throw new Error(`API request failed: $\{response.status\}`);\
        const result = await response.json();\
        \
        if (result.candidates && result.candidates.length > 0) \{\
            const text = result.candidates[0].content.parts[0].text;\
            try \{\
                const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();\
                return JSON.parse(cleanedText);\
            \} catch (e) \{\
                throw new Error(`LLM returned invalid JSON: $\{text\}`);\
            \}\
        \} else \{\
            throw new Error("No valid response from LLM.");\
        \}\
    \}\
\
    async executeAction(command) \{\
        // Send the command to the content script for execution\
        const response = await chrome.tabs.sendMessage(this.tabId, \{\
            type: "EXECUTE_ACTION",\
            command: command\
        \});\
        return response.result;\
    \}\
\}\
\
// Listen for the "START_AGENT" message from the popup\
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => \{\
    if (request.type === "START_AGENT") \{\
        chrome.storage.local.get("persona", (\{ persona \}) => \{\
            chrome.tabs.query(\{ active: true, currentWindow: true \}, (tabs) => \{\
                if (tabs[0]) \{\
                    const agent = new VisionAgent(request.goal, persona, tabs[0].id);\
                    agent.run();\
                \}\
            \});\
        \});\
    \}\
    return true; // Indicates async response\
\});\
\
\pard\pardeftab720\sa280\partightenfactor0

\f0\b\fs28 \cf0 5. content_script.js\
\pard\pardeftab720\sa240\partightenfactor0

\f2\i\b0\fs24 \cf0 (Save in the automator-extension folder)
\f1\i0 \
This small script is the bridge to the webpage. It gets injected into the page and listens for commands from the background script to execute.\
\pard\pardeftab720\partightenfactor0
\cf0 chrome.runtime.onMessage.addListener((request, sender, sendResponse) => \{\
    if (request.type === "EXECUTE_ACTION") \{\
        const \{ action, args \} = request.command;\
        try \{\
            switch (action) \{\
                case 'fill': \{\
                    const [selector, value] = args;\
                    const element = document.querySelector(selector);\
                    if (element) \{\
                        element.focus();\
                        element.value = value;\
                        element.dispatchEvent(new Event('input', \{ bubbles: true \}));\
                        element.dispatchEvent(new Event('change', \{ bubbles: true \}));\
                        element.blur();\
                        sendResponse(\{ result: `Filled '$\{selector\}'` \});\
                    \} else \{\
                        throw new Error(`Element not found for selector: $\{selector\}`);\
                    \}\
                    break;\
                \}\
                case 'click': \{\
                    const [selector] = args;\
                    const element = document.querySelector(selector);\
                    if (element) \{\
                        element.click();\
                        sendResponse(\{ result: `Clicked on '$\{selector\}'` \});\
                    \} else \{\
                        throw new Error(`Element not found for selector: $\{selector\}`);\
                    \}\
                    break;\
                \}\
                default:\
                    throw new Error(`Unknown action: $\{action\}`);\
            \}\
        \} catch (e) \{\
            sendResponse(\{ result: `Error: $\{e.message\}` \});\
        \}\
    \}\
    return true; // Indicates async response\
\});\
\
}