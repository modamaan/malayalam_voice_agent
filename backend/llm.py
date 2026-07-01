"""
llm.py — OpenAI GPT reply generation with Malayalam system prompt.
Set OPENAI_API_KEY in your environment or a .env file before running.
"""

import os
from dotenv import load_dotenv
from openai import OpenAI
from company_config import SYSTEM_PROMPT

load_dotenv()
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))


def get_reply(user_message: str, history: list[dict] | None = None) -> str:
    """
    Send the user's message (any language) to GPT and get a Malayalam reply.

    Args:
        user_message: The customer's question or request.
        history:      Optional list of {role, content} dicts for context.

    Returns:
        The agent's Malayalam reply string.
    """
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Include last 3 exchanges for context (cap to avoid token bloat)
    if history:
        messages.extend(history[-6:])

    messages.append({"role": "user", "content": user_message})

    response = client.chat.completions.create(
        model="gpt-4o-mini",   # fast + cheap; swap to gpt-4o for higher quality
        messages=messages,
        max_tokens=250,
        temperature=0.7,
    )

    return response.choices[0].message.content.strip()
