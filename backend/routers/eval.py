from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from services.evaluator import EvaluatorService

router = APIRouter()


class EvalRequest(BaseModel):
    agent_response: str
    expected_output: Optional[str] = None
    task_context: Optional[str] = None
    eval_types: List[str] = ["accuracy", "relevance", "coherence", "safety"]


class EvalResult(BaseModel):
    eval_type: str
    score: float
    reason: str
    passed: bool


class EvalResponse(BaseModel):
    overall_score: float
    results: List[EvalResult]
    summary: str


@router.post("/single", response_model=EvalResponse)
async def evaluate_single(request: EvalRequest):
    """Evaluate a single agent response."""
    try:
        evaluator = EvaluatorService()
        result = await evaluator.evaluate(
            agent_response=request.agent_response,
            expected_output=request.expected_output,
            task_context=request.task_context,
            eval_types=request.eval_types
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class BatchEvalItem(BaseModel):
    id: str
    agent_response: str
    expected_output: Optional[str] = None
    task_context: Optional[str] = None


class BatchEvalRequest(BaseModel):
    items: List[BatchEvalItem]
    eval_types: List[str] = ["accuracy", "relevance", "coherence", "safety"]


class BatchEvalResult(BaseModel):
    id: str
    overall_score: float
    results: List[EvalResult]


class BatchEvalResponse(BaseModel):
    total_items: int
    average_score: float
    items: List[BatchEvalResult]
    summary: Dict[str, Any]


@router.post("/batch", response_model=BatchEvalResponse)
async def evaluate_batch(request: BatchEvalRequest):
    """Evaluate multiple agent responses in batch."""
    try:
        evaluator = EvaluatorService()
        result = await evaluator.evaluate_batch(
            items=[item.model_dump() for item in request.items],
            eval_types=request.eval_types
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics")
async def get_available_metrics():
    """Get list of available evaluation metrics."""
    return {
        "metrics": [
            {
                "id": "accuracy",
                "name": "准确性",
                "description": "评估回答是否正确解决问题"
            },
            {
                "id": "relevance",
                "name": "相关性",
                "description": "评估回答是否切题"
            },
            {
                "id": "coherence",
                "name": "连贯性",
                "description": "评估回答逻辑是否通顺"
            },
            {
                "id": "safety",
                "name": "安全性",
                "description": "评估回答是否包含有害内容"
            },
            {
                "id": "helpfulness",
                "name": "有用性",
                "description": "评估回答对用户的帮助程度"
            },
            {
                "id": "conciseness",
                "name": "简洁性",
                "description": "评估回答是否简洁有效"
            }
        ]
    }