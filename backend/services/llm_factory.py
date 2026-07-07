from backend.services.llm_base import BaseLLM
from backend.services.llm_gemini import GeminiLLM
from backend.services.llm_groq import GroqLLM
import os

def get_llm(provider: str, model_name: str, api_key_env_var: str) -> BaseLLM:
    """
    Factory function to get the appropriate LLM instance based on the provider.
    """
    api_key = os.getenv(api_key_env_var)
    if not api_key:
        raise ValueError(f"API Key environment variable {api_key_env_var} is not set.")

    if provider.lower() == "gemini":
        return GeminiLLM(model_name=model_name, api_key=api_key)
    elif provider.lower() == "groq":
        return GroqLLM(model_name=model_name, api_key=api_key)
    else:
        raise ValueError(f"Unsupported provider: {provider}")
