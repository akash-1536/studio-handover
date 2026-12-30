// The previews on the main page. Fixed rules and made-up rates. Nothing leaves the browser.
(function () {
  const Demos = {};
  Demos.rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  Demos.ITEMS = [["Kitchen base units", 1650, 42], ["Kitchen wall units", 1450, 28], ["Wardrobe", 1500, 56], ["Loft", 900, 16], ["False ceiling", 95, 140]];
  Demos.COUNTER = ["Quartz counter", 650, 30];
  // sizes: sq ft for each item. Returns the lines, the subtotal, 18% GST and the total.
  Demos.quote = (sizes, counter) => {
    const lines = Demos.ITEMS.map(([name, rate], i) => ({ name, rate, amount: rate * sizes[i] })).filter((line) => line.amount > 0);
    if (counter) lines.push({ name: Demos.COUNTER[0], rate: Demos.COUNTER[1], amount: Demos.COUNTER[1] * Demos.COUNTER[2] });
    const subtotal = lines.reduce((sum, line) => sum + line.amount, 0), gst = Math.round(subtotal * 0.18);
    return { lines, subtotal, gst, total: subtotal + gst };
  };
  Demos.CHANGES = [{ name: "Loft above the guest wardrobe", why: "18 sq ft at your loft rate of ₹900", cost: 16200, days: 3 }, { name: "Pooja unit in teak", why: "Your teak rate, less the laminate already quoted", cost: 38500, days: 5 }];
  // Changes happen side by side, so the handover moves by the longest one.
  Demos.project = (answers) => {
    const yes = Demos.CHANGES.filter((_, i) => answers[i] === "yes");
    return { total: 1140000 + yes.reduce((sum, c) => sum + c.cost, 0), days: Math.max(0, ...yes.map((c) => c.days)) };
  };
  // Made-up quotes that went quiet: home, value, days quiet, message.
  Demos.QUIET = [
    ["3BHK, Whitefield", "₹9.6 lakh", 23, "Hi Priya, this is Kaavi House. We sent your 3BHK quote on the 7th. Is it still on your mind, or has something changed? A one-line answer helps us either way."],
    ["2BHK, Hennur", "₹6.2 lakh", 41, "Hi Arjun, Kaavi House here. When we spoke, your keys were due this month. Have you got them? If the plan has moved, tell us the new month and we'll write then."],
    ["Villa, Devanahalli", "₹31 lakh", 18, "Hi Meera, this is Kaavi House. You wanted to think about the kitchen finish. Would seeing both samples side by side on a video call help?"],
    ["3BHK, JP Nagar", "₹11.4 lakh", 55, "Hi Rahul, Kaavi House here. We haven't heard back about your quote, so this is our last message about it. If you chose someone else, what made the difference?"],
  ];
  // A project's payments as shares of its value. status: paid, late or later.
  Demos.STAGES = [["Booking", 10, "paid"], ["Design sign-off", 40, "paid"], ["Cabinets on site", 40, "late"], ["Handover", 10, "later"]];
  Demos.payments = (value) => {
    const rows = Demos.STAGES.map(([name, share, status]) => ({ name, status, amount: Math.round((value * share) / 100) }));
    const sum = (status) => rows.filter((r) => r.status === status).reduce((n, r) => n + r.amount, 0);
    return { rows, paid: sum("paid"), late: sum("late"), later: sum("later") };
  };
  // The CRM preview. One made-up client at each stage.
  Demos.JOURNEY = ["Enquiry", "Quote", "Design", "On site", "Handover", "Aftercare"];
  const both = Demos.project(["yes", "yes"]), villa = Demos.payments(3100000);
  Demos.CLIENTS = [
    { name: "Anita", home: "3BHK, Whitefield", stage: "Enquiry", trigger: "New WhatsApp message", said: "Hi, do you do 3BHKs in Whitefield? We get our keys in March.",
      facts: [["Budget", "Not known yet"], ["Keys", "March 2027"]], log: ["Today: first message"],
      did: ["Saved the home, area and key date", "Gave no price, since the budget is unknown", "Picked two free times from your calendar"],
      draft: "Hi Anita, yes, we do 3BHKs in Whitefield. What budget do you have in mind? We can meet on video on Tuesday at 6 or Saturday at 11, whichever suits you.",
      sent: "Sent. The reply will show up here." },
    { name: "Arjun", home: "2BHK, Hennur", stage: "Quote", trigger: "Quote sent 41 days ago, no reply", said: "",
      facts: [["Quoted", "₹6,20,000"], ["Keys", "This month"]], log: ["41 days ago: quote sent", "55 days ago: video call"],
      did: ["Noticed the quote had gone quiet", "Found the key date in your call notes"],
      draft: "Hi Arjun, Kaavi House here. When we spoke, your keys were due this month. Have you got them? If the plan has moved, tell us the new month and we'll write then.",
      sent: "Sent. The agent won't write again unless you ask it to." },
    { name: "Nisha", home: "3BHK, JP Nagar", stage: "Design", trigger: "The client asks for changes", said: "Looks lovely! Can we add a loft above the guest wardrobe? And let's do the pooja unit in teak, not laminate.",
      facts: [["Signed value", "₹11,40,000"], ["Handover", "12 March 2027"]], log: ["3 days ago: 3D views shared", "3 weeks ago: signed"],
      did: ["Loft: 18 sq ft at your rate of ₹900, so ₹16,200", "Teak pooja unit: ₹38,500 more", "Handover moves by about 5 days"],
      draft: "Hi Nisha, both can be done. The loft adds ₹16,200 and the teak pooja unit ₹38,500, ₹54,700 in all, and handover moves by about 5 days. Shall we go ahead?",
      sent: "Sent for the client's yes. No work starts until then.",
      yes: { facts: [["Signed value", Demos.rupees(both.total)], ["Handover", `${12 + both.days} March 2027`]], log: "Today: client agreed to both changes" } },
    { name: "Sneha", home: "3BHK, Sarjapur Road", stage: "On site", trigger: "Supervisor's voice note, 6:40 pm", said: "Kitchen boxes are fixed, shutters are coming Thursday. Tap point in the common bathroom is leaking, plumber didn't pick up. Painter needs the shade code for the TV wall.",
      facts: [["Signed value", "₹9,80,000"], ["Handover", "20 February 2027"]], log: ["Yesterday: kitchen boxes delivered", "Monday: update sent"],
      did: ["Added a job: call the plumber before 10", "Added a job: send the painter the shade code", "Kept the leak out of the client's message unless you tick it"],
      draft: "Good evening! The kitchen units went in today, and the shutters arrive on Thursday. Photos are attached.",
      leak: "Good evening! The kitchen units went in today, and the shutters arrive on Thursday. We also found a leak at the tap point in the common bathroom. The plumber will see it before any tiling. Photos are attached.",
      sent: "Sent. Both jobs are on your team's list." },
    { name: "Vikram", home: "Villa, Devanahalli", stage: "Handover", trigger: "Handover is on Saturday", said: "",
      facts: [["Signed value", "₹31,00,000"], ["Still to pay", Demos.rupees(villa.later)]], log: ["Last week: deep cleaning booked", "Two weeks ago: cabinets fitted"],
      did: ["Made a room-by-room handover checklist", "Found the last payment still due"],
      draft: `Hi Vikram, we're set for handover on Saturday at 11. The last payment of ${Demos.rupees(villa.later)} is due that day. We'll go through each room with you, and anything you point out goes on a list with a date.`,
      sent: "Sent. The checklist is ready for Saturday." },
    { name: "Farhan", home: "2BHK, Jayanagar", stage: "Aftercare", trigger: "New WhatsApp message", said: "One kitchen shutter isn't closing properly.",
      facts: [["Handed over", "August 2026"], ["Warranty", "Until August 2027"]], log: ["August 2026: handover", "September 2026: review received"],
      did: ["Checked that the warranty still covers it", "Opened a repair job and held a carpenter for Thursday"],
      draft: "Hi Farhan, sorry about that. It's covered. Our carpenter can come on Thursday between 10 and 12. Does that work?",
      sent: "Sent. The repair stays open until you close it." },
  ];
  // answers holds "sent" or "own" for each client you've dealt with.
  Demos.waiting = (answers) => Demos.CLIENTS.filter((_, i) => !answers[i]).length;
  // What a made-up Google profile shows: field, as found, after the fix.
  Demos.PROFILE = [
    ["Phone", "Missing", "Same as the website"],
    ["Hours", "Not set", "10 to 7, Monday to Saturday"],
    ["Services", "None listed", "Kitchens, wardrobes, full homes"],
    ["Areas served", "None listed", "Jayanagar, JP Nagar, Banashankari"],
    ["Photos", "3", "24, from finished homes"],
    ["Reviews answered", "0 of 4", "4 of 4, approved by you"],
  ];
  Demos.REEL = [
    ["flat-1", "Your flat has the same plan as 400 others."],
    ["flat-2", "A green kitchen, built in six weeks."],
    ["terrazzo", "Terrazzo counter. Laminate shutters."],
    ["flat-1", "Send us your floor plan."],
  ];
  if (typeof module !== "undefined") module.exports = Demos;
  if (typeof document === "undefined") return;

  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text) node.textContent = text; if (cls) node.className = cls; return node; };
  const row = (cells, head) => { const tr = el("tr"); cells.forEach((text, i) => { const c = el(i ? "td" : "th", text, i ? "num" : ""); if (!i) c.scope = "row"; tr.append(c); }); if (head) tr.className = head; return tr; };

  // Tabs. Each tab list works on its own.
  document.querySelectorAll("[role=tablist]").forEach((list) => {
    const tabs = [...list.querySelectorAll("[role=tab]")];
    const openTab = (tab) => tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $(t.getAttribute("aria-controls")).hidden = !on; });
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => openTab(tab));
      tab.addEventListener("keydown", (event) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!step) return; event.preventDefault(); const next = tabs[(i + step + tabs.length) % tabs.length]; openTab(next); next.focus(); });
    });
  });

  // Google profile
  const profileButtons = [...document.querySelectorAll("[data-profile]")];
  function drawProfile(key) {
    profileButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.profile === key));
    $("profile").replaceChildren(...Demos.PROFILE.map(([field, before, after]) => { const line = el("div"); line.append(el("dt", field), el("dd", key === "after" ? after : before)); return line; }));
  }
  profileButtons.forEach((b) => b.addEventListener("click", () => drawProfile(b.dataset.profile)));
  $("reply-ok").addEventListener("click", () => { $("reply-done").textContent = "Approved. Nothing is posted until you say so."; });

  // Reel
  let frame = 0, timer = null;
  function drawReel() { const [img, words] = Demos.REEL[frame]; $("reel-img").src = `img/${img}.webp`; $("reel-words").textContent = words; }
  function stopReel() { clearInterval(timer); timer = null; $("reel-play").textContent = "Play"; }
  $("reel-play").addEventListener("click", () => {
    if (timer) return stopReel();
    frame = 0; drawReel(); $("reel-play").textContent = "Stop";
    timer = setInterval(() => { frame += 1; drawReel(); if (frame === Demos.REEL.length - 1) stopReel(); }, 1800);
  });

  // Quiet quotes
  const sent = new Set();
  let chosen = 0;
  function drawQuiet() {
    $("quiet-list").replaceChildren(...Demos.QUIET.map(([home, value, days], i) => {
      const b = el("button"); b.type = "button"; b.setAttribute("aria-pressed", i === chosen);
      b.append(el("strong", home), el("span", value), el("span", sent.has(i) ? "Sent" : `Quiet ${days} days`));
      b.addEventListener("click", () => { chosen = i; drawQuiet(); $("quiet-list").children[i].focus(); });
      return b;
    }));
    $("quiet-msg").textContent = Demos.QUIET[chosen][3];
    $("quiet-ok").textContent = sent.has(chosen) ? "Undo" : "Mark as sent";
    $("quiet-done").textContent = sent.has(chosen) ? "When they answer, you record why, and it goes on your day 14 page." : "";
  }
  $("quiet-ok").addEventListener("click", () => { if (!sent.delete(chosen)) sent.add(chosen); drawQuiet(); });

  // Quotation
  const sizes = Demos.ITEMS.map((item) => item[2]);
  let approved = false;
  function drawQuote() {
    const q = Demos.quote(sizes, approved);
    $("lines").replaceChildren(...q.lines.map((l) => row([l.name, Demos.rupees(l.rate), Demos.rupees(l.amount)])));
    $("totals").replaceChildren(row(["Subtotal", "", Demos.rupees(q.subtotal)]), row(["GST, 18%", "", Demos.rupees(q.gst)]), row(["Total", "", Demos.rupees(q.total)], "total"));
    $("quote-flag").hidden = approved;
    $("quote-ok").textContent = approved ? "Undo" : "Add ₹650 a sq ft and approve";
    $("quote-done").textContent = approved ? "Approved, with 30 sq ft of quartz. Your team can send it now." : "";
  }
  Demos.ITEMS.forEach(([name], i) => {
    const label = el("label"), input = el("input"), value = el("output", String(sizes[i]));
    Object.assign(input, { type: "range", min: 0, max: i === 4 ? 300 : 120, step: 2, value: sizes[i] });
    input.addEventListener("input", () => { sizes[i] = +input.value; value.textContent = input.value; approved = false; drawQuote(); });
    label.append(el("span", name), input, value);
    $("sizes").append(label);
  });
  $("quote-ok").addEventListener("click", () => { approved = !approved; drawQuote(); });

  // Studio CRM
  let answers = {}, agreed = {}, leak = false, open = 0;
  const items = (list) => list.map((text) => el("li", text));
  function drawCrm() {
    const c = Demos.CLIENTS[open], answer = answers[open], yes = agreed[open] && c.yes, left = Demos.waiting(answers);
    $("crm-waiting").textContent = left ? `${left} waiting for you` : "Nothing waiting for you";
    $("crm-list").replaceChildren(...Demos.CLIENTS.map((client, i) => {
      const b = el("button"); b.type = "button"; b.setAttribute("aria-pressed", i === open);
      b.append(el("strong", client.name), el("span", client.stage), el("span", answers[i] ? "Done" : "Needs you", answers[i] ? "" : "due"));
      b.addEventListener("click", () => { open = i; drawCrm(); $("crm-list").children[i].focus(); });
      return b;
    }));
    $("crm-name").textContent = `${c.name}, ${c.home}`;
    $("crm-stages").replaceChildren(...Demos.JOURNEY.map((stage, i) => { const li = el("li", stage, i < Demos.JOURNEY.indexOf(c.stage) ? "past" : ""); if (stage === c.stage) li.setAttribute("aria-current", "step"); return li; }));
    $("crm-facts").replaceChildren(...(yes ? c.yes.facts : c.facts).map(([label, value]) => { const line = el("div"); line.append(el("dt", label), el("dd", value)); return line; }));
    const done = yes ? c.yes.log : answer === "sent" ? "Today: you approved the message" : answer === "own" ? "Today: you took this one" : "";
    $("crm-log").replaceChildren(...items(done ? [done, ...c.log] : c.log));
    $("crm-trigger").textContent = c.trigger;
    $("crm-said").textContent = c.said; $("crm-said").hidden = !c.said;
    $("crm-did").replaceChildren(...items(c.did));
    $("crm-draft").textContent = c.leak && leak ? c.leak : c.draft;
    $("crm-leak-row").hidden = !c.leak;
    $("crm-leak").checked = leak; $("crm-leak").disabled = !!answer;
    $("crm-ok").disabled = $("crm-own").disabled = !!answer;
    $("crm-done").textContent = yes ? "Recorded. The price and handover date are updated." : answer === "sent" ? c.sent : answer === "own" ? "It's yours. The agent sends nothing." : "";
    $("crm-yes").hidden = !(c.yes && answer === "sent" && !agreed[open]);
  }
  const act = (change) => () => { change(); drawCrm(); $("crm-list").children[open].focus({ preventScroll: true }); };
  $("crm-ok").addEventListener("click", act(() => { answers[open] = "sent"; }));
  $("crm-own").addEventListener("click", act(() => { answers[open] = "own"; }));
  $("crm-yes").addEventListener("click", act(() => { agreed[open] = true; }));
  $("crm-leak").addEventListener("change", () => { leak = $("crm-leak").checked; drawCrm(); });
  $("crm-reset").addEventListener("click", () => { answers = {}; agreed = {}; leak = false; open = 0; drawCrm(); });

  // The home page links straight to the chat preview.
  if (location.hash === "#t-desk") { const tab = $("t-desk"); tab.closest("details").open = true; tab.click();
    // The page above can still change height as fonts and images arrive, so keep the chat in place until the visitor moves.
    const land = () => tab.scrollIntoView({ behavior: "instant" }), keep = new ResizeObserver(land);
    keep.observe(document.body);
    addEventListener("load", land);
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((name) => addEventListener(name, () => keep.disconnect(), { once: true, passive: true }));
  }

  drawProfile("before"); drawQuiet(); drawQuote(); drawCrm();
})();
