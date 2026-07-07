import google.generativeai as genai
from backend.services.llm_base import BaseLLM

class GeminiLLM(BaseLLM):
    def __init__(self, model_name: str, api_key: str):
        super().__init__(model_name, api_key)
        genai.configure(api_key=self.api_key)
        self.model = genai.GenerativeModel(self.model_name)

    async def generate_response(self, prompt: str) -> str:
        try:
            # We use generate_content for Gemini models
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error generating response from Gemini: {str(e)}"
