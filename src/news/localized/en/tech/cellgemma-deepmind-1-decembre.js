// Traduction en de l’article /news/tech/cellgemma-deepmind-1-decembre — vérifiée à la publication (aucun repli français).
const fields = {
  "title": "CELLGEMMA",
  "accent": "A MODEL IN THE LAB.",
  "dek": "Google DeepMind releases CellGemma, an Apache 2.0 open model that predicts how cells respond to treatments. A lead against CAR T resistance was tested in the lab, not in humans.",
  "lead": "The post is dated 1 December and signed by two DeepMind researchers. The model can be downloaded, runs on a single workstation GPU, and is not a clinical product: it is an open research tool.",
  "intro": "This article rests on Google’s official post published on 1 December, read on 2 December, and on the technical report that post links to. We repeat neither results from other models announced the same week nor third-party commentary: every figure quoted is the vendor’s.",
  "h2": "WHAT DEEPMIND PUBLISHED",
  "p1": "CellGemma is built on the Gemma 4 E4B architecture and trained on more than 564 million cell states: lab lines, patient tumours, cytokines and CRISPR perturbations. For a given cell and treatment, it predicts the gap between the expected response and the actual one, rather than the average.",
  "p2": "The vendor makes two size claims: the model is one sixth the size of last year’s 27-billion-parameter model, and it captures nearly 50% more true biological signal than a simple statistical average. It also has nearly 20,000 dedicated tokens, one per human gene, which avoids splitting gene names into fragments.",
  "quote": "Together with our academic partners, we’ve already put CellGemma’s predictions to the test in the lab.",
  "quoteBy": "GOOGLE, “CELLGEMMA: PREDICTING CELL RESPONSES TO HELP ACCELERATE CANCER RESEARCH”, 1 DECEMBER 2026",
  "h2b": "WHAT THE EXPERIMENT SHOWED",
  "p3": "The experiment targets CAR T therapy aimed at the GPNMB antigen: some tumours do not display enough of it to be attacked. Researchers ran more than a million virtual simulations across nearly 20,000 genes and 15,000 drugs, then tested the top molecules on thyroid cancer lines. Several raised GPNMB expression, and the combined treatment cleared cells that CAR T cells alone left in place.",
  "p4": "A point of method: this proof of concept is in vitro, on cell lines, and the post itself calls it a disease model, not a clinical trial. The 32 benchmarks quoted come from a developer report. The open question: does an open model that runs on one machine really change how molecules are triaged before the bench, or does it move the uncertainty one step along?",
  "take": "KEY TAKEAWAY",
  "takeText": "Google DeepMind released CellGemma on 1 December 2026: an open model under the Apache 2.0 licence, built on Gemma 4 E4B, trained on more than 564 million cell states and runnable on a single GPU. It helped identify molecules that make tumour cells sensitive to GPNMB-targeting CAR T cells — a proof of concept verified in vitro, not a treatment.",
  "imageAlt": "Official CellGemma diagram: cell contexts and perturbation types on the left, the model in the centre, predicted differential expression and effects on the right. © Google.",
  "readTime": "4 MIN READ",
  "category": "TECH · ARTIFICIAL INTELLIGENCE",
  "cover": "CELLGEMMA · GOOGLE DEEPMIND",
  "source": "Official source: GOOGLE, “CellGemma: Predicting cell responses to help accelerate cancer research”, 2026-12-01, read on 2026-12-02, and its technical report.",
  "sourceDetail": "Read the official source",
  "credit": "Official CellGemma diagram published by Google DeepMind: cell contexts and perturbations as input, gene expression and effects as output. © Google. Vendor figure, not a result from our newsroom.",
  "imageCredit": "Official CellGemma diagram published by Google DeepMind: cell contexts and perturbations as input, gene expression and effects as output. © Google. Vendor figure, not a result from our newsroom."
};
export default fields;
