import mongoose from 'mongoose';
import DocumentChunk from '../models/DocumentChunk.js';
import { embedTexts, embedQuery } from './embeddingService.js';

/**
 * Embed all chunks for a document and bulk-insert into documentchunks collection.
 * @param {string} documentId
 * @param {string} userId
 * @param {Array<{content: string, chunkIndex: number, pageNumber?: number}>} chunks
 */
export const storeChunkEmbeddings = async (documentId, userId, chunks) => {
  if (!chunks || chunks.length === 0) return;

  const texts = chunks.map((c) => c.content);
  const embeddingVectors = await embedTexts(texts);

  const docs = chunks.map((chunk, i) => ({
    documentId,
    userId,
    content: chunk.content,
    chunkIndex: chunk.chunkIndex,
    pageNumber: chunk.pageNumber,
    embedding: embeddingVectors[i],
  }));

  await DocumentChunk.insertMany(docs);
};

/**
 * Run Atlas Vector Search to find the top-k most relevant chunks.
 * @param {string} documentId
 * @param {string} userId
 * @param {string} queryText
 * @param {number} k  number of results
 * @returns {string[]} array of chunk content strings
 */
export const similaritySearch = async (documentId, userId, queryText, k = 4) => {
  const queryVector = await embedQuery(queryText);

  const results = await DocumentChunk.aggregate([
    {
      $vectorSearch: {
        index: 'vector_index',
        path: 'embedding',
        queryVector,
        numCandidates: k * 10,
        limit: k,
        filter: {
          documentId: new mongoose.Types.ObjectId(documentId),
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
    },
    {
      $project: { content: 1, _id: 0 },
    },
  ]);

  return results.map((r) => r.content);
};

/**
 * Delete all stored chunk embeddings for a document (called on document delete).
 * @param {string} documentId
 */
export const deleteChunksByDocument = async (documentId) => {
  await DocumentChunk.deleteMany({ documentId });
};
