import asyncio
import sys
sys.path.insert(0, '.')
from services.evaluator import EvaluatorService

async def test():
    evaluator = EvaluatorService()
    print(f"API Key: {evaluator.api_key[:20]}...")
    print(f"API URL: {evaluator.api_url}")
    print(f"Model: {evaluator.model}")

    result = await evaluator.evaluate(
        agent_response="Python是一种编程语言",
        eval_types=["accuracy"]
    )
    print(f"Result: {result}")

if __name__ == "__main__":
    asyncio.run(test())