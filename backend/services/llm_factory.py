from backend.services.llm_base import BaseLLM
from backend.services.llm_gemini import GeminiLLM
from backend.services.llm_groq import GroqLLM
from backend.services.llm_huggingface import HuggingFaceLLM
import os

def get_llm(provider: str, model_name: str, api_key_env_var: str) -> BaseLLM:
    """
    Factory function to get the appropriate LLM instance based on the provider.
    """
    # First try to get from environment variable
    api_key = os.getenv(api_key_env_var)
    
    # If not found, assume the user pasted the raw token directly into the field
    if not api_key:
        api_key = api_key_env_var
        
    if not api_key:
        raise ValueError("API Key is missing.")

    provider_lower = provider.lower()
    
    if provider_lower == "gemini":
        return GeminiLLM(model_name=model_name, api_key=api_key)
    elif provider_lower == "groq":
        return GroqLLM(model_name=model_name, api_key=api_key)
    elif provider_lower == "huggingface" or provider_lower == "hugging face":
        return HuggingFaceLLM(model_name=model_name, api_key=api_key)
    elif provider_lower == "anthropic":
        # The user accidentally chose Anthropic for a huggingface model previously
        # If the key looks like a huggingface key, use huggingface.
        if api_key.startswith("hf_"):
            return HuggingFaceLLM(model_name=model_name, api_key=api_key)
        else:
            raise ValueError("Anthropic provider is not fully implemented yet.")
    else:
        raise ValueError(f"Unsupported provider: {provider}")
