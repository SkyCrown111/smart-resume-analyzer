import hashlib
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime

from app.models import (
    ResumeUploadResponse,
    ResumeAnalysisResponse,
    JobRequirement,
    HealthResponse,
    ResumeInfo
)
from app.services.pdf_parser import parse_pdf
from app.services.ai_service import ai_service
from app.services.cache_service import cache_service

app = FastAPI(
    title="智能简历分析系统",
    description="基于AI的简历解析、关键信息提取和岗位匹配评分系统",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

resume_store = {}


@app.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(status="healthy", version="1.0.0")


@app.post("/api/resume/upload", response_model=ResumeUploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="只支持PDF格式的简历文件")
    
    try:
        content = await file.read()
        parsed = parse_pdf(content)
        raw_text = parsed['raw_text']
        
        if not raw_text.strip():
            raise HTTPException(status_code=400, detail="无法从PDF中提取文本内容")
        
        resume_id = ai_service.generate_resume_id(raw_text)
        
        cache_service.cache_raw_text(resume_id, raw_text)
        resume_store[resume_id] = raw_text
        
        return ResumeUploadResponse(
            resume_id=resume_id,
            message="简历上传并解析成功",
            parsed=True
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"处理简历时发生错误: {str(e)}")


@app.get("/api/resume/{resume_id}/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(resume_id: str):
    cached_info = cache_service.get_resume_info(resume_id)
    
    if cached_info:
        return ResumeAnalysisResponse(
            resume_id=resume_id,
            resume_info=cached_info,
            cached=True
        )
    
    raw_text = resume_store.get(resume_id) or cache_service.get_raw_text(resume_id)
    
    if not raw_text:
        raise HTTPException(status_code=404, detail="简历不存在或已过期，请重新上传")
    
    resume_info = ai_service.extract_resume_info(raw_text)
    
    cache_service.cache_resume_info(resume_id, resume_info)
    
    return ResumeAnalysisResponse(
        resume_id=resume_id,
        resume_info=resume_info,
        cached=False
    )


@app.post("/api/resume/{resume_id}/match", response_model=ResumeAnalysisResponse)
async def match_resume(
    resume_id: str, 
    requirement: JobRequirement
):
    resume_info = cache_service.get_resume_info(resume_id)
    
    if not resume_info:
        raw_text = resume_store.get(resume_id) or cache_service.get_raw_text(resume_id)
        if not raw_text:
            raise HTTPException(status_code=404, detail="简历不存在或已过期，请重新上传")
        resume_info = ai_service.extract_resume_info(raw_text)
        cache_service.cache_resume_info(resume_id, resume_info)
    
    job_hash = hashlib.md5(requirement.description.encode()).hexdigest()[:8]
    
    cached_match = cache_service.get_match_result(resume_id, job_hash)
    
    if cached_match:
        return ResumeAnalysisResponse(
            resume_id=resume_id,
            resume_info=resume_info,
            match_result=cached_match,
            cached=True
        )
    
    match_result = ai_service.analyze_job_match(resume_info, requirement.description)
    
    cache_service.cache_match_result(resume_id, job_hash, match_result)
    
    return ResumeAnalysisResponse(
        resume_id=resume_id,
        resume_info=resume_info,
        match_result=match_result,
        cached=False
    )


@app.get("/api/resume/{resume_id}/text")
async def get_resume_text(resume_id: str):
    raw_text = resume_store.get(resume_id) or cache_service.get_raw_text(resume_id)
    
    if not raw_text:
        raise HTTPException(status_code=404, detail="简历不存在或已过期")
    
    return {"resume_id": resume_id, "text": raw_text}
