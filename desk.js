// The backup chat, used when the AI server in ../desk is not running. No AI and no network: same input, same output.
(function (root) {
  const AREAS = ["Whitefield", "HSR Layout", "Sarjapur Road", "Electronic City", "Hebbal", "Yelahanka", "Marathahalli", "Bellandur", "Indiranagar", "Koramangala", "JP Nagar", "Jayanagar", "Rajajinagar", "Malleshwaram", "Kanakapura Road", "Bannerghatta Road", "Hennur", "Thanisandra", "Varthur", "Brookefield", "Banashankari", "BTM Layout", "KR Puram", "Devanahalli"];
  const SHORT = { hsr: "HSR Layout", sarjapur: "Sarjapur Road", ecity: "Electronic City", "e-city": "Electronic City", btm: "BTM Layout", kanakapura: "Kanakapura Road", bannerghatta: "Bannerghatta Road" };
  const MONTHS = "january|february|march|april|may|june|july|august|september|october|november|december";
  const UNSURE = /\b(not sure|don'?t know|no idea|not decided|skip)\b/i;

  const ASK = {
    home: "What kind of home is it? For example, a 2BHK, a 3BHK or a villa.",
    area: "Which area is it in?",
    budget: "What budget do you have in mind? A rough range is fine.",
    possession: "When do you get the keys, or do you have them already?",
    visit: "When would you like to meet the designer? The studio will confirm the time.",
  };
  const ORDER = ["home", "area", "budget", "possession", "visit"];
  const QUICK = {
    home: ["2BHK", "3BHK", "Villa"],
    area: ["Whitefield", "HSR Layout", "Hebbal"],
    budget: ["8 to 10 lakh", "Around 15 lakh", "Not sure"],
    possession: ["I have the keys", "In March", "Not sure"],
    visit: ["Saturday morning", "Sunday afternoon"],
  };

  function start() {
    return { lead: { home: "", area: "", budget: "", possession: "", visit: "" }, status: "New enquiry", next: "Nothing yet", ended: "" };
  }
  const missing = (lead) => ORDER.find((key) => !lead[key]) || "";
  const greeting = () => "Hi, thanks for writing to Sample Studio. I'm the studio's automated assistant. I'll take a few details so the designer can help you. " + ASK.home;

  function extract(text, asked) {
    const found = {};
    const lower = text.toLowerCase();
    const bhk = lower.match(/\b([1-6])\s*-?\s*bhk\b/);
    if (bhk) found.home = bhk[1] + "BHK";
    else if (/\b(villa|independent house|duplex|penthouse|office)\b/.test(lower)) {
      const kind = lower.match(/\b(villa|independent house|duplex|penthouse|office)\b/)[1];
      found.home = kind[0].toUpperCase() + kind.slice(1);
    }
    const area = AREAS.find((name) => lower.includes(name.toLowerCase()));
    const short = Object.keys(SHORT).find((key) => new RegExp("(^|[^a-z])" + key + "([^a-z]|$)").test(lower));
    if (area || short) found.area = area || SHORT[short];
    const money = lower.match(/(\d+(?:\.\d+)?)(?:\s*(?:-|to)\s*(\d+(?:\.\d+)?))?\s*(lakhs?|lacs?|l|crores?|cr)\b/);
    if (money) found.budget = "₹" + money[1] + (money[2] ? "–" + money[2] : "") + (/^cr/.test(money[3]) ? " crore" : " lakh");
    if (/\b(have|got|received) (the |my |our )?keys\b|\balready (moved|have|got)\b|\bready to move\b/.test(lower)) found.possession = "Has the keys";
    else {
      const month = lower.match(new RegExp("\\b(" + MONTHS + ")\\b"));
      const isVerb = month && month[1] === "may" && !/\b(in|by|from|this|next) may\b|^\s*may\s*$/.test(lower);
      if (month && !isVerb) found.possession = month[1][0].toUpperCase() + month[1].slice(1);
      else if (/\bnext month\b/.test(lower)) found.possession = "Next month";
    }

    // Take a plain answer to the question just asked, but never a question back.
    if (asked && !found[asked] && !Object.keys(found).length && !text.includes("?")) {
      if (UNSURE.test(text)) found[asked] = asked === "visit" ? "To be agreed by phone" : "Not decided yet";
      else if (asked === "budget") {
        const bare = lower.match(/^\D{0,12}(\d{1,3})\D{0,6}$/);
        if (bare) found.budget = "₹" + bare[1] + " lakh";
      } else if (asked !== "home" && /[a-z0-9]/i.test(text)) found[asked] = text.trim().slice(0, 60);
    }
    return found;
  }

  function reply(state, input) {
    const text = String(input).trim();
    const lower = text.toLowerCase();
    const next = { ...state, lead: { ...state.lead } };
    const answer = (words, changes) => ({ state: Object.assign(next, changes), text: words });

    if (state.ended === "stop") {
      if (!/^\s*start\b/i.test(text)) return answer("You asked us to stop, so I won't continue. Write START if you'd like to carry on.");
      return answer("Welcome back. " + (missing(next.lead) ? ASK[missing(next.lead)] : "The studio has your details."), { ended: "", status: "Collecting details", next: "Wait for the homeowner" });
    }
    if (/^\s*stop\b|\bstop (messaging|contacting|texting|writing)\b|\bunsubscribe\b|\b(don'?t|do not) (message|contact|text|call|write)\b/.test(lower))
      return answer("Understood. You won't get any more messages from us.", { ended: "stop", status: "Asked to stop", next: "Don't contact again" });
    if (/\b(are you|is this|am i (talking|chatting) (to|with))\b.*\b(bot|ai|robot|human|real|person|automated|machine)\b/.test(lower))
      return answer("I'm an automated assistant, not a person. Would you like someone from the studio to call you? If not, we can carry on. " + (missing(next.lead) ? ASK[missing(next.lead)] : ""));
    if (/\b(complain|complaint|refund|cheated|damaged|leaking|broken|lawyer|police|worst)\b/.test(lower))
      return answer("I'm sorry about this. I won't try to settle it here. A person from the studio will read this chat and contact you.", { ended: "human", status: "Complaint, needs a person", next: "Owner to call today" });
    if (/\b(human|real person|call me|call back)\b|\b(talk|speak) (to|with)\b/.test(lower))
      return answer("Of course. I've passed this to the studio, with what you've told me so far. Someone will call you, and you won't need to repeat it.", { ended: "human", status: "Wants a person", next: "Call back" });

    const asked = missing(next.lead);
    const wantsPrice = /\b(price|cost|rate|rates|how much|quote|quotation|discount|charge|charges|estimate|cheaper|per sq)\b/.test(lower);
    const wantsPromise = /\b(guarantee|promise|finish by|complete by|how (long|many days)|deadline)\b/.test(lower);
    const found = extract(text, wantsPrice || wantsPromise ? "" : asked);
    Object.keys(found).forEach((key) => { if (key === asked || !next.lead[key] || found[key]) next.lead[key] = found[key]; });
    const nowAsk = missing(next.lead);

    let lead = "";
    if (wantsPrice) lead = "I can't give a final price or a discount. The designer does that after seeing the home and what you want done. ";
    else if (wantsPromise) lead = "I can't promise dates. The designer will confirm the timeline with you. ";
    else if (Object.keys(found).length) lead = "Noted. ";
    else if (asked) lead = "Sorry, I didn't catch that. ";

    if (state.ended === "human") return answer("Added to your notes. Someone from the studio will be in touch.");
    if (!nowAsk) {
      const first = asked === "visit";
      return answer(lead + (first ? "I've asked for " + next.lead.visit + ". The studio will confirm the time with you." : "The studio has your details and will confirm the visit."), { status: "Visit requested", next: "Confirm the visit time" });
    }
    return answer(lead + ASK[nowAsk], { status: "Collecting details", next: "Wait for the homeowner" });
  }

  function quick(state) {
    if (state.ended === "stop") return ["START"];
    if (state.ended === "human") return [];
    const key = missing(state.lead);
    return (key ? QUICK[key] : []).concat(["Give me a final price", "Are you a bot?", "Stop messaging me"]);
  }

  const api = { start, greeting, reply, quick };
  if (typeof module !== "undefined") module.exports = api;
  else root.Desk = api;
})(this);
