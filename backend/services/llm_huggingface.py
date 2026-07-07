import asyncio
from huggingface_hub import AsyncInferenceClient
from backend.services.llm_base import BaseLLM

class HuggingFaceLLM(BaseLLM):
    def __init__(self, model_name: str, api_key: str):
        super().__init__(model_name, api_key)
        self.client = AsyncInferenceClient(token=api_key)

    async def generate_response(self, prompt: str) -> str:
        try:
            # We use text_generation for general QA and summarization tasks.
            response = await self.client.text_generation(
                prompt,
                model=self.model_name,
                max_new_tokens=500,
                temperature=0.1
            )
            return response.strip()
        except Exception as e:
            raise Exception(f"Hugging Face API Error: {str(e)}")
