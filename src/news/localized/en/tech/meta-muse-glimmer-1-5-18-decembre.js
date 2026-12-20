// Editorial translation for /news/tech/meta-muse-glimmer-1-5-18-decembre — reviewed for 20 December 2026.
const fields = {
    "title": "MUSE GLIMMER 1.5",
    "accent": "30 BILLION, RUN LOCALLY.",
    "dek": "Meta publishes Muse Glimmer 1.5 on 18 December, an open 30-billion-parameter model that runs on a single consumer GPU, with a one-million-token context window.",
    "lead": "Meta presents Muse Glimmer 1.5 as a dense multimodal model that, by its own measurements, reaches agent and coding performance previously reserved for models of hundreds of billions of parameters, while running locally.",
    "intro": "The announcement was published on 18 December on Meta's research blog. The weights are available on dev.meta.ai and Hugging Face, with two quantised variants and DFlash-2 drafts; the muse-inference engine is published as open source on GitHub.",
    "h2": "AGENTS AND CODE, LOCALLY",
    "p1": "Muse Glimmer 1.5 builds on the efficient architecture of Muse Glimmer 1.0, with shorter reasoning and fewer tool calls according to Meta. The model accepts images and video as input, with adjustable reasoning effort, and targets complex coding tasks and multi-step agent flows.",
    "p2": "Meta publishes a results table on agent, coding and multimodal benchmarks, compared with Muse Glimmer 1.0 and competing open models. These figures come from the company and its published methodology: they describe announced performance, with no independent measurement provided in the post.",
    "quote": "Best-in-class agentic and coding performance on a Mac or PC with a single consumer GPU.",
    "quoteBy": "META, POST “MUSE GLIMMER 1.5: PUSHING THE FRONTIER OF LOCAL AGENTIC MODELS”, 18 DECEMBER 2026",
    "h2b": "ONE MILLION TOKENS IN 32 GB",
    "p3": "Meta announces two quantised checkpoints, INT4 and NVFP4, which reduce the memory footprint while preserving original quality. With a 4-bit quantised KV cache, 32 GB of RAM is enough for a one-million-token context window, according to the company, to keep large codebases and long histories in memory.",
    "p4": "The model is published under the Apache 2.0 licence and works with several runtimes, including llama.cpp and ExecuTorch, with large-scale serving via vLLM and SGLang. Real requirements depend on hardware and configuration: the memory figures exclude compute buffers, and we have not tested the model for this news item.",
    "takeText": "Muse Glimmer 1.5, published by Meta on 18 December 2026, is an open 30-billion-parameter model that runs locally on a single consumer GPU. It accepts images and video, targets agents and coding, and reaches a one-million-token context window with 32 GB of RAM in 4-bit quantisation according to Meta. The weights are under Apache 2.0, with the muse-inference engine open source.",
    "cover": "META · MUSE GLIMMER 1.5",
    "imageAlt": "Visual from the Meta research blog for the Muse Glimmer 1.5 announcement.",
    "credit": "Visual reused from the official Meta announcement of 18 December 2026. No official video dedicated to this model is embedded.",
    "imageCredit": "OFFICIAL VISUAL · META",
    "source": "Official announcement “Muse Glimmer 1.5: Pushing the Frontier of Local Agentic Models”, published 18 December 2026 on the Meta research blog; features, benchmarks and deployment checked on 20 December.",
    "sourceName": "META",
    "category": "TECH · META",
    "readTime": "3 MIN READ",
    "take": "KEY TAKEAWAY",
    "sourceDetail": "Read the official Meta announcement"
};
export default fields;
