# StudySync — AI Learning Assistant

An AI-powered study tool that turns your PDFs into interactive learning experiences. Upload a document and get instant flashcards, quizzes, summaries, and a contextual AI chat — all powered by RAG (Retrieval-Augmented Generation) with local embeddings.

**Live demo:** [studysync-drab.vercel.app](https://studysync-drab.vercel.app)

---

## Features

- **PDF Upload & Processing** — Upload any PDF; text is extracted, chunked, and embedded automatically
- **AI Chat** — Ask questions about your document; answers are grounded in the actual content via RAG
- **Flashcard Generation** — AI generates flashcard sets from your document with one click
- **Quiz Generation** — Multiple-choice quizzes auto-generated from document content
- **Document Summary** — Cached AI-generated summary for each document
- **Concept Explainer** — Highlight any concept and get a plain-English explanation
- **Progress Tracking** — Tracks quiz scores and study activity over time
- **User Auth** — JWT-based auth with profile photo upload

---

## Tech Stack

### Frontend
- React 19 + Vite 7
- React Router DOM v7
- Tailwind CSS v4
- Axios, react-hot-toast, react-markdown

### Backend
- Node.js + Express v5 (ES modules)
- MongoDB + Mongoose
- Redis (rate limiting via `ioredis`)
- JWT authentication + bcryptjs
- Multer (memory storage) → Cloudinary (PDF + avatar storage)
- pdf-parse (text extraction)

### AI / ML
- **LLM:** Groq API — `llama-3.3-70b-versatile` (free tier: 14,400 req/day)
- **Embeddings:** Local model via `@xenova/transformers` — `all-MiniLM-L6-v2` q8 quantized (~6MB, runs on server CPU, no API cost)
- **Vector search:** MongoDB Atlas Vector Search (384-dim cosine similarity)

### Infrastructure
- **Frontend hosting:** Vercel
- **Backend hosting:** Render
- **File storage:** Cloudinary (PDFs + avatars)
- **Database:** MongoDB Atlas
- **Cache/Rate limiting:** Redis Cloud

---

## Project Structure

```
├── backend/
│   ├── config/          # DB, Redis, Cloudinary, Multer config
│   ├── controllers/     # Route handlers (auth, documents, AI, quizzes, etc.)
│   ├── middleware/      # Auth guard, error handler, rate limiter
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── utils/           # groqService, embeddingService, vectorStore, pdfParser, textChunker
│   ├── server.js        # Express entry point
│   └── .env.example     # Required environment variables
│
└── frontend/
    └── ai-learning-assistant/
        └── src/
            ├── components/  # Reusable UI components
            ├── context/     # Auth context
            ├── pages/       # Route-level page components
            └── utils/       # Axios instance, API path constants
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier)
- Groq API key — [console.groq.com](https://console.groq.com)
- Cloudinary account — [cloudinary.com](https://cloudinary.com)
- Redis instance — [redis.io/try-free](https://redis.io/try-free)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
node server.js
```

### Frontend

```bash
cd frontend/ai-learning-assistant
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:8000`.

---

## How RAG Works in This App

1. When a PDF is uploaded, the text is extracted and split into overlapping chunks (~500 tokens, 50-token overlap)
2. Each chunk is embedded using a local `all-MiniLM-L6-v2` model (384-dimensional vectors)
3. Embeddings are stored in MongoDB with Atlas Vector Search index
4. When a user asks a question, the query is embedded and the top-k most similar chunks are retrieved
5. The retrieved chunks are injected into the Groq LLM prompt as context, so answers are grounded in the actual document

---

## Environment Variables

See [`backend/.env.example`](backend/.env.example) for all required variables with descriptions.
