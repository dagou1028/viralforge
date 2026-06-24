"""
DeepSeek AI Client — OpenAI-compatible API interface.
Provides unified LLM access for script writing, prompt enhancement, and trend analysis.
"""
import json
import httpx
from typing import Optional

import os

DEEPSEEK_BASE = "https://api.deepseek.com/v1"
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "your-api-key-here")
DEEPSEEK_MODEL = "deepseek-chat"

# Timeout for generation (script writing can take a while)
TIMEOUT = httpx.Timeout(60.0, read=90.0)


class AIClient:
    """Unified AI client wrapping DeepSeek API."""

    def __init__(self):
        self.base_url = DEEPSEEK_BASE
        self.api_key = DEEPSEEK_API_KEY
        self.model = DEEPSEEK_MODEL

    async def chat(self, system_prompt: str, user_message: str,
                   temperature: float = 0.8, max_tokens: int = 4096) -> str:
        """
        Send a chat completion request to DeepSeek.
        Returns the assistant's text response.
        """
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
            "top_p": 0.95,
        }

        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers=headers,
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    def chat_sync(self, system_prompt: str, user_message: str,
                  temperature: float = 0.8, max_tokens: int = 4096) -> str:
        """
        Synchronous wrapper for chat(). Use in non-async FastAPI routes.
        """
        import asyncio
        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                # We're in an async context, create a new loop
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor() as executor:
                    future = executor.submit(
                        asyncio.run,
                        self.chat(system_prompt, user_message, temperature, max_tokens)
                    )
                    return future.result(timeout=90)
            else:
                return loop.run_until_complete(
                    self.chat(system_prompt, user_message, temperature, max_tokens)
                )
        except RuntimeError:
            return asyncio.run(
                self.chat(system_prompt, user_message, temperature, max_tokens)
            )

    def chat_sync_json(self, system_prompt: str, user_message: str,
                       temperature: float = 0.7, max_tokens: int = 4096) -> dict:
        """
        Chat and parse response as JSON. Falls back gracefully on parse errors.
        """
        raw = self.chat_sync(system_prompt, user_message, temperature, max_tokens)
        # Try to extract JSON from response (may have markdown code blocks)
        try:
            # Try direct parse first
            return json.loads(raw)
        except json.JSONDecodeError:
            pass

        # Try extracting from ```json ... ``` block
        import re
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)```', raw)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass

        # Return raw text as fallback
        return {"raw_response": raw, "parse_error": True}


# Singleton
ai_client = AIClient()
