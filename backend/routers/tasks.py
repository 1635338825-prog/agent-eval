from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from services.task_runner import TaskRunnerService
import asyncio

router = APIRouter()


class TaskConfig(BaseModel):
    name: str
    description: Optional[str] = None
    agent_endpoint: str  # Agent API endpoint
    test_cases: List[Dict[str, Any]]
    eval_types: List[str] = ["accuracy", "relevance", "coherence", "safety"]
    max_concurrent: Optional[int] = 5


class TaskStatus(BaseModel):
    task_id: str
    name: str
    status: str  # pending, running, completed, failed
    progress: float
    total_cases: int
    completed_cases: int
    created_at: str
    updated_at: str


# In-memory task storage (use Redis in production)
tasks_store: Dict[str, Any] = {}


@router.post("/create", response_model=TaskStatus)
async def create_task(config: TaskConfig):
    """Create a new evaluation task."""
    import uuid
    from datetime import datetime

    task_id = str(uuid.uuid4())[:8]
    task = {
        "task_id": task_id,
        "name": config.name,
        "description": config.description,
        "status": "pending",
        "progress": 0.0,
        "total_cases": len(config.test_cases),
        "completed_cases": 0,
        "config": config.model_dump(),
        "results": [],
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat()
    }
    tasks_store[task_id] = task

    return TaskStatus(**task)


@router.post("/{task_id}/start")
async def start_task(task_id: str):
    """Start running an evaluation task."""
    if task_id not in tasks_store:
        raise HTTPException(status_code=404, detail="Task not found")

    task = tasks_store[task_id]
    if task["status"] != "pending":
        raise HTTPException(status_code=400, detail="Task already started or completed")

    # Start task in background
    task["status"] = "running"
    tasks_store[task_id] = task

    # Run evaluation in background
    asyncio.create_task(run_task(task_id))

    return {"message": "Task started", "task_id": task_id}


async def run_task(task_id: str):
    """Execute the evaluation task."""
    from services.task_runner import TaskRunnerService
    from datetime import datetime

    task = tasks_store[task_id]
    runner = TaskRunnerService()

    try:
        results = await runner.run(
            agent_endpoint=task["config"]["agent_endpoint"],
            test_cases=task["config"]["test_cases"],
            eval_types=task["config"]["eval_types"],
            max_concurrent=task["config"].get("max_concurrent", 5),
            on_progress=lambda p: update_progress(task_id, p)
        )

        task["results"] = results
        task["status"] = "completed"
        task["progress"] = 1.0
    except Exception as e:
        task["status"] = "failed"
        task["error"] = str(e)

    task["updated_at"] = datetime.now().isoformat()
    tasks_store[task_id] = task


def update_progress(task_id: str, progress: dict):
    """Update task progress."""
    if task_id in tasks_store:
        task = tasks_store[task_id]
        task["completed_cases"] = progress.get("completed", 0)
        task["progress"] = progress.get("completed", 0) / task["total_cases"]
        tasks_store[task_id] = task


@router.get("/{task_id}", response_model=TaskStatus)
async def get_task(task_id: str):
    """Get task status."""
    if task_id not in tasks_store:
        raise HTTPException(status_code=404, detail="Task not found")

    task = tasks_store[task_id]
    return TaskStatus(
        task_id=task["task_id"],
        name=task["name"],
        status=task["status"],
        progress=task["progress"],
        total_cases=task["total_cases"],
        completed_cases=task["completed_cases"],
        created_at=task["created_at"],
        updated_at=task["updated_at"]
    )


@router.get("/{task_id}/results")
async def get_task_results(task_id: str):
    """Get task evaluation results."""
    if task_id not in tasks_store:
        raise HTTPException(status_code=404, detail="Task not found")

    task = tasks_store[task_id]
    return {
        "task_id": task_id,
        "status": task["status"],
        "results": task.get("results", [])
    }


@router.get("/", response_model=List[TaskStatus])
async def list_tasks():
    """List all tasks."""
    return [
        TaskStatus(
            task_id=t["task_id"],
            name=t["name"],
            status=t["status"],
            progress=t["progress"],
            total_cases=t["total_cases"],
            completed_cases=t["completed_cases"],
            created_at=t["created_at"],
            updated_at=t["updated_at"]
        )
        for t in tasks_store.values()
    ]


@router.delete("/{task_id}")
async def delete_task(task_id: str):
    """Delete a task."""
    if task_id not in tasks_store:
        raise HTTPException(status_code=404, detail="Task not found")

    del tasks_store[task_id]
    return {"message": "Task deleted"}