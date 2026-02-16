"""
LLM服务模块
使用Ollama调用Qwen2.5-3B模型，实现芙宁娜风格的对话
"""

import asyncio
from typing import List, Dict, Optional
import logging
from datetime import datetime
import os

# 配置日志（必须在最前面）
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 禁用代理，避免连接问题
os.environ['NO_PROXY'] = '*'
os.environ['no_proxy'] = '*'
if 'HTTP_PROXY' in os.environ:
    del os.environ['HTTP_PROXY']
if 'HTTPS_PROXY' in os.environ:
    del os.environ['HTTPS_PROXY']
if 'http_proxy' in os.environ:
    del os.environ['http_proxy']
if 'https_proxy' in os.environ:
    del os.environ['https_proxy']

try:
    import ollama
    logger.info(f"✓ ollama导入成功")
except ImportError as e:
    logger.error(f"✗ ollama导入失败: {e}")
    logger.error("请运行: pip3 install --break-system-packages ollama")
    ollama = None
except Exception as e:
    logger.error(f"✗ ollama导入异常: {e}")
    ollama = None

from character import FURINA_SYSTEM_PROMPT, GENERATION_CONFIG


class FurinaLLM:
    """芙宁娜LLM服务类"""
    
    def __init__(
        self,
        model: str = "qwen2.5:3b",
        max_history: int = 20,
        system_prompt: Optional[str] = None
    ):
        """
        初始化LLM服务
        
        Args:
            model: Ollama模型名称
            max_history: 最大历史对话轮数
            system_prompt: 自定义系统提示词
        """
        self.model = model
        self.max_history = max_history
        self.system_prompt = system_prompt or FURINA_SYSTEM_PROMPT
        self.conversation_history: List[Dict[str, str]] = []
        
        logger.info(f"初始化芙宁娜LLM服务: {model}")
        
    def _build_messages(self, user_input: str) -> List[Dict[str, str]]:
        """构建消息列表"""
        messages = [
            {"role": "system", "content": self.system_prompt}
        ]
        
        # 添加历史对话
        messages.extend(self.conversation_history)
        
        # 添加当前输入
        messages.append({"role": "user", "content": user_input})
        
        return messages
    
    def _update_history(self, user_input: str, assistant_response: str):
        """更新对话历史"""
        self.conversation_history.append(
            {"role": "user", "content": user_input}
        )
        self.conversation_history.append(
            {"role": "assistant", "content": assistant_response}
        )
        
        # 限制历史长度
        if len(self.conversation_history) > self.max_history * 2:
            # 保留最近的对话
            self.conversation_history = self.conversation_history[-(self.max_history * 2):]
            logger.info(f"历史对话已裁剪至 {len(self.conversation_history)} 条")
    
    async def chat(self, user_input: str) -> str:
        """
        异步对话接口
        
        Args:
            user_input: 用户输入
            
        Returns:
            芙宁娜的回复
        """
        if not ollama:
            return "错误: Ollama未安装或不可用"
        
        try:
            logger.info(f"用户输入: {user_input}")
            start_time = datetime.now()
            
            # 构建消息
            messages = self._build_messages(user_input)
            
            # 调用Ollama
            response = await asyncio.to_thread(
                ollama.chat,
                model=self.model,
                messages=messages,
                options={
                    "temperature": GENERATION_CONFIG["temperature"],
                    "top_p": GENERATION_CONFIG["top_p"],
                    "top_k": GENERATION_CONFIG["top_k"],
                    "repeat_penalty": GENERATION_CONFIG["repeat_penalty"],
                    "num_predict": GENERATION_CONFIG["num_predict"],
                    "num_ctx": GENERATION_CONFIG["num_ctx"],
                }
            )
            
            # 提取回复
            assistant_message = response['message']['content']
            
            # 更新历史
            self._update_history(user_input, assistant_message)
            
            # 计算耗时
            elapsed = (datetime.now() - start_time).total_seconds()
            logger.info(f"回复生成完成 (耗时: {elapsed:.2f}秒)")
            logger.info(f"芙宁娜回复: {assistant_message}")
            
            return assistant_message
            
        except Exception as e:
            logger.error(f"LLM调用失败: {e}")
            return f"抱歉，本神现在有点忙...请稍后再试呐～（错误: {str(e)}）"
    
    def chat_sync(self, user_input: str) -> str:
        """
        同步对话接口
        
        Args:
            user_input: 用户输入
            
        Returns:
            芙宁娜的回复
        """
        if not ollama:
            return "错误: Ollama未安装或不可用"
        
        try:
            logger.info(f"用户输入: {user_input}")
            start_time = datetime.now()
            
            # 构建消息
            messages = self._build_messages(user_input)
            
            # 调用Ollama
            response = ollama.chat(
                model=self.model,
                messages=messages,
                options={
                    "temperature": GENERATION_CONFIG["temperature"],
                    "top_p": GENERATION_CONFIG["top_p"],
                    "top_k": GENERATION_CONFIG["top_k"],
                    "repeat_penalty": GENERATION_CONFIG["repeat_penalty"],
                    "num_predict": GENERATION_CONFIG["num_predict"],
                    "num_ctx": GENERATION_CONFIG["num_ctx"],
                }
            )
            
            # 提取回复
            assistant_message = response['message']['content']
            
            # 更新历史
            self._update_history(user_input, assistant_message)
            
            # 计算耗时
            elapsed = (datetime.now() - start_time).total_seconds()
            logger.info(f"回复生成完成 (耗时: {elapsed:.2f}秒)")
            logger.info(f"芙宁娜回复: {assistant_message}")
            
            return assistant_message
            
        except Exception as e:
            logger.error(f"LLM调用失败: {e}")
            return f"抱歉，本神现在有点忙...请稍后再试呐～（错误: {str(e)}）"
    
    def clear_history(self):
        """清除对话历史"""
        self.conversation_history = []
        logger.info("对话历史已清除")
    
    def get_history(self) -> List[Dict[str, str]]:
        """获取对话历史"""
        return self.conversation_history.copy()
    
    def get_stats(self) -> Dict:
        """获取统计信息"""
        return {
            "model": self.model,
            "history_length": len(self.conversation_history),
            "max_history": self.max_history,
            "system_prompt_length": len(self.system_prompt),
        }


# 测试函数
async def test_llm():
    """测试LLM服务"""
    print("=== 测试芙宁娜LLM服务 ===\n")
    
    llm = FurinaLLM()
    
    test_inputs = [
        "你好，芙宁娜！",
        "你喜欢吃什么？",
        "能给我讲讲枫丹吗？",
    ]
    
    for user_input in test_inputs:
        print(f"用户: {user_input}")
        response = await llm.chat(user_input)
        print(f"芙宁娜: {response}\n")
    
    # 显示统计
    stats = llm.get_stats()
    print(f"统计信息: {stats}")


if __name__ == "__main__":
    # 运行测试
    asyncio.run(test_llm())

