import json
import redis
from typing import Optional
from app.config import get_settings
from app.models import ResumeInfo, MatchResult


class CacheService:
    def __init__(self):
        settings = get_settings()
        try:
            self.client = redis.Redis(
                host=settings.redis_host,
                port=settings.redis_port,
                db=settings.redis_db,
                decode_responses=True
            )
            self.client.ping()
            self.enabled = True
        except Exception as e:
            print(f"Redis连接失败，缓存功能将被禁用: {e}")
            self.enabled = False
            self.client = None

    def _make_key(self, prefix: str, identifier: str) -> str:
        return f"resume:{prefix}:{identifier}"

    def cache_resume_info(self, resume_id: str, resume_info: ResumeInfo) -> bool:
        if not self.enabled:
            return False
        
        try:
            key = self._make_key("info", resume_id)
            self.client.setex(
                key,
                3600,
                resume_info.model_dump_json()
            )
            return True
        except Exception as e:
            print(f"缓存简历信息失败: {e}")
            return False

    def get_resume_info(self, resume_id: str) -> Optional[ResumeInfo]:
        if not self.enabled:
            return None
        
        try:
            key = self._make_key("info", resume_id)
            data = self.client.get(key)
            if data:
                return ResumeInfo(**json.loads(data))
            return None
        except Exception as e:
            print(f"获取缓存简历信息失败: {e}")
            return None

    def cache_match_result(
        self, 
        resume_id: str, 
        job_hash: str, 
        match_result: MatchResult
    ) -> bool:
        if not self.enabled:
            return False
        
        try:
            key = self._make_key("match", f"{resume_id}:{job_hash}")
            self.client.setex(
                key,
                3600,
                match_result.model_dump_json()
            )
            return True
        except Exception as e:
            print(f"缓存匹配结果失败: {e}")
            return False

    def get_match_result(
        self, 
        resume_id: str, 
        job_hash: str
    ) -> Optional[MatchResult]:
        if not self.enabled:
            return None
        
        try:
            key = self._make_key("match", f"{resume_id}:{job_hash}")
            data = self.client.get(key)
            if data:
                return MatchResult(**json.loads(data))
            return None
        except Exception as e:
            print(f"获取缓存匹配结果失败: {e}")
            return None

    def cache_raw_text(self, resume_id: str, raw_text: str) -> bool:
        if not self.enabled:
            return False
        
        try:
            key = self._make_key("raw", resume_id)
            self.client.setex(key, 3600, raw_text)
            return True
        except Exception as e:
            print(f"缓存原始文本失败: {e}")
            return False

    def get_raw_text(self, resume_id: str) -> Optional[str]:
        if not self.enabled:
            return None
        
        try:
            key = self._make_key("raw", resume_id)
            return self.client.get(key)
        except Exception as e:
            print(f"获取缓存原始文本失败: {e}")
            return None


cache_service = CacheService()
