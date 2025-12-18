"""
通义千问API后端服务
"""
import os
import logging
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests

# 加载环境变量
load_dotenv()

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 创建FastAPI应用
app = FastAPI(
    title="通义千问聊天后端",
    description="为React聊天机器人提供通义千问API接口",
    version="1.0.0"
)

# 配置CORS（允许前端跨域访问）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React开发服务器地址
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 数据模型
class ChatRequest(BaseModel):
    """聊天请求模型"""
    message: str
    conversation_id: Optional[str] = None
    stream: bool = False

class ChatResponse(BaseModel):
    """聊天响应模型"""
    success: bool
    reply: str
    source: str = "qwen"
    error: Optional[str] = None

class HealthResponse(BaseModel):
    """健康检查响应"""
    status: str
    service: str
    timestamp: str

# 获取配置
QWEN_API_KEY = os.getenv("QWEN_API_KEY")
QWEN_API_URL = os.getenv("QWEN_API_URL", "https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation")

if not QWEN_API_KEY:
    logger.warning("QWEN_API_KEY环境变量未设置，将使用模拟模式")

# 健康检查端点
@app.get("/health", response_model=HealthResponse)
async def health_check():
    """健康检查"""
    return HealthResponse(
        status="healthy",
        service="qwen-chat-backend",
        timestamp=datetime.now().isoformat()
    )

# 聊天端点
@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_qwen(request: ChatRequest):
    """
    与通义千问聊天
    
    Args:
        request: 包含用户消息的请求
        
    Returns:
        通义千问的回复
    """
    logger.info(f"收到聊天请求: {request.message[:50]}...")
    
    # 如果没有API密钥，返回模拟响应
    if not QWEN_API_KEY:
        logger.warning("使用模拟模式（未设置API_KEY）")
        return ChatResponse(
            success=True,
            reply=f"模拟响应: 您说 '{request.message}'。这是一个模拟回复，请设置QWEN_API_KEY环境变量以使用真实千问API。",
            source="simulation"
        )
    
    try:
        # 准备请求头和数据
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {QWEN_API_KEY}"
        }
        
        # 通义千问API请求体
        payload = {
            "model": "qwen-plus",  # 可选: qwen-turbo, qwen-max, qwen-plus
            "input": {
                "messages": [
                    {
                        "role": "system",
                        "content": "你是一个有帮助的AI助手。请用简洁、友好的中文回答用户的问题。"
                    },
                    {
                        "role": "user",
                        "content": request.message
                    }
                ]
            },
            "parameters": {
                "result_format": "message",  # 返回消息格式
                "temperature": 0.8,         # 创意度 (0.0-1.0)
                "top_p": 0.8,               # 核采样
                "max_tokens": 1500,         # 最大输出token数
                "enable_search": False      # 是否开启联网搜索
            }
        }
        
        logger.info(f"调用通义千问API: {QWEN_API_URL}")
        
        # 发送请求到通义千问API
        response = requests.post(
            QWEN_API_URL,
            headers=headers,
            json=payload,
            timeout=30  # 30秒超时
        )
        
        # 检查响应状态
        response.raise_for_status()
        result = response.json()
        
        # 解析响应
        if "output" in result and "text" in result["output"]:
            ai_reply = result["output"]["text"]
            logger.info(f"API调用成功，回复长度: {len(ai_reply)}")
            
            return ChatResponse(
                success=True,
                reply=ai_reply,
                source="qwen"
            )
        elif "output" in result and "choices" in result["output"]:
            # 另一种可能的响应格式
            ai_reply = result["output"]["choices"][0]["message"]["content"]
            return ChatResponse(
                success=True,
                reply=ai_reply,
                source="qwen"
            )
        else:
            logger.error(f"无法解析API响应: {result}")
            raise HTTPException(
                status_code=500,
                detail=f"无法解析API响应: {result}"
            )
            
    except requests.exceptions.Timeout:
        logger.error("API请求超时")
        return ChatResponse(
            success=False,
            reply="请求超时，请稍后再试。",
            error="API请求超时",
            source="error"
        )
    except requests.exceptions.RequestException as e:
        logger.error(f"网络请求错误: {e}")
        return ChatResponse(
            success=False,
            reply="网络连接出现问题，请检查网络设置。",
            error=str(e),
            source="error"
        )
    except Exception as e:
        logger.error(f"处理请求时发生错误: {e}")
        return ChatResponse(
            success=False,
            reply="处理您的请求时发生错误，请稍后再试。",
            error=str(e),
            source="error"
        )

# 模拟聊天端点（用于测试）
@app.post("/api/chat/simulation", response_model=ChatResponse)
async def chat_simulation(request: ChatRequest):
    """模拟聊天端点（用于测试，无需API密钥）"""
    logger.info(f"模拟聊天: {request.message}")
    
    # 模拟一些智能回复
    responses = [
        f"我理解您的问题：'{request.message}'。这是一个很好的问题，根据我的知识库，建议您进一步研究相关文档。",
        f"关于'{request.message}'，我了解到这通常与配置或设置有关。您可以尝试检查系统设置或联系技术支持。",
        f"您问到了'{request.message}'。这是一个常见问题，通常的解决方案包括：1.重启应用 2.清除缓存 3.更新到最新版本。",
        f"对于'{request.message}'，我的建议是先确保您有正确的权限，然后按照标准流程操作。如果需要更详细的指导，请告诉我。"
    ]
    
    import random
    return ChatResponse(
        success=True,
        reply=random.choice(responses),
        source="simulation"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8080,
        reload=True,
        log_level="info"
    )