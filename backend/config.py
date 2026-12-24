import os
from dotenv import load_dotenv

load_dotenv()

# The embedding model we'll load from HuggingFace
# This downloads ~90MB the first time, then caches locally
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# How many results to return per search
TOP_K = 5

# Where documents are stored
DOCUMENTS_PATH = "../data/documents"