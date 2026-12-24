import os
import numpy as np
from sentence_transformers import SentenceTransformer
from config import EMBEDDING_MODEL, TOP_K, DOCUMENTS_PATH

# Load the model once when the module is imported
# First run downloads ~90MB from HuggingFace, then caches locally
print(f"Loading model: {EMBEDDING_MODEL}")
model = SentenceTransformer(EMBEDDING_MODEL)
print("Model loaded.")

# In-memory store — documents and their embeddings
document_store = {
    "texts": [],      # raw document text
    "filenames": [],  # source filenames
    "embeddings": []  # numpy arrays, one per document
}


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    """
    Measure similarity between two vectors.
    Returns a value between -1 and 1. Closer to 1 = more similar.
    dot(a, b) / (||a|| * ||b||)
    """
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


def load_documents():
    """
    Read all .txt files from the documents folder,
    embed each one, and store in memory.
    """
    if not os.path.exists(DOCUMENTS_PATH):
        os.makedirs(DOCUMENTS_PATH)
        print(f"Created documents folder at {DOCUMENTS_PATH}")
        return 0

    files = [f for f in os.listdir(DOCUMENTS_PATH) if f.endswith(".txt")]

    if not files:
        print("No .txt files found in documents folder.")
        return 0

    print(f"Loading {len(files)} documents...")

    texts = []
    filenames = []

    for filename in files:
        path = os.path.join(DOCUMENTS_PATH, filename)
        with open(path, "r", encoding="utf-8") as f:
            text = f.read().strip()
        if text:
            texts.append(text)
            filenames.append(filename)

    # Embed all documents in one batch — much faster than one at a time
    print("Embedding documents...")
    embeddings = model.encode(texts, show_progress_bar=True)

    # Store everything in memory
    document_store["texts"] = texts
    document_store["filenames"] = filenames
    document_store["embeddings"] = embeddings

    print(f"Loaded and embedded {len(texts)} documents.")
    return len(texts)


def search(query: str, top_k: int = TOP_K) -> list[dict]:
    """
    Semantic search pipeline:
    1. Embed the query
    2. Compare against all document embeddings
    3. Return top_k most similar documents
    """
    if not document_store["texts"]:
        raise ValueError("No documents loaded. Add .txt files to the documents folder and call /load first.")

    # Step 1: embed the query using the same model
    query_embedding = model.encode(query)

    # Step 2: compute cosine similarity between query and every document
    scores = []
    for i, doc_embedding in enumerate(document_store["embeddings"]):
        score = cosine_similarity(query_embedding, doc_embedding)
        scores.append((i, float(score)))

    # Step 3: sort by score descending, take top_k
    scores.sort(key=lambda x: x[1], reverse=True)
    top_results = scores[:top_k]

    # Step 4: build results list
    results = []
    for idx, score in top_results:
        results.append({
            "filename": document_store["filenames"][idx],
            "score": round(score, 4),
            "preview": document_store["texts"][idx][:300] + "..."
        })

    return results