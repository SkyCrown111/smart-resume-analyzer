from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class BasicInfo(BaseModel):
    name: Optional[str] = Field(None, description="姓名")
    phone: Optional[str] = Field(None, description="电话")
    email: Optional[str] = Field(None, description="邮箱")
    address: Optional[str] = Field(None, description="地址")
    gender: Optional[str] = Field(None, description="性别")
    age: Optional[str] = Field(None, description="年龄/出生年月")


class JobIntent(BaseModel):
    position: Optional[str] = Field(None, description="求职意向")
    expected_salary: Optional[str] = Field(None, description="期望薪资")
    expected_city: Optional[str] = Field(None, description="期望城市")
    availability: Optional[str] = Field(None, description="到岗时间")


class EducationItem(BaseModel):
    school: Optional[str] = Field(None, description="学校名称")
    major: Optional[str] = Field(None, description="专业")
    degree: Optional[str] = Field(None, description="学历")
    time: Optional[str] = Field(None, description="时间段")
    gpa: Optional[str] = Field(None, description="GPA/成绩")


class WorkExperienceItem(BaseModel):
    company: Optional[str] = Field(None, description="公司名称")
    position: Optional[str] = Field(None, description="职位")
    time: Optional[str] = Field(None, description="时间段")
    description: Optional[str] = Field(None, description="工作描述")


class InternshipItem(BaseModel):
    company: Optional[str] = Field(None, description="公司名称")
    position: Optional[str] = Field(None, description="职位")
    time: Optional[str] = Field(None, description="时间段")
    description: Optional[str] = Field(None, description="实习描述")


class ProjectItem(BaseModel):
    name: Optional[str] = Field(None, description="项目名称")
    role: Optional[str] = Field(None, description="担任角色")
    time: Optional[str] = Field(None, description="时间段")
    description: Optional[str] = Field(None, description="项目描述")
    tech_stack: Optional[str] = Field(None, description="技术栈")


class BackgroundInfo(BaseModel):
    work_years: Optional[str] = Field(None, description="工作年限")
    education_list: List[EducationItem] = Field(default_factory=list, description="教育经历列表")
    work_experience: List[WorkExperienceItem] = Field(default_factory=list, description="工作经历列表")
    internships: List[InternshipItem] = Field(default_factory=list, description="实习经历列表")
    projects: List[ProjectItem] = Field(default_factory=list, description="项目经历列表")


class SkillsInfo(BaseModel):
    programming_languages: List[str] = Field(default_factory=list, description="编程语言")
    frameworks: List[str] = Field(default_factory=list, description="框架/库")
    databases: List[str] = Field(default_factory=list, description="数据库")
    tools: List[str] = Field(default_factory=list, description="开发工具")
    other_skills: List[str] = Field(default_factory=list, description="其他技能")


class ResumeInfo(BaseModel):
    basic_info: BasicInfo = Field(default_factory=BasicInfo)
    job_intent: JobIntent = Field(default_factory=JobIntent)
    background: BackgroundInfo = Field(default_factory=BackgroundInfo)
    skills: SkillsInfo = Field(default_factory=SkillsInfo)
    honors: List[str] = Field(default_factory=list, description="荣誉奖项")
    certificates: List[str] = Field(default_factory=list, description="证书")
    self_evaluation: Optional[str] = Field(None, description="自我评价")
    raw_text: Optional[str] = Field(None, description="原始文本")


class SkillMatch(BaseModel):
    skill: str = Field(description="技能名称")
    required: bool = Field(description="是否要求")
    matched: bool = Field(description="是否匹配")


class MatchResult(BaseModel):
    overall_score: float = Field(description="总体匹配度评分(0-100)")
    skill_match_rate: float = Field(description="技能匹配率")
    experience_relevance: float = Field(description="工作经验相关性")
    education_match: bool = Field(description="学历是否匹配")
    matched_skills: List[str] = Field(default_factory=list, description="匹配的技能")
    missing_skills: List[str] = Field(default_factory=list, description="缺失的技能")
    suggestions: List[str] = Field(default_factory=list, description="改进建议")
    strengths: List[str] = Field(default_factory=list, description="候选人优势")
    weaknesses: List[str] = Field(default_factory=list, description="待提升方面")


class ResumeUploadResponse(BaseModel):
    resume_id: str = Field(description="简历唯一标识")
    message: str = Field(description="处理消息")
    parsed: bool = Field(description="是否解析成功")


class ResumeAnalysisResponse(BaseModel):
    resume_id: str = Field(description="简历唯一标识")
    resume_info: ResumeInfo = Field(description="简历关键信息")
    match_result: Optional[MatchResult] = Field(None, description="匹配结果")
    cached: bool = Field(default=False, description="是否来自缓存")
    analyzed_at: datetime = Field(default_factory=datetime.now, description="分析时间")


class JobRequirement(BaseModel):
    description: str = Field(description="岗位需求描述")


class HealthResponse(BaseModel):
    status: str = Field(description="服务状态")
    version: str = Field(description="版本号")
