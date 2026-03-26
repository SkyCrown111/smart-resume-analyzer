import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle, User, Briefcase, GraduationCap, Code, Award, Star, TrendingUp, AlertTriangle } from 'lucide-react';
import { uploadResume, analyzeResume, matchResume } from './api';
import { ResumeAnalysisResponse } from './types';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [matching, setMatching] = useState(false);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResponse | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
      setAnalysisResult(null);
      setResumeId(null);
    } else {
      setError('请上传PDF格式的文件');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!file) return;
    
    setUploading(true);
    setError(null);
    
    try {
      const result = await uploadResume(file);
      setResumeId(result.resume_id);
    } catch (err: any) {
      setError(err.response?.data?.detail || '上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!resumeId) return;
    
    setAnalyzing(true);
    setError(null);
    
    try {
      const result = await analyzeResume(resumeId);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.response?.data?.detail || '分析失败，请重试');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleMatch = async () => {
    if (!resumeId || !jobDescription.trim()) return;
    
    setMatching(true);
    setError(null);
    
    try {
      const result = await matchResume(resumeId, jobDescription);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.response?.data?.detail || '匹配分析失败，请重试');
    } finally {
      setMatching(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="gradient-bg text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center">智能简历分析系统</h1>
          <p className="text-center mt-2 opacity-90">AI驱动的简历解析、关键信息提取与岗位匹配评分</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl card-shadow p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              上传简历
            </h2>
            
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-purple-500 bg-purple-50' : 'border-gray-300 hover:border-purple-400'}`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              {isDragActive ? (
                <p className="text-purple-600">松开鼠标上传文件...</p>
              ) : (
                <div>
                  <p className="text-gray-600">拖拽PDF文件到此处，或点击选择文件</p>
                  <p className="text-sm text-gray-400 mt-2">仅支持PDF格式</p>
                </div>
              )}
            </div>

            {file && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 text-purple-600 mr-2" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-4">
              <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="flex-1 py-2 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    上传中...
                  </>
                ) : (
                  '上传简历'
                )}
              </button>
              
              <button
                onClick={handleAnalyze}
                disabled={!resumeId || analyzing}
                className="flex-1 py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    分析中...
                  </>
                ) : (
                  '分析简历'
                )}
              </button>
            </div>

            {resumeId && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg flex items-center text-green-700">
                <CheckCircle className="w-4 h-4 mr-2" />
                <span className="text-sm">简历ID: {resumeId}</span>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl card-shadow p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Briefcase className="w-5 h-5 mr-2" />
              岗位匹配
            </h2>
            
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="请输入岗位需求描述，例如：&#10;- 3年以上Python开发经验&#10;- 熟悉FastAPI/Django框架&#10;- 有微服务架构经验&#10;- 本科及以上学历"
              className="w-full h-48 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <button
              onClick={handleMatch}
              disabled={!resumeId || !jobDescription.trim() || matching}
              className="mt-4 w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {matching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  匹配分析中...
                </>
              ) : (
                '开始匹配分析'
              )}
            </button>
          </div>
        </div>

        {analysisResult && (
          <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">分析结果</h2>
              {analysisResult.cached && (
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  来自缓存
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <User className="w-5 h-5 text-purple-600 mr-2" />
                  <h3 className="font-medium">基本信息</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">姓名：</span>{analysisResult.resume_info.basic_info.name || '-'}</p>
                  <p><span className="text-gray-500">性别：</span>{analysisResult.resume_info.basic_info.gender || '-'}</p>
                  <p><span className="text-gray-500">年龄：</span>{analysisResult.resume_info.basic_info.age || '-'}</p>
                  <p><span className="text-gray-500">电话：</span>{analysisResult.resume_info.basic_info.phone || '-'}</p>
                  <p><span className="text-gray-500">邮箱：</span>{analysisResult.resume_info.basic_info.email || '-'}</p>
                  <p><span className="text-gray-500">地址：</span>{analysisResult.resume_info.basic_info.address || '-'}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Briefcase className="w-5 h-5 text-blue-600 mr-2" />
                  <h3 className="font-medium">求职意向</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">意向职位：</span>{analysisResult.resume_info.job_intent.position || '-'}</p>
                  <p><span className="text-gray-500">期望薪资：</span>{analysisResult.resume_info.job_intent.expected_salary || '-'}</p>
                  <p><span className="text-gray-500">期望城市：</span>{analysisResult.resume_info.job_intent.expected_city || '-'}</p>
                  <p><span className="text-gray-500">到岗时间：</span>{analysisResult.resume_info.job_intent.availability || '-'}</p>
                  <p><span className="text-gray-500">工作年限：</span>{analysisResult.resume_info.background.work_years || '-'}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <GraduationCap className="w-5 h-5 text-green-600 mr-2" />
                  <h3 className="font-medium">教育背景</h3>
                </div>
                <div className="space-y-3 text-sm">
                  {analysisResult.resume_info.background.education_list.length > 0 ? (
                    analysisResult.resume_info.background.education_list.map((edu, index) => (
                      <div key={index} className="border-b border-gray-100 pb-2 last:border-0">
                        <p className="font-medium">{edu.school}</p>
                        <p className="text-gray-500">{edu.major} · {edu.degree}</p>
                        <p className="text-gray-400 text-xs">{edu.time}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400">暂无教育经历</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Code className="w-5 h-5 text-orange-600 mr-2" />
                  <h3 className="font-medium">专业技能</h3>
                </div>
                <div className="space-y-2 text-sm">
                  {analysisResult.resume_info.skills.programming_languages.length > 0 && (
                    <div>
                      <span className="text-gray-500">编程语言：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.resume_info.skills.programming_languages.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisResult.resume_info.skills.frameworks.length > 0 && (
                    <div>
                      <span className="text-gray-500">框架：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.resume_info.skills.frameworks.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisResult.resume_info.skills.databases.length > 0 && (
                    <div>
                      <span className="text-gray-500">数据库：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.resume_info.skills.databases.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisResult.resume_info.skills.tools.length > 0 && (
                    <div>
                      <span className="text-gray-500">工具：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.resume_info.skills.tools.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Briefcase className="w-5 h-5 text-indigo-600 mr-2" />
                  <h3 className="font-medium">工作经历</h3>
                </div>
                <div className="space-y-3 text-sm">
                  {analysisResult.resume_info.background.work_experience.length > 0 ? (
                    analysisResult.resume_info.background.work_experience.map((work, index) => (
                      <div key={index} className="border-l-2 border-indigo-200 pl-3">
                        <p className="font-medium">{work.company} · {work.position}</p>
                        <p className="text-gray-400 text-xs">{work.time}</p>
                        {work.description && <p className="text-gray-600 mt-1">{work.description}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400">暂无工作经历</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Star className="w-5 h-5 text-yellow-600 mr-2" />
                  <h3 className="font-medium">实习经历</h3>
                </div>
                <div className="space-y-3 text-sm">
                  {analysisResult.resume_info.background.internships.length > 0 ? (
                    analysisResult.resume_info.background.internships.map((intern, index) => (
                      <div key={index} className="border-l-2 border-yellow-200 pl-3">
                        <p className="font-medium">{intern.company} · {intern.position}</p>
                        <p className="text-gray-400 text-xs">{intern.time}</p>
                        {intern.description && <p className="text-gray-600 mt-1">{intern.description}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400">暂无实习经历</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl card-shadow p-5">
              <div className="flex items-center mb-3">
                <TrendingUp className="w-5 h-5 text-teal-600 mr-2" />
                <h3 className="font-medium">项目经历</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                {analysisResult.resume_info.background.projects.length > 0 ? (
                  analysisResult.resume_info.background.projects.map((proj, index) => (
                    <div key={index} className="border border-gray-100 rounded-lg p-3">
                      <p className="font-medium">{proj.name}</p>
                      <p className="text-gray-400 text-xs">{proj.time} · {proj.role}</p>
                      {proj.tech_stack && (
                        <p className="text-purple-600 text-xs mt-1">技术栈: {proj.tech_stack}</p>
                      )}
                      {proj.description && <p className="text-gray-600 mt-1 text-xs">{proj.description}</p>}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400">暂无项目经历</p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Award className="w-5 h-5 text-amber-600 mr-2" />
                  <h3 className="font-medium">荣誉奖项</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.resume_info.honors.length > 0 ? (
                    analysisResult.resume_info.honors.map((honor, i) => (
                      <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-sm">{honor}</span>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm">暂无荣誉奖项</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl card-shadow p-5">
                <div className="flex items-center mb-3">
                  <Award className="w-5 h-5 text-cyan-600 mr-2" />
                  <h3 className="font-medium">证书资质</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.resume_info.certificates.length > 0 ? (
                    analysisResult.resume_info.certificates.map((cert, i) => (
                      <span key={i} className="px-3 py-1 bg-cyan-50 text-cyan-700 rounded-full text-sm">{cert}</span>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm">暂无证书</p>
                  )}
                </div>
              </div>
            </div>

            {analysisResult.resume_info.self_evaluation && (
              <div className="bg-white rounded-xl card-shadow p-5">
                <h3 className="font-medium mb-2">自我评价</h3>
                <p className="text-gray-600 text-sm">{analysisResult.resume_info.self_evaluation}</p>
              </div>
            )}

            {analysisResult.match_result && (
              <div className="bg-white rounded-xl card-shadow p-6">
                <h3 className="font-semibold text-lg mb-4">岗位匹配结果</h3>
                
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className={`p-4 rounded-lg text-center ${getScoreBgColor(analysisResult.match_result.overall_score)}`}>
                    <div className={`text-3xl font-bold ${getScoreColor(analysisResult.match_result.overall_score)}`}>
                      {analysisResult.match_result.overall_score.toFixed(0)}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">总体匹配度</div>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {analysisResult.match_result.skill_match_rate.toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">技能匹配率</div>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {analysisResult.match_result.experience_relevance.toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">经验相关性</div>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <div className={`text-2xl font-bold ${analysisResult.match_result.education_match ? 'text-green-600' : 'text-red-600'}`}>
                      {analysisResult.match_result.education_match ? '符合' : '不符合'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">学历要求</div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h4 className="font-medium text-green-700 mb-2 flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1" /> 匹配的技能
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.match_result.matched_skills.length > 0 ? (
                        analysisResult.match_result.matched_skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 text-sm">暂无匹配技能</span>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-red-700 mb-2 flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1" /> 缺失的技能
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.match_result.missing_skills.length > 0 ? (
                        analysisResult.match_result.missing_skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 text-sm">无缺失技能</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h4 className="font-medium text-blue-700 mb-2 flex items-center">
                      <Star className="w-4 h-4 mr-1" /> 候选人优势
                    </h4>
                    <ul className="space-y-1">
                      {analysisResult.match_result.strengths.length > 0 ? (
                        analysisResult.match_result.strengths.map((item, index) => (
                          <li key={index} className="text-sm text-blue-600 flex items-start">
                            <span className="mr-2">•</span>
                            {item}
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-400 text-sm">暂无优势分析</li>
                      )}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-orange-700 mb-2 flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1" /> 待提升方面
                    </h4>
                    <ul className="space-y-1">
                      {analysisResult.match_result.weaknesses.length > 0 ? (
                        analysisResult.match_result.weaknesses.map((item, index) => (
                          <li key={index} className="text-sm text-orange-600 flex items-start">
                            <span className="mr-2">•</span>
                            {item}
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-400 text-sm">暂无待提升方面</li>
                      )}
                    </ul>
                  </div>
                </div>

                {analysisResult.match_result.suggestions.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-700 mb-2">改进建议</h4>
                    <ul className="space-y-1">
                      {analysisResult.match_result.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-blue-600 flex items-start">
                          <span className="mr-2">•</span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        <p>智能简历分析系统 © 2024 - 基于AI的简历分析解决方案</p>
      </footer>
    </div>
  );
}

export default App;
