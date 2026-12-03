// Preload entry: registers the extension-resolving hooks so the data modules
// can be imported directly under plain Node.
import { register } from 'node:module';

register('./quizz-hooks.mjs', import.meta.url);
