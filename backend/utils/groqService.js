import Groq from 'groq-sdk';

const MODEL = 'llama-3.3-70b-versatile';

let _groq = null;
const getGroq = () => {
  if (!_groq) {
    if (!process.env.GROQ_API_KEY) {okay
      throw new Error('GROQ_API_KEY is not set in the environment variables.');
    }
    _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return _groq;
};

const ask = async (prompt) => {
  try {
    const response = await getGroq().chat.completions.create({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
    });
    return response.choices[0].message.content;
  } catch (error) {
    if (error.status === 429) {
      const rateLimitErr = new Error('AI rate limit reached. Please wait a moment and try again.');
      rateLimitErr.statusCode = 429;
      throw rateLimitErr;
    }
    throw error;
  }
};

/**
 * Generate flashcards from text
 */
export const generateFlashcards = async (topic, context, count = 10) => {
  const contextSection = context?.trim()
    ? `Use the document context below as your primary source. If the context doesn't fully cover the topic, supplement with your own accurate knowledge.\n\nDocument Context:\n${context}`
    : `No document context is available. Use your own accurate knowledge about this topic.`;

  const prompt = `You are an expert educator and subject-matter specialist.

Generate exactly ${count} high-quality educational flashcards focused specifically on: "${topic}"

${contextSection}

Guidelines:
- Every flashcard must be directly relevant to the topic "${topic}".
- Focus on important ideas, definitions, distinctions, steps, and reasoning.
- Questions must be specific and meaningful, not vague.
- Never use the word "chunk" in any question or answer.

Format each flashcard EXACTLY as:
Q: [Clear, self-contained question]
A: [Accurate, concise answer]
D: [Difficulty: easy, medium, or hard]

Separate flashcards using a line containing only:
---
`;

  try {
    const generatedText = await ask(prompt);

    const flashcards = [];
    const cards = generatedText.split('---').filter(c => c.trim());

    for (const card of cards) {
      const lines = card.trim().split('\n');
      let question = '', answer = '', difficulty = 'medium';

      for (const line of lines) {
        if (line.startsWith('Q:')) {
          question = line.substring(2).trim();
        } else if (line.startsWith('A:')) {
          answer = line.substring(2).trim();
        } else if (line.startsWith('D:')) {
          const diff = line.substring(2).trim().toLowerCase();
          if (['easy', 'medium', 'hard'].includes(diff)) {
            difficulty = diff;
          }
        }
      }

      if (question && answer) {
        flashcards.push({ question, answer, difficulty });
      }
    }

    return flashcards.slice(0, count);
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Groq API error:', error);
    throw new Error('Failed to generate flashcards');
  }
};

/**
 * Generate quiz questions
 */
export const generateQuiz = async (topic, context, numQuestions = 5) => {
  const contextSection = context?.trim()
    ? `Use the document context below as your primary source. If the context doesn't fully cover the topic, supplement with your own accurate knowledge.\n\nDocument Context:\n${context}`
    : `No document context is available. Use your own accurate knowledge about this topic.`;

  const prompt = `You are an expert instructor and exam designer.

Generate exactly ${numQuestions} high-quality multiple-choice questions focused specifically on: "${topic}"

${contextSection}

Guidelines:
- Every question must be directly relevant to the topic "${topic}".
- Mix factual, conceptual, and reasoning-based questions.
- Avoid shallow or trivial questions.
- All options should be plausible.
- Never use the word "chunk" in any question, option, or explanation.

Format each question EXACTLY as:
Q: [Question]
O1: [Option 1]
O2: [Option 2]
O3: [Option 3]
O4: [Option 4]
C: [Correct option — write the FULL option text exactly as in O1–O4]
E: [Short explanation]
D: [Difficulty: easy, medium, or hard]

Separate questions using a line containing only:
---
`;

  try {
    const generatedText = await ask(prompt);

    const questions = [];
    const questionBlocks = generatedText.split('---').filter(q => q.trim());

    for (const block of questionBlocks) {
      const lines = block.trim().split('\n');
      let question = '', options = [], correctAnswer = '', explanation = '', difficulty = 'medium';

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('Q:')) {
          question = trimmed.substring(2).trim();
        } else if (trimmed.match(/^O\d:/)) {
          options.push(trimmed.substring(3).trim());
        } else if (trimmed.startsWith('C:')) {
          correctAnswer = trimmed.substring(2).trim();
        } else if (trimmed.startsWith('E:')) {
          explanation = trimmed.substring(2).trim();
        } else if (trimmed.startsWith('D:')) {
          const diff = trimmed.substring(2).trim().toLowerCase();
          if (['easy', 'medium', 'hard'].includes(diff)) {
            difficulty = diff;
          }
        }
      }

      if (question && options.length === 4 && correctAnswer) {
        questions.push({ question, options, correctAnswer, explanation, difficulty });
      }
    }

    return questions.slice(0, numQuestions);
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Groq API error:', error);
    throw new Error('Failed to generate quiz');
  }
};

/**
 * Generate document summary
 */
export const generateSummary = async (text) => {
  const prompt = `You are an expert educator.

Create a clear, well-structured summary of the text below.
Focus on:
- key ideas
- main arguments
- core definitions
- essential points

Write the summary in a concise, organized manner that is easy for anyone to understand.

Text:
${text.substring(0, 20000)}
`;

  try {
    return await ask(prompt);
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Groq API error:', error);
    throw new Error('Failed to generate summary');
  }
};

/**
 * Chat with document context
 */
export const chatWithContext = async (userMessage, chunks = []) => {
  const context = chunks.map((c) => c.content).join('\n\n');

  const prompt = `You are a knowledgeable, helpful assistant.

You are given:
- Optional CONTEXT extracted from a document (it may be empty or partially relevant).
- A USER MESSAGE, which may be a question, a phrase, or an instruction.

Your rules:
1. Understand what the USER MESSAGE is asking for.
2. Use the CONTEXT when it clearly contributes to the answer.
3. If the CONTEXT is not helpful, simply answer using your own knowledge.
4. Never mention the context or its relevance unless the user explicitly asks.
5. Never refuse to answer. Never suggest using a textbook or external resources.
6. Always give a clear, accurate, complete answer.
7. Never use the word "chunk". If you need to reference where something comes from, say "in your document" or "according to your document".

Context:
${context}

User Message:
${userMessage}

Answer:`.trim();

  try {
    return await ask(prompt);
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Groq API error:', error);
    throw new Error('Failed to process chat request');
  }
};

/**
 * Explain a specific concept
 */
export const explainConcept = async (concept, context) => {
  const prompt = `You are an expert teacher and subject-matter specialist.

Explain the concept of "${concept}" clearly and accurately.
Use the provided context only when it is relevant, but feel free to use your own knowledge to fill gaps or clarify ideas.
Ensure the explanation is intuitive and easy to understand.
Include a short example if helpful.

Context (may be partial):
${context.substring(0, 10000)}
`;

  try {
    return await ask(prompt);
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Groq API error:', error);
    throw new Error('Failed to explain concept');
  }
};
