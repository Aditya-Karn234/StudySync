import { pipeline, env } from '@huggingface/transformers';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Store the model inside the project at backend/models/ instead of the
// system HuggingFace cache. This makes it predictable on any deployment
// target — VPS, Docker, Render, Railway — as long as the folder is
// on persistent storage (or baked into the Docker image).
env.cacheDir = path.join(__dirname, '..', 'models');

const MODEL = 'Xenova/all-MiniLM-L6-v2'; // 384-dim ONNX, ~90MB, no auth required
const BATCH_SIZE = 32; // memory-safe batch size for CPU inference

let embedder = null;

const getEmbedder = async () => {
  if (!embedder) {
    console.log('[Embeddings] Loading local model (first run downloads ~90MB to backend/models/)...');
    embedder = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
    console.log('[Embeddings] Model ready.');
  }
  return embedder;
};

/**
 * Embed an array of document chunks locally, batched to control memory.
 * Prefixes each text with "search_document: " as required by nomic-embed-text.
 * Returns float[][] — one normalized 768-dim vector per text.
 */
export const embedTexts = async (texts) => {
  if (!texts || texts.length === 0) return [];

  const embed = await getEmbedder();
  const all = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const output = await embed(batch, { pooling: 'mean', normalize: true });
    all.push(...output.tolist());
  }

  return all;
};

/**
 * Embed a single query string for similarity search.
 * Prefixes with "search_query: " as required by nomic-embed-text.
 * Returns float[].
 */
export const embedQuery = async (text) => {
  const embed = await getEmbedder();
  const output = await embed(text, { pooling: 'mean', normalize: true });
  return output.tolist()[0];
};
