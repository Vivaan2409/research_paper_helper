"""File handler service - extracts text from PDF, DOCX, and images."""

import os
import tempfile
from typing import Tuple

from config import settings


def ensure_upload_dir():
    """Ensure the upload directory exists."""
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from a PDF file using PyMuPDF."""
    import fitz  # PyMuPDF
    text_parts = []
    doc = fitz.open(file_path)
    for page in doc:
        text_parts.append(page.get_text())
    doc.close()
    return "\n".join(text_parts)


def extract_text_from_docx(file_path: str) -> str:
    """Extract text from a DOCX file."""
    from docx import Document
    doc = Document(file_path)
    text_parts = []
    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            text_parts.append(paragraph.text)
    return "\n".join(text_parts)


def extract_text_from_pptx(file_path: str) -> str:
    """Extract text from a PPTX file."""
    from pptx import Presentation
    prs = Presentation(file_path)
    text_parts = []
    for i, slide in enumerate(prs.slides):
        text_parts.append(f"--- Slide {i+1} ---")
        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                text_parts.append(shape.text.strip())
    return "\n".join(text_parts)


def extract_text_from_image(file_path: str) -> str:
    """Extract text from an image using Tesseract OCR."""
    try:
        import pytesseract
        from PIL import Image
        image = Image.open(file_path)
        text = pytesseract.image_to_string(image)
        return text.strip()
    except Exception as e:
        return f"OCR extraction failed: {str(e)}"


def detect_file_type(filename: str) -> str:
    """Detect the file type from the filename extension."""
    ext = os.path.splitext(filename)[1].lower()
    type_map = {
        ".pdf": "pdf",
        ".docx": "docx",
        ".doc": "docx",
        ".pptx": "pptx",
        ".ppt": "pptx",
        ".txt": "text",
        ".png": "image",
        ".jpg": "image",
        ".jpeg": "image",
        ".gif": "image",
        ".bmp": "image",
        ".tiff": "image",
    }
    return type_map.get(ext, "unknown")


async def process_uploaded_file(file_content: bytes, filename: str) -> Tuple[str, str]:
    """
    Process an uploaded file and extract its text content.
    
    Args:
        file_content: Raw file bytes
        filename: Original filename
    
    Returns:
        Tuple of (extracted_text, file_type)
    """
    ensure_upload_dir()
    file_type = detect_file_type(filename)
    
    # Save file temporarily
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    with open(file_path, "wb") as f:
        f.write(file_content)

    # Extract text based on file type
    try:
        if file_type == "pdf":
            text = extract_text_from_pdf(file_path)
        elif file_type == "docx":
            text = extract_text_from_docx(file_path)
        elif file_type == "pptx":
            text = extract_text_from_pptx(file_path)
        elif file_type == "image":
            text = extract_text_from_image(file_path)
        elif file_type == "text":
            text = file_content.decode("utf-8", errors="replace")
        else:
            text = f"Unsupported file type: {file_type}"
    except Exception as e:
        text = f"Error extracting text: {str(e)}"

    return text, file_type
