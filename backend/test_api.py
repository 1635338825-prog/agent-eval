import asyncio
import httpx
import json

async def test_api():
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:8002/api/eval/single",
            json={
                "agent_response": "Python是一种编程语言",
                "eval_types": ["accuracy"]
            },
            timeout=120.0
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), ensure_ascii=False, indent=2)}")

if __name__ == "__main__":
    asyncio.run(test_api())