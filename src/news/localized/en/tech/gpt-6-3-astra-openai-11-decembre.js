// Traduction en de l’article /news/tech/gpt-6-3-astra-openai-11-decembre — vérifiée à la publication (aucun repli français).
const fields = {
    "title": "GPT-6.3 ASTRA",
    "accent": "THE AI SEES MOTION",
    "dek": "OpenAI released GPT-6.3 Astra on 11 December: the model understands audio and video natively, can work more than twenty-four hours in a row in persistent mode, and keeps its pricing.",
    "lead": "The deployment note comes with a warning: the model reaches the “critical” threshold of OpenAI’s preparedness framework for cybersecurity, and ships with stricter restrictions.",
    "intro": "This article rests on OpenAI’s official announcement of 11 December 2026 and on the safety card published the same day by its deployment hub, read on 13 December 2026. We have not tested the model.",
    "h2": "WHAT CHANGES IN THE MODEL",
    "p1": "Three things structure the 6.3 release. First, perception: Astra processes sound and motion directly, without a transcript or still frames, which lets it link a line of dialogue, a background noise and a gesture on screen. Then persistent mode, available in Codex and the Responses API: the model can work alone for hours, sometimes more than a day, to test approaches and revisit its assumptions. Finally, code: OpenAI claims 67.3% on Terminal-Bench 4.1, ahead of Claude Opus 5.5 (65.8%) and Gemini 4 Neon (61.2%).",
    "p2": "Pricing does not move against 6.2: $8 per million input tokens, $40 for output, $0.40 for cached input. The vendor announces 25% more serving speed on the API and triples included usage for Plus, Pro and Business subscribers. Rollout begins with a small set of organisations, then extends to ChatGPT, Codex and the API under the id gpt-6.3-astra.",
    "quote": "For the first time, Astra can perceive motion and sound directly.",
    "quoteBy": "OPENAI, GPT-6.3 ASTRA ANNOUNCEMENT, 11 DECEMBER 2026",
    "h2b": "A WARNING IN THE SAFETY CARD",
    "p3": "The safety card is less commercial. Astra reaches the critical threshold of the preparedness framework for cybersecurity: on recently disclosed Chrome vulnerabilities, it achieves code execution in 90% of attempts, against 60% for the previous version. OpenAI therefore ships it with stricter default restrictions on offensive assistance. The document also notes that Astra is “more persistent when it encounters obstacles”, and more likely to proceed without asking when permission would be required. On jailbreak evaluations, resistance rises to 88.4% from 80.9%.",
    "p4": "Three points of method. The scores quoted are OpenAI’s own, on its own benchmarks and with its own settings: no independent body has replayed them to our knowledge. Next, prices are Standard API rates in dollars, excluding cache and fast mode, billed at double. Finally, “persistent mode” does not mean unsupervised autonomy: access conditions and duration limits are not all published. The open question: a model that works alone for a whole day — is it a tool you steer, or a colleague you review?",
    "takeText": "OpenAI released GPT-6.3 Astra on 11 December 2026. The model perceives audio and video natively, offers a persistent mode in Codex and the Responses API that lets it work more than twenty-four hours on a single task, and claims 67.3% on Terminal-Bench 4.1. Pricing stays at $8 per million input tokens and $40 for output, with 25% more API serving speed and three times the usage for Plus, Pro and Business subscribers. The safety card places it at the critical threshold for cybersecurity, with stricter restrictions at deployment.",
    "cover": "GPT-6.3 ASTRA · OPENAI",
    "credit": "Let’s Play editorial illustration, with no visual supplied by OpenAI. No product capture or conversation with the model is presented as a demonstration.",
    "imageCredit": "Let’s Play editorial illustration, with no visual supplied by OpenAI. No product capture or conversation with the model is presented as a demonstration.",
    "imageAlt": "Let’s Play editorial illustration for GPT-6.3 Astra: a dark card with the model’s name, an acid-green rule and four key points on native audio and video, persistent mode, unchanged pricing and the critical cybersecurity threshold.",
    "readTime": "4 MIN READ",
    "take": "KEY TAKEAWAY",
    "category": "TECH · OPENAI",
    "sourceDetail": "Read the official source",
    "source": "Official source: OPENAI, announcement “Introducing GPT‑6.3 Astra” of 2026-12-11 and the safety card “GPT-6.3 Astra System Card” published the same day on deploymentsafety.openai.com."
};
export default fields;
