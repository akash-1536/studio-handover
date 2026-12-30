(function () {
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text) node.textContent = text; if (cls) node.className = cls; return node; };
  const site = window.SITE;
  document.querySelectorAll("[data-name]").forEach((node) => (node.textContent = site.name));

  // ---- The sample websites ----
  const SAMPLES = {
    oxide: ["Kaavi House", "For a studio that works in old Karnataka materials.", "samples/kaavi-house.html"],
    terrazzo: ["Flat Nine", "For a studio that does colourful apartments. The floor plan is the menu.", "samples/flat-nine.html"],
    walnut: ["Ebony Court", "For a studio that takes on a few villas a year.", "samples/ebony-court.html"],
  };
  const boards = [...document.querySelectorAll("[data-pick]")];
  function pick(key) {
    const [name, note, page] = SAMPLES[key];
    boards[0].closest("[data-finish]").dataset.finish = key;
    boards.forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === key));
    $("wide").src = `img/site-${key}.webp`;
    $("tall").src = `img/site-${key}-phone.webp`;
    $("wide").alt = `Sample website for ${name}, a made-up studio, on a laptop screen`;
    if ($("sample-name")) $("sample-name").textContent = name;
    if ($("sample-note")) $("sample-note").textContent = note;
    $("open").href = page;
    if ($("visit")) $("visit").href = page;
  }
  boards.forEach((b) => b.addEventListener("click", () => pick(b.dataset.pick)));

  // ---- The demo chat ----
  // Uses the AI assistant when the page comes from desk/server.py. Otherwise it falls back to the fixed rules in desk.js.
  const NOTES = {
    ai: "An AI assistant answers here, for a made-up studio. Your messages go to Anthropic, whose AI writes the replies and who may keep them for 30 days, so please don't type real names or phone numbers. I set the same thing up on your studio's WhatsApp.",
    rules: "This preview follows fixed rules and runs only in your browser. Nothing you type is sent anywhere. The real one uses AI. I connect it to your studio's WhatsApp and test it with you before clients see it.",
  };
  const FIELDS = [["home", "Home"], ["area", "Area"], ["budget", "Budget"], ["possession", "Keys"], ["visit", "Visit"]];
  async function post(path, body) {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(75000) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "The message couldn't be sent.");
    return data;
  }
  async function aiChat() {
    const first = await post("api/start");
    return { kind: "ai", first, send: (text) => post("api/message", { chat: first.chat, text }) };
  }
  function rulesChat() {
    let state = Desk.start();
    const view = (text) => ({ text, quick: Desk.quick(state), record: FIELDS.map(([key, label]) => [label, state.lead[key] || "Not known yet"]).concat([["Status", state.status], ["Next step", state.next]]) });
    return { kind: "rules", first: view(Desk.greeting()), send: async (text) => { const answer = Desk.reply(state, text); state = answer.state; return view(answer.text); } };
  }

  let chat = null;
  function bubble(text, mine) {
    const p = el("p", text, mine ? "me" : "");
    p.prepend(el("span", mine ? "You: " : "Assistant: ", "hidden"));
    $("log").append(p);
    $("log").scrollTop = $("log").scrollHeight;
    return p;
  }
  function busy(on) {
    $("say").querySelector("button").disabled = on;
    $("quick").querySelectorAll("button").forEach((b) => (b.disabled = on));
  }
  function show(view) {
    bubble(view.text);
    $("record").replaceChildren(...view.record.map(([label, value]) => { const row = el("div"); row.append(el("dt", label), el("dd", value)); return row; }));
    $("quick").replaceChildren(...view.quick.map((words) => { const b = el("button", words); b.type = "button"; b.addEventListener("click", () => { say(words); $("text").focus({ preventScroll: true }); }); return b; }));
  }
  async function say(words) {
    const current = chat;
    if (!current || $("say").querySelector("button").disabled) return false;
    const mine = bubble(words, true);
    busy(true);
    const waiting = current.kind === "ai" ? bubble("Writing a reply") : null;
    if (waiting) waiting.classList.add("waiting");
    try {
      const view = await current.send(words);
      if (chat === current) { if (waiting) waiting.remove(); show(view); }
    } catch (error) {
      if (chat !== current) return true;
      if (waiting) waiting.remove();
      mine.remove();
      if (!$("text").value) $("text").value = words;
      const slow = error.name === "TimeoutError" || error.name === "TypeError";
      bubble((slow ? "The server didn't answer." : error.message) + " Your message is back in the box. Send it again, or choose Start again.");
    } finally {
      if (chat === current) busy(false);
    }
    return true;
  }
  let starts = 0;
  async function restart() {
    const mine = (starts += 1);
    chat = null;
    busy(true);
    $("log").replaceChildren();
    const next = location.protocol.startsWith("http") ? await aiChat().catch(rulesChat) : rulesChat();
    if (mine !== starts) return;
    chat = next;
    $("engine").textContent = NOTES[chat.kind];
    show(chat.first);
    busy(false);
  }
  if ($("say")) {
  $("restart").addEventListener("click", restart);
  $("say").addEventListener("submit", async (event) => {
    event.preventDefault();
    const words = $("text").value.trim();
    if (!words || $("say").querySelector("button").disabled) return;
    $("text").value = "";
    say(words);
  });
  restart();
  }

  // ---- The free check ----
  if ($("ask")) $("ask").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const needs = form.getAll("need");
    const message = `Hi, I'm ${form.get("person")} from ${form.get("studio")}. I'd like the free check.` + (needs.length ? ` We want help with: ${needs.join(", ")}.` : "");
    const box = $("result");
    box.replaceChildren(el("pre", message));
    const link = (label, href) => { const a = el("a", label, "button"); a.href = href; if (href.startsWith("https")) { a.target = "_blank"; a.rel = "noopener"; } box.append(a); };
    if (site.whatsapp) link("Send on WhatsApp", `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`);
    if (site.email) link("Send by email", `mailto:${site.email}?subject=${encodeURIComponent("Free check for " + form.get("studio"))}&body=${encodeURIComponent(message)}`);
    if (!site.whatsapp && !site.email) box.append(el("p", "This is a preview, so the message can't be sent yet. Add an email or WhatsApp number in config.js."));
  });
})();
