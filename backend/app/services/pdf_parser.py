import pdfplumber
import re
from typing import Optional
from io import BytesIO


class PDFParser:
    @staticmethod
    def extract_text(file_content: bytes) -> str:
        text_parts = []
        try:
            with pdfplumber.open(BytesIO(file_content)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)
        except Exception as e:
            raise ValueError(f"PDF解析失败: {str(e)}")
        
        return "\n".join(text_parts)

    @staticmethod
    def clean_text(text: str) -> str:
        if not text:
            return ""
        
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]', '', text)
        
        lines = text.split('\n')
        cleaned_lines = []
        for line in lines:
            line = line.strip()
            if line:
                cleaned_lines.append(line)
        
        return '\n'.join(cleaned_lines)

    @staticmethod
    def structure_text(text: str) -> dict:
        sections = {
            'basic_info': '',
            'education': '',
            'work_experience': '',
            'projects': '',
            'skills': '',
            'other': ''
        }
        
        section_patterns = {
            'education': r'(教育背景|教育经历|学历|毕业院校)[：:\s]*',
            'work_experience': r'(工作经历|工作经验|工作背景)[：:\s]*',
            'projects': r'(项目经历|项目经验|项目)[：:\s]*',
            'skills': r'(专业技能|技能|技术栈)[：:\s]*'
        }
        
        current_section = 'other'
        lines = text.split('\n')
        section_content = {key: [] for key in sections.keys()}
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            matched = False
            for section, pattern in section_patterns.items():
                if re.search(pattern, line, re.IGNORECASE):
                    current_section = section
                    matched = True
                    break
            
            if not matched:
                section_content[current_section].append(line)
        
        for key in sections:
            sections[key] = '\n'.join(section_content[key])
        
        sections['basic_info'] = '\n'.join(section_content['other'])
        
        return sections


def parse_pdf(file_content: bytes) -> dict:
    raw_text = PDFParser.extract_text(file_content)
    cleaned_text = PDFParser.clean_text(raw_text)
    structured = PDFParser.structure_text(cleaned_text)
    
    return {
        'raw_text': cleaned_text,
        'structured': structured
    }
