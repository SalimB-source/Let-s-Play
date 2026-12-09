// Traduction en de l’article /news/tech/anthropic-usage-policy-cryptanalyse-8-decembre — vérifiée à la publication (aucun repli français).
const fields = {
  "title": "ANTHROPIC",
  "accent": "NO BREAKING ANY MORE.",
  "dek": "Anthropic now bans using Claude to break deployed cryptography: new safeguards on Opus 5.5, Fable 5.2 and Mythos 5.2, and a “Do Not Develop Cryptographic Attacks” section.",
  "lead": "The change is dated 8 December in Anthropic’s changelog: the model’s usage policy is updated, and the cyber safeguards are expanded at the same time. The company explicitly targets new or improved methods of breaking cryptography in the field.",
  "intro": "This article rests on the official post “Updates to our Usage Policy and cyber safeguards for cryptanalysis” of 8 December 2026, on Claude’s changelog and on the joint statement from Anthropic and OpenAI of 5 December, read on 9 December 2026.",
  "h2": "WHAT THE POLICY FORBIDS",
  "p1": "The wording covers two things: developing novel or improved methods to break widely used cryptography in real-world systems, legacy and deprecated schemes included, and developing better techniques for solving the mathematical problems that cryptography relies on. The post cites attacks on today’s standard algorithms, on their post-quantum replacements and on the design of secure communication protocols. Affected requests will soon show under a “cryptanalysis” category.",
  "p2": "The safeguards are live on Claude Opus 5.5, Fable 5.2 and Mythos 5.2, and the company expects them to affect less than 0.006% of Opus sessions. They apply to every customer, including those in the cyber verification programme, which was treated more permissively until now. The post also lists what stays allowed: learning about, teaching or explaining published work, using or implementing cryptography, designing new schemes, and unrelated mathematical research.",
  "quote": "Starting today, our Usage Policy will prohibit using Claude to develop novel or improved methods to break widely used cryptography, or to solve the mathematical problems its security relies on.",
  "quoteBy": "ANTHROPIC, POST OF 8 DECEMBER 2026",
  "h2b": "WHAT IT DOES NOT SETTLE",
  "p3": "The company admits false positives in advance: legitimate work — designing new cryptography, or research in number theory or complexity — may be blocked, and can be reported with Claude Code’s feedback command. The context is known: on 5 December, Anthropic and OpenAI published a joint statement about weaknesses their researchers separately found while testing unreleased models, and their support for a fast move to post-quantum standards.",
  "p4": "Three points of method. The text does not say how the rule is enforced beyond the request category, and it provides no cryptography-specific exception, unlike other sections of the policy. The ban binds people using Claude, not other labs. And the reporting on government agencies comes from the press, not an official document. The open question: who decides what counts as “widely deployed” cryptography, and on which closed list?",
  "takeText": "Anthropic updated its usage policy on 8 December 2026: Claude may no longer be used to develop novel or improved methods to break deployed cryptography, or to solve the mathematical problems it relies on. The safeguards are live on Opus 5.5, Fable 5.2 and Mythos 5.2, apply to every customer, and cover post-quantum algorithms too.",
  "cover": "ANTHROPIC · USAGE POLICY",
  "credit": "Let’s Play editorial illustration, with no visual supplied by Anthropic. No product capture or model conversation is presented as a demonstration.",
  "imageCredit": "Let’s Play editorial illustration, with no visual supplied by Anthropic. No product capture or model conversation is presented as a demonstration.",
  "imageAlt": "Let’s Play editorial illustration for Anthropic’s usage policy update: a closed padlock and a key set aside, on a purple background, with the word “cryptanalysis”.",
  "readTime": "4 MIN READ",
  "take": "KEY TAKEAWAY",
  "category": "TECH · ANTHROPIC",
  "sourceDetail": "Read the official source",
  "source": "Official source: ANTHROPIC, post “Updates to our Usage Policy and cyber safeguards for cryptanalysis”, published on 2026-12-08, plus the joint statement from Anthropic and OpenAI of 2026-12-05."
};
export default fields;
