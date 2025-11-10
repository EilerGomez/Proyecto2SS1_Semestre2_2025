// Parche temporal para nsfwjs con ESM
import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Reemplazar importación de 'buffer/' usada por nsfwjs
const buffer = require("buffer"); // esto carga buffer/index.js
globalThis.Buffer = buffer.Buffer;
