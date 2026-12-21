// Editorial translation for /news/tech/anthropic-blocage-pretraining-ia-18-decembre — reviewed for 21 December 2026.
const fields = {
    "title": "ANTHROPIC",
    "accent": "AI RESEARCH BLOCKED.",
    "dek": "Anthropic announces that from the next Opus onward, Claude will refuse requests about the pretraining of large language models, and has slowed its progress in AI research since Fable 5.2.",
    "lead": "The post is signed Sam McCandlish, co-founder and Responsible Scaling Officer, and published on 18 December 2026. Anthropic speaks of “compute multipliers”, algorithms that deliver the same capabilities with fewer chips.",
    "intro": "The company distinguishes two measures: visible blocks on requests, and training changes that limit what the model knows without targeting how it behaves. Coding and machine learning on non-language models are not affected.",
    "h2": "WHAT WILL BE BLOCKED",
    "p1": "From the next Opus onward, Claude will block work on pretraining data, tokenizers, model architectures, optimizers and scaling, at all model sizes. The block will be visible: in the apps, the request automatically falls back to an earlier Claude model, and API developers can opt in.",
    "p2": "Most reinforcement learning and kernel work will not be blocked initially, but Anthropic expects to add further blocks in future models. The measure applies to all users by default, because the company cannot always tell who is behind a request and discoveries spread quickly.",
    "quote": "I don’t want Claude to help build dangerous models without safeguards, or to feed an intelligence explosion that humans can’t control.",
    "quoteBy": "SAM MCCANDLISH, “EXPANDING OUR SAFEGUARDS ON AI RESEARCH”, ANTHROPIC, 18 DECEMBER 2026",
    "h2b": "RELEASED MODELS, INTERNAL MODELS",
    "p3": "Anthropic states that its internal research models do not carry these limits: the company says it can guard a discovery, test the models built with it and slow down if needed. It delayed its next major pretraining run by at least six weeks and is testing a fourteen-day waiting period before using its new models for capability work.",
    "p4": "The company says Fable 5.2 remains at least as honest as an unmodified version and within the margin of error on hallucinations, general coding and traditional machine learning. It would prefer these rules to be imposed by law on all developers, with waiting periods of sixty to ninety days.",
    "takeText": "Anthropic announces on 18 December 2026 that from the next Opus onward, Claude will block research on the pretraining of large language models (data, tokenizers, architectures, optimizers, scaling), with a visible fallback to an earlier model. Since Fable 5.2, the training of public models has also been adjusted to slow this progress. Coding and non-language models are not targeted.",
    "cover": "ANTHROPIC · AI SAFEGUARDS",
    "imageAlt": "Visual of the Anthropic announcement “Expanding our safeguards on AI research”.",
    "credit": "Visual reused from Anthropic’s official announcement of 18 December 2026. No official video is embedded.",
    "imageCredit": "OFFICIAL VISUAL · ANTHROPIC",
    "source": "Official source: ANTHROPIC, Sam McCandlish, “Expanding our safeguards on AI research”, published 18 December 2026; measures, fallbacks and internal evaluations checked on 21 December.",
    "sourceName": "ANTHROPIC",
    "category": "TECH · ANTHROPIC",
    "readTime": "3 MIN READ",
    "take": "KEY TAKEAWAY",
    "sourceDetail": "Read Anthropic’s official announcement"
};
export default fields;
