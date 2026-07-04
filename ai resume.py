"""
In production you would integrate a PDF parser (pdfminer, PyMuPDF)
and an LLM API. Here we implement a deterministic keyword-extraction
approach that works without external dependencies.
"""
from __future__ import annotations
import re
from pathlib import Path
from typing import Optional


# Common skills taxonomy for keyword extraction
_TECH_SKILLS = {
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust",
    "react", "vue", "angular", "nextjs", "fastapi", "django", "flask", "spring",
    "sql", "postgresql", "mysql", "sqlite", "mongodb", "redis", "elasticsearch",
    "docker", "kubernetes", "aws", "gcp", "azure", "terraform", "ci/cd",
    "machine learning", "deep learning", "nlp", "tensorflow", "pytorch",
    "git", "linux", "rest", "graphql", "grpc", "microservices",
}


def extract_text_from_file(filepath: str) -> str:
    """
    Attempt to read text from an uploaded resume.
    - For .txt files: direct read.
    - For .pdf/.doc/.docx: returns a placeholder in this implementation.
      Replace with pdfminer / python-docx in production.
    """
    path = Path(filepath)
    if not path.exists():
        return ""

    if path.suffix.lower() == ".txt":
        try:
            return path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            return ""

    # PDF/DOCX parsing would go here (e.g. pdfminer.high_level.extract_text)
    return ""


def screen_resume(resume_text: str) -> dict:
    """
    Extract skills and experience indicators from raw resume text.
    Returns a dict with keys: skills, experience_years, highlights.
    """
    if not resume_text:
        return {"skills": [], "experience_years": 0, "highlights": []}

    text_lower = resume_text.lower()

    # ── Extract skills ────────────────────────────────────────────────────────
    found_skills = [skill for skill in _TECH_SKILLS if skill in text_lower]

    # ── Estimate years of experience ──────────────────────────────────────────
    year_patterns = [
        r"(\d+)\+?\s*years?\s*of\s*experience",
        r"experience[:\s]+(\d+)\+?\s*years?",
    ]
    experience_years = 0
    for pattern in year_patterns:
        match = re.search(pattern, text_lower)
        if match:
            experience_years = int(match.group(1))
            break

    # ── Extract highlights (first 3 bullet-like lines) ────────────────────────
    bullets = re.findall(r"[•\-\*]\s*(.+)", resume_text)
    highlights = bullets[:3] if bullets else []

    return {
        "skills": found_skills,
        "experience_years": experience_years,
        "highlights": highlights,
    }

