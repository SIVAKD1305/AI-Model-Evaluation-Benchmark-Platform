from abc import ABC, abstractmethod

class BaseLLM(ABC):
    """
    Abstract base class for all AI Model integrations.
    """
    
    @abstractmethod
    def __init__(self, model_name: str, api_key: str):
        self.model_name = model_name
        self.api_key = api_key

    @abstractmethod
    async def generate_response(self, prompt: str) -> str:
        """
        Takes a prompt string and returns the generated text response.
        Should handle exceptions internally or throw standard exceptions.
        """
        pass
