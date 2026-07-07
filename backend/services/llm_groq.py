from groq import AsyncGroq
from backend.services.llm_base import BaseLLM

class GroqLLM(BaseLLM):
    def __init__(self, model_name: str, api_key: str):
        super().__init__(model_name, api_key)
        self.client = AsyncGroq(api_key=self.api_key)

    async def generate_response(self, prompt: str) -> str:
        try:
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                model=self.model_name,
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            return f"Error generating response from Groq: {str(e)}"
