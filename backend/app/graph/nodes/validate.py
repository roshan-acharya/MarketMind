"""
Per-node validation helpers for LLM output parsing.

Each node's LLM output is parsed and validated against a known schema.
If validation fails, the LLM is called once more with the error appended.
If it fails again, a safe default is returned.
"""

import logging

from llm import run_llm

logger = logging.getLogger(__name__)

MAX_RETRIES = 1


def validate_llm_output(
    prompt: str,
    parser_fn,
    validator_fn,
    default,
) -> dict:
    for attempt in range(MAX_RETRIES + 1):
        raw = run_llm(prompt)
        try:
            parsed = parser_fn(raw)
        except Exception as exc:
            logger.warning("Parse attempt %d failed: %s", attempt + 1, exc)
            if attempt < MAX_RETRIES:
                prompt += (
                    f"\n\nPrevious attempt failed to parse: {exc}"
                    "\nPlease return ONLY valid JSON matching the requested schema."
                )
            continue
        try:
            validator_fn(parsed)
            return parsed
        except Exception as exc:
            logger.warning("Validation attempt %d failed: %s", attempt + 1, exc)
            if attempt < MAX_RETRIES:
                prompt += (
                    f"\n\nPrevious attempt failed validation: {exc}"
                    "\nPlease return ONLY valid JSON matching the requested schema."
                )
            continue
    logger.warning("All retries exhausted — returning safe default")
    return default
