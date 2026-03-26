export interface BasicInfo {
  name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  gender: string | null;
  age: string | null;
}

export interface JobIntent {
  position: string | null;
  expected_salary: string | null;
  expected_city: string | null;
  availability: string | null;
}

export interface EducationItem {
  school: string | null;
  major: string | null;
  degree: string | null;
  time: string | null;
  gpa: string | null;
}

export interface WorkExperienceItem {
  company: string | null;
  position: string | null;
  time: string | null;
  description: string | null;
}

export interface InternshipItem {
  company: string | null;
  position: string | null;
  time: string | null;
  description: string | null;
}

export interface ProjectItem {
  name: string | null;
  role: string | null;
  time: string | null;
  description: string | null;
  tech_stack: string | null;
}

export interface BackgroundInfo {
  work_years: string | null;
  education_list: EducationItem[];
  work_experience: WorkExperienceItem[];
  internships: InternshipItem[];
  projects: ProjectItem[];
}

export interface SkillsInfo {
  programming_languages: string[];
  frameworks: string[];
  databases: string[];
  tools: string[];
}

export interface ResumeInfo {
  basic_info: BasicInfo;
  job_intent: JobIntent;
  background: BackgroundInfo;
  skills: SkillsInfo;
  honors: string[];
  certificates: string[];
  self_evaluation: string | null;
  raw_text: string | null;
}

export interface MatchResult {
  overall_score: number;
  skill_match_rate: number;
  experience_relevance: number;
  education_match: boolean;
  matched_skills: string[];
  missing_skills: string[];
  suggestions: string[];
  strengths: string[];
  weaknesses: string[];
}

export interface ResumeUploadResponse {
  resume_id: string;
  message: string;
  parsed: boolean;
}

export interface ResumeAnalysisResponse {
  resume_id: string;
  resume_info: ResumeInfo;
  match_result: MatchResult | null;
  cached: boolean;
  analyzed_at: string;
}
