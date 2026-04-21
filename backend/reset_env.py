"""Reset utility for Researcify AI.
Clears the SQLite database and deletes the ChromaDB vector store.
Use this to start with a fresh environment for demos.
"""

import os
import shutil
import sqlite3
import asyncio
from config import settings

def reset_database():
    print("🧹 Cleaning SQLite Database...")
    db_path = settings.DATABASE_URL.replace("sqlite+aiosqlite:///", "")
    if os.path.exists(db_path):
        os.remove(db_path)
        print(f"✅ Removed {db_path}")
    else:
        print("ℹ️ Database file not found, skipping.")

def reset_uploads():
    print("🧹 Cleaning Uploads...")
    if os.path.exists(settings.UPLOAD_DIR):
        for filename in os.listdir(settings.UPLOAD_DIR):
            file_path = os.path.join(settings.UPLOAD_DIR, filename)
            try:
                if os.path.isfile(file_path) or os.path.islink(file_path):
                    os.unlink(file_path)
                elif os.path.isdir(file_path):
                    shutil.rmtree(file_path)
            except Exception as e:
                print(f'Failed to delete {file_path}. Reason: {e}')
        print(f"✅ Cleared {settings.UPLOAD_DIR}")

def reset_chroma():
    print("🧹 Cleaning ChromaDB...")
    if os.path.exists(settings.CHROMA_PERSIST_DIR):
        shutil.rmtree(settings.CHROMA_PERSIST_DIR)
        print(f"✅ Removed {settings.CHROMA_PERSIST_DIR}")
    else:
        print("ℹ️ ChromaDB directory not found, skipping.")

if __name__ == "__main__":
    print("⚠️  WARNING: This will delete ALL research sessions and documents!")
    confirm = input("Are you sure you want to proceed? (y/N): ")
    
    if confirm.lower() == 'y':
        reset_database()
        reset_uploads()
        reset_chroma()
        print("\n✨ Environment Reset Successfully!")
    else:
        print("\n❌ Reset Cancelled.")
