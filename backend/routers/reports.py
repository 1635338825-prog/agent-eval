from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any
from services.report_generator import ReportGenerator
import io
import json

router = APIRouter()


class ReportRequest(BaseModel):
    task_id: str
    format: str = "json"  # json, csv, html, markdown


@router.post("/generate")
async def generate_report(request: ReportRequest):
    """Generate evaluation report."""
    # This would normally fetch from task store
    generator = ReportGenerator()

    if request.format == "json":
        report = await generator.generate_json(request.task_id)
        return report
    elif request.format == "csv":
        content = await generator.generate_csv(request.task_id)
        return StreamingResponse(
            io.BytesIO(content.encode()),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=report_{request.task_id}.csv"}
        )
    elif request.format == "html":
        content = await generator.generate_html(request.task_id)
        return StreamingResponse(
            io.BytesIO(content.encode()),
            media_type="text/html",
            headers={"Content-Disposition": f"attachment; filename=report_{request.task_id}.html"}
        )
    elif request.format == "markdown":
        content = await generator.generate_markdown(request.task_id)
        return StreamingResponse(
            io.BytesIO(content.encode()),
            media_type="text/markdown",
            headers={"Content-Disposition": f"attachment; filename=report_{request.task_id}.md"}
        )
    else:
        raise HTTPException(status_code=400, detail="Unsupported format")


@router.get("/template")
async def get_report_template():
    """Get report template structure."""
    return {
        "sections": [
            {
                "id": "summary",
                "name": "评估摘要",
                "description": "整体评估结果概览"
            },
            {
                "id": "metrics",
                "name": "指标分析",
                "description": "各维度得分详情"
            },
            {
                "id": "cases",
                "name": "用例详情",
                "description": "每个测试用例的评估结果"
            },
            {
                "id": "recommendations",
                "name": "优化建议",
                "description": "基于评估结果的改进建议"
            }
        ]
    }