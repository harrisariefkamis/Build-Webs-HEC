# HEC RAG Service

Microservice Python (Flask + LangGraph) untuk asisten CS & FAQ Haliyora English
Course. Frontend Next.js memanggil layanan ini melalui proxy `/api/cs-chat`.

## Struktur

```text
rag-service/
├── app/
│   ├── db/            # Embedding Ollama & akses Supabase pgvector
│   ├── graph/         # State, node, dan workflow LangGraph
│   ├── memory/        # Memori percakapan Redis + fallback in-memory
│   ├── routes/        # Blueprint Flask (/health, /api/v1/chat)
│   ├── config.py      # Konfigurasi environment
│   └── main.py        # Application factory Flask
├── scripts/
│   └── seed_and_test_retrieval.py
├── tests/
│   └── test_chat.py
├── .env.example
├── requirements.txt
└── run.py
```

## Endpoint

| Method | Path | Deskripsi |
| --- | --- | --- |
| `GET` | `/health` | Status layanan |
| `POST` | `/api/v1/chat` | Body JSON `{ message, session_id? }` |

## Konfigurasi

Salin `.env.example` menjadi `.env`, lalu sesuaikan `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `OLLAMA_*`, `REDIS_URL`,
dan `CORS_ORIGINS`. Lihat [`docs/deployment-vercel.md`](../docs/deployment-vercel.md)
untuk panduan lengkap.

## Menjalankan

```powershell
Set-Location rag-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m app.main
```

Seed knowledge base setelah Ollama dan Supabase siap:

```powershell
python scripts/seed_and_test_retrieval.py
pytest
```
