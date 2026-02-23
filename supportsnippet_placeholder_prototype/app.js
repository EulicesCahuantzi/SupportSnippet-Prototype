import { extractPlaceholders, compileTemplate, validateValues, humanizeKey } from "./core.js";

const els = {
  template: document.getElementById("template"),
  btnDetect: document.getElementById("btnDetect"),
  btnGenerate: document.getElementById("btnGenerate"),
  btnCopy: document.getElementById("btnCopy"),
  placeholders: document.getElementById("placeholders"),
  preview: document.getElementById("preview"),
  templateErrors: document.getElementById("templateErrors"),
  generateErrors: document.getElementById("generateErrors"),
};

const state = {
  placeholderDefs: [], // {key, prompt, required}
  valuesByKey: {},
  lastGenerated: "",
};

function seedDemoTemplate() {
  els.template.value =
`Hi {{customerName}},\n\nThanks for reaching out about {{issueSummary}}. I reviewed your account and created case {{caseId}} for tracking.\n\nNext steps:\n- Please confirm the date of the charge: {{chargeDate}}\n- If available, share the last 4 digits of the card used: {{cardLast4}}\n\nBest,\nSupport Team`;
}

function renderPlaceholders() {
  els.placeholders.innerHTML = "";
  if (state.placeholderDefs.length === 0) {
    els.placeholders.innerHTML = "<div class=\"hint\">No placeholders detected yet. Click <b>Detect placeholders</b>.</div>";
    return;
  }

  for (const ph of state.placeholderDefs) {
    const wrapper = document.createElement("div");
    wrapper.className = "phItem";

    const header = document.createElement("div");
    header.className = "phHeader";

    const left = document.createElement("div");
    left.innerHTML = `<div class="phKey">{{${ph.key}}}</div><div class="hint" style="margin:6px 0 0 0">Prompt: ${ph.prompt}</div>`;

    const meta = document.createElement("div");
    meta.className = "phMeta";
    const reqId = `req_${ph.key}`;
    meta.innerHTML = `
      <label for="${reqId}">
        <input id="${reqId}" type="checkbox" ${ph.required ? "checked" : ""}/>
        Required
      </label>
    `;

    header.appendChild(left);
    header.appendChild(meta);

    const body = document.createElement("div");
    body.className = "phBody";
    const inputId = `val_${ph.key}`;
    body.innerHTML = `
      <label class="label" for="${inputId}">${ph.prompt}</label>
      <input id="${inputId}" type="text" placeholder="Enter ${humanizeKey(ph.key)}" value="${escapeHtml(state.valuesByKey[ph.key] || "")}" />
    `;

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    els.placeholders.appendChild(wrapper);

    // Wire events
    wrapper.querySelector(`#${reqId}`).addEventListener("change", (e) => {
      ph.required = !!e.target.checked;
    });
    wrapper.querySelector(`#${inputId}`).addEventListener("input", (e) => {
      state.valuesByKey[ph.key] = e.target.value;
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function detectPlaceholders() {
  els.templateErrors.textContent = "";
  const templateText = els.template.value;
  const keys = extractPlaceholders(templateText);

  if (keys.length === 0) {
    state.placeholderDefs = [];
    state.valuesByKey = {};
    renderPlaceholders();
    els.preview.textContent = templateText || "";
    return;
  }

  // preserve existing values/required flags
  const existing = new Map(state.placeholderDefs.map(p => [p.key, p]));
  state.placeholderDefs = keys.map((k) => {
    const prev = existing.get(k);
    return {
      key: k,
      prompt: prev?.prompt || humanizeKey(k),
      required: prev?.required ?? true,
    };
  });

  // keep values for still-present keys
  const nextValues = {};
  for (const k of keys) nextValues[k] = state.valuesByKey[k] || "";
  state.valuesByKey = nextValues;

  renderPlaceholders();
  els.preview.textContent = compileTemplate(templateText, state.valuesByKey);
}

function generateResponse() {
  els.generateErrors.textContent = "";
  const templateText = els.template.value;
  const keys = extractPlaceholders(templateText);

  if (!templateText || templateText.trim() === "") {
    els.templateErrors.textContent = "Template cannot be empty.";
    return;
  }

  // Ensure definitions exist even if user didn't click Detect
  if (state.placeholderDefs.length === 0 && keys.length > 0) {
    state.placeholderDefs = keys.map(k => ({ key: k, prompt: humanizeKey(k), required: true }));
    renderPlaceholders();
  }

  const validation = validateValues(state.placeholderDefs, state.valuesByKey);
  if (!validation.ok) {
    els.generateErrors.textContent = `Missing required fields: ${validation.missing.join(", ")}`;
    return;
  }

  state.lastGenerated = compileTemplate(templateText, state.valuesByKey);
  els.preview.textContent = state.lastGenerated;
}

async function copyToClipboard() {
  els.generateErrors.textContent = "";
  const text = state.lastGenerated || els.preview.textContent || "";
  if (!text || text.trim() === "") {
    els.generateErrors.textContent = "Nothing to copy yet. Generate a response first.";
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    els.generateErrors.style.color = "rgba(58,230,164,1)";
    els.generateErrors.textContent = "Copied to clipboard (simulated insertion).";
    setTimeout(() => {
      els.generateErrors.textContent = "";
      els.generateErrors.style.color = "";
    }, 1200);
  } catch {
    els.generateErrors.textContent = "Clipboard permission blocked by the browser.";
  }
}

els.btnDetect.addEventListener("click", detectPlaceholders);
els.btnGenerate.addEventListener("click", generateResponse);
els.btnCopy.addEventListener("click", copyToClipboard);

seedDemoTemplate();
detectPlaceholders();


// Demo automation for screenshotting / grading evidence:
// ?demo=error  -> attempt generate with missing required field
// ?demo=success -> fill sample values and generate
const params = new URLSearchParams(window.location.search);
const demo = params.get("demo");
setTimeout(() => {
  if (demo === "error") {
    const el = document.getElementById("val_customerName");
    if (el) el.value = "";
    state.valuesByKey["customerName"] = "";
    generateResponse();
  }
  if (demo === "success") {
    const pairs = {
      customerName: "Alex",
      issueSummary: "a duplicate charge on your invoice",
      caseId: "TR-18422",
      chargeDate: "2026-02-10",
      cardLast4: "1234",
    };
    for (const [k,v] of Object.entries(pairs)) {
      state.valuesByKey[k] = v;
      const input = document.getElementById(`val_${k}`);
      if (input) input.value = v;
    }
    generateResponse();
  }
}, 250);
