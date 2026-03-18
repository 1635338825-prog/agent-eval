import asyncio
import httpx
from typing import List, Dict, Any, Callable, Optional
from .evaluator import EvaluatorService


class TaskRunnerService:
    """Service for running evaluation tasks."""

    def __init__(self):
        self.evaluator = EvaluatorService()

    async def call_agent(
        self,
        endpoint: str,
        input_data: Dict[str, Any]
    ) -> str:
        """Call the agent API endpoint."""
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                endpoint,
                json=input_data
            )
            response.raise_for_status()
            result = response.json()

            # Extract agent response - adjust based on your agent's API format
            if isinstance(result, dict):
                return result.get("response") or result.get("output") or result.get("message") or str(result)
            return str(result)

    async def run_single_case(
        self,
        agent_endpoint: str,
        test_case: Dict[str, Any],
        eval_types: List[str]
    ) -> Dict[str, Any]:
        """Run a single test case."""
        try:
            # Call agent
            agent_response = await self.call_agent(
                endpoint=agent_endpoint,
                input_data=test_case.get("input", {})
            )

            # Evaluate response
            eval_result = await self.evaluator.evaluate(
                agent_response=agent_response,
                expected_output=test_case.get("expected_output"),
                task_context=test_case.get("context"),
                eval_types=eval_types
            )

            return {
                "case_id": test_case.get("id", "unknown"),
                "input": test_case.get("input"),
                "agent_response": agent_response,
                "expected_output": test_case.get("expected_output"),
                "evaluation": eval_result,
                "status": "success"
            }
        except Exception as e:
            return {
                "case_id": test_case.get("id", "unknown"),
                "input": test_case.get("input"),
                "error": str(e),
                "status": "failed"
            }

    async def run(
        self,
        agent_endpoint: str,
        test_cases: List[Dict[str, Any]],
        eval_types: List[str],
        max_concurrent: int = 5,
        on_progress: Optional[Callable] = None
    ) -> List[Dict[str, Any]]:
        """Run all test cases with concurrency control."""
        semaphore = asyncio.Semaphore(max_concurrent)
        results = []
        completed = 0

        async def run_with_semaphore(test_case):
            nonlocal completed
            async with semaphore:
                result = await self.run_single_case(
                    agent_endpoint=agent_endpoint,
                    test_case=test_case,
                    eval_types=eval_types
                )
                completed += 1
                if on_progress:
                    on_progress({"completed": completed, "total": len(test_cases)})
                return result

        tasks = [run_with_semaphore(tc) for tc in test_cases]
        results = await asyncio.gather(*tasks)

        return list(results)