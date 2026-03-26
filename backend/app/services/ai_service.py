import json
import hashlib
from typing import Optional
from openai import OpenAI
from app.config import get_settings
from app.models import (
    ResumeInfo, BasicInfo, JobIntent, BackgroundInfo, SkillsInfo,
    EducationItem, WorkExperienceItem, InternshipItem, ProjectItem,
    MatchResult
)


class AIService:
    def __init__(self):
        settings = get_settings()
        self.client = OpenAI(
            api_key=settings.ai_api_key,
            base_url=settings.ai_base_url
        )
        self.model = settings.ai_model

    def _normalize_project(self, item: dict) -> dict:
        if 'tech_stack' in item and isinstance(item['tech_stack'], list):
            item['tech_stack'] = ', '.join(item['tech_stack'])
        return item

    def extract_resume_info(self, text: str) -> ResumeInfo:
        prompt = f"""请从以下简历文本中全面提取关键信息，以JSON格式返回。

简历文本：
{text}

请提取以下所有可用信息（如果找不到对应信息，该字段返回null或空列表）：

1. 基本信息(basic_info)：
   - name: 姓名
   - phone: 电话
   - email: 邮箱
   - address: 地址
   - gender: 性别
   - age: 年龄或出生年月

2. 求职意向(job_intent)：
   - position: 求职意向/期望职位
   - expected_salary: 期望薪资
   - expected_city: 期望城市
   - availability: 到岗时间

3. 背景信息(background)：
   - work_years: 工作年限
   - education_list: 教育经历列表，每项包含 school(学校)、major(专业)、degree(学历)、time(时间)、gpa(成绩)
   - work_experience: 工作经历列表，每项包含 company(公司)、position(职位)、time(时间)、description(描述)
   - internships: 实习经历列表，每项包含 company(公司)、position(职位)、time(时间)、description(描述)
   - projects: 项目经历列表，每项包含 name(项目名)、role(角色)、time(时间)、description(描述)、tech_stack(技术栈，用字符串表示，如"Java, Spring, MySQL")

4. 技能信息(skills)：
   - programming_languages: 编程语言列表
   - frameworks: 框架/库列表
   - databases: 数据库列表
   - tools: 开发工具列表

5. 其他信息：
   - honors: 荣誉奖项列表
   - certificates: 证书列表
   - self_evaluation: 自我评价

返回格式示例：
{{
    "basic_info": {{
        "name": "张三",
        "phone": "13800138000",
        "email": "zhangsan@example.com",
        "address": "北京市",
        "gender": "男",
        "age": "25岁"
    }},
    "job_intent": {{
        "position": "Python开发工程师",
        "expected_salary": "20k-30k",
        "expected_city": "北京",
        "availability": "随时到岗"
    }},
    "background": {{
        "work_years": "3年",
        "education_list": [
            {{"school": "北京大学", "major": "计算机科学", "degree": "本科", "time": "2016-2020", "gpa": "3.8"}}
        ],
        "work_experience": [
            {{"company": "阿里巴巴", "position": "后端开发", "time": "2020-2023", "description": "负责..."}}
        ],
        "internships": [
            {{"company": "字节跳动", "position": "开发实习生", "time": "2019.06-2019.09", "description": "参与..."}}
        ],
        "projects": [
            {{"name": "电商平台", "role": "后端负责人", "time": "2021-2022", "description": "设计并实现...", "tech_stack": "Python, Django, MySQL"}}
        ]
    }},
    "skills": {{
        "programming_languages": ["Python", "Java", "Go"],
        "frameworks": ["Django", "FastAPI", "Spring Boot"],
        "databases": ["MySQL", "PostgreSQL", "Redis"],
        "tools": ["Git", "Docker", "Linux"]
    }},
    "honors": ["国家奖学金", "优秀毕业生"],
    "certificates": ["软件设计师", "AWS认证"],
    "self_evaluation": "3年后端开发经验，熟悉分布式系统设计..."
}}

只返回JSON，不要有其他内容。"""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "你是一个专业的简历分析助手，擅长从简历中全面提取结构化信息。请仔细阅读简历，提取所有可用的信息。tech_stack字段必须是字符串格式。"},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1
            )
            
            content = response.choices[0].message.content
            content = content.strip()
            if content.startswith("```json"):
                content = content[7:]
            if content.startswith("```"):
                content = content[3:]
            if content.endswith("```"):
                content = content[:-3]
            content = content.strip()
            
            data = json.loads(content)
            
            basic_info = BasicInfo(**data.get('basic_info', {}))
            job_intent = JobIntent(**data.get('job_intent', {}))
            
            background_data = data.get('background', {})
            education_list = [EducationItem(**item) for item in background_data.get('education_list', [])]
            work_experience = [WorkExperienceItem(**item) for item in background_data.get('work_experience', [])]
            internships = [InternshipItem(**item) for item in background_data.get('internships', [])]
            projects = [ProjectItem(**self._normalize_project(item)) for item in background_data.get('projects', [])]
            
            background = BackgroundInfo(
                work_years=background_data.get('work_years'),
                education_list=education_list,
                work_experience=work_experience,
                internships=internships,
                projects=projects
            )
            
            skills_data = data.get('skills', {})
            skills = SkillsInfo(
                programming_languages=skills_data.get('programming_languages', []),
                frameworks=skills_data.get('frameworks', []),
                databases=skills_data.get('databases', []),
                tools=skills_data.get('tools', [])
            )
            
            return ResumeInfo(
                basic_info=basic_info,
                job_intent=job_intent,
                background=background,
                skills=skills,
                honors=data.get('honors', []),
                certificates=data.get('certificates', []),
                self_evaluation=data.get('self_evaluation'),
                raw_text=text[:1000]
            )
        except Exception as e:
            print(f"AI提取信息失败: {e}")
            import traceback
            traceback.print_exc()
            return ResumeInfo(raw_text=text[:1000])

    def analyze_job_match(
        self, 
        resume_info: ResumeInfo, 
        job_description: str
    ) -> MatchResult:
        skills_summary = []
        if resume_info.skills.programming_languages:
            skills_summary.append(f"编程语言: {', '.join(resume_info.skills.programming_languages)}")
        if resume_info.skills.frameworks:
            skills_summary.append(f"框架: {', '.join(resume_info.skills.frameworks)}")
        if resume_info.skills.databases:
            skills_summary.append(f"数据库: {', '.join(resume_info.skills.databases)}")
        if resume_info.skills.tools:
            skills_summary.append(f"工具: {', '.join(resume_info.skills.tools)}")

        education_summary = []
        for edu in resume_info.background.education_list:
            edu_str = f"{edu.school or ''} {edu.major or ''} {edu.degree or ''}".strip()
            if edu_str:
                education_summary.append(edu_str)

        work_summary = []
        for work in resume_info.background.work_experience:
            work_str = f"{work.company or ''} {work.position or ''} ({work.time or ''})".strip()
            if work_str:
                work_summary.append(work_str)

        internship_summary = []
        for intern in resume_info.background.internships:
            intern_str = f"{intern.company or ''} {intern.position or ''} ({intern.time or ''})".strip()
            if intern_str:
                internship_summary.append(intern_str)

        project_summary = []
        for proj in resume_info.background.projects:
            proj_str = f"{proj.name or ''} ({proj.tech_stack or ''})".strip()
            if proj_str:
                project_summary.append(proj_str)

        resume_summary = f"""
【基本信息】
姓名：{resume_info.basic_info.name or '未知'}
性别：{resume_info.basic_info.gender or '未知'}
年龄：{resume_info.basic_info.age or '未知'}

【求职意向】
职位：{resume_info.job_intent.position or '未知'}
期望薪资：{resume_info.job_intent.expected_salary or '未知'}
期望城市：{resume_info.job_intent.expected_city or '未知'}

【工作年限】{resume_info.background.work_years or '未知'}

【教育背景】
{chr(10).join(education_summary) if education_summary else '未提供'}

【工作经历】
{chr(10).join(work_summary) if work_summary else '无'}

【实习经历】
{chr(10).join(internship_summary) if internship_summary else '无'}

【项目经历】
{chr(10).join(project_summary) if project_summary else '无'}

【专业技能】
{chr(10).join(skills_summary) if skills_summary else '未提供'}

【荣誉奖项】
{', '.join(resume_info.honors) if resume_info.honors else '无'}

【证书】
{', '.join(resume_info.certificates) if resume_info.certificates else '无'}

【自我评价】
{resume_info.self_evaluation or '未提供'}
"""

        prompt = f"""请深入分析以下简历与岗位需求的匹配度。

简历摘要：
{resume_summary}

岗位需求：
{job_description}

请返回以下JSON格式的分析结果：
{{
    "overall_score": 85,
    "skill_match_rate": 80.0,
    "experience_relevance": 90.0,
    "education_match": true,
    "matched_skills": ["Python", "FastAPI", "MySQL"],
    "missing_skills": ["Docker", "Kubernetes"],
    "suggestions": ["建议加强容器化技术学习", "可以补充微服务架构经验"],
    "strengths": ["3年相关工作经验", "技术栈匹配度高", "有大型项目经验"],
    "weaknesses": ["缺少容器化部署经验", "未提及团队管理经验"]
}}

分析要点：
1. overall_score: 综合评分(0-100)，考虑技能、经验、学历等多维度
2. skill_match_rate: 技能匹配率(0-100)，基于岗位要求的技能与候选人技能对比
3. experience_relevance: 经验相关性(0-100)，工作/实习/项目经历与岗位的匹配程度
4. education_match: 学历是否符合岗位要求
5. matched_skills: 候选人具备且岗位需要的技能
6. missing_skills: 岗位需要但候选人缺少的技能
7. suggestions: 针对性的改进建议
8. strengths: 候选人的优势（至少2-3条）
9. weaknesses: 候选人的不足或待提升方面（至少1-2条）

只返回JSON，不要有其他内容。"""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "你是一个专业的HR助手，擅长深入分析简历与岗位的匹配度，给出客观、详细的评估。"},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            content = content.strip()
            if content.startswith("```json"):
                content = content[7:]
            if content.startswith("```"):
                content = content[3:]
            if content.endswith("```"):
                content = content[:-3]
            content = content.strip()
            
            data = json.loads(content)
            return MatchResult(**data)
        except Exception as e:
            print(f"AI匹配分析失败: {e}")
            return MatchResult(
                overall_score=50.0,
                skill_match_rate=50.0,
                experience_relevance=50.0,
                education_match=True,
                matched_skills=[],
                missing_skills=[],
                suggestions=["AI分析暂时不可用，请稍后重试"],
                strengths=[],
                weaknesses=[]
            )

    @staticmethod
    def generate_resume_id(text: str) -> str:
        return hashlib.md5(text.encode()).hexdigest()[:16]


ai_service = AIService()
