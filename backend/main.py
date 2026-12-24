from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from search import load_documents, search

app = FastAPI(title="Semantic Search Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str
    top_k: int = 5


@app.on_event("startup")
async def startup_event():
    """
    Automatically load and embed documents when the server starts.
    This runs once before any requests are handled.
    """
    print("Server starting — loading documents...")
    count = load_documents()
    print(f"Ready. {count} documents loaded.")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/load")
def reload_documents():
    """
    Reload documents from disk without restarting the server.
    Call this after adding new .txt files to the documents folder.
    """
    try:
        count = load_documents()
        return {"message": f"Loaded {count} documents."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/search")
def semantic_search(request: SearchRequest):
    """
    Search documents by meaning, not keywords.
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        results = search(request.query, request.top_k)
        return {"query": request.query, "results": results}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))