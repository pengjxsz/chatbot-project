import { useState, useCallback, useEffect } from 'react';
import { 
  getRuleBasedResponse, 
  getAIResponse,
  testBackendConnection 
} from '../services/ruleEngine';

const useChatBot = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      content: '您好！我是智能助手，很高兴为您服务。您可以问我任何问题，我会尽力为您解答。',
      timestamp: new Date(),
      source: 'rule'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ connected: false });

  // 检查后端连接状态
  useEffect(() => {
    const checkConnection = async () => {
      const status = await testBackendConnection();
      setBackendStatus(status);
      
      if (!status.connected) {
        // 添加连接警告
        setMessages(prev => [{
          sender: 'bot',
          content: '⚠️ 注意：后端服务未连接。将使用规则库和模拟回复。请确保后端服务正在运行 (http://localhost:8080)',
          timestamp: new Date(),
          source: 'system',
          isWarning: true
        }, ...prev.slice(0, prev.length)]);
      }
    };
    
    checkConnection();
  }, []);

  const sendMessage = useCallback(async (content) => {
    if (!content.trim()) return;
    
    // 添加用户消息
    const userMessage = {
      sender: 'user',
      content: content.trim(),
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      // 1. 首先尝试从规则库获取回答
      let response = getRuleBasedResponse(content);
      let source = 'rule';
      
      // 2. 如果规则库没有答案，调用AI模型
      if (!response) {
        console.log('规则库无匹配，调用AI模型...');
        response = await getAIResponse(content);
        source = 'ai';
      }
      
      // 3. 格式化响应
      const formattedResponse = response;
      
      // 添加机器人消息
      const botMessage = {
        sender: 'bot',
        content: formattedResponse,
        timestamp: new Date(),
        source
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('获取回答失败:', error);
      
      // 添加错误消息
      const errorMessage = {
        sender: 'bot',
        content: `抱歉，处理您的请求时出错: ${error.message}`,
        timestamp: new Date(),
        isError: true
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        sender: 'bot',
        content: '对话已清空。请问有什么可以帮助您的吗？',
        timestamp: new Date(),
        source: 'rule'
      }
    ]);
  }, []);

  return {
    messages,
    isLoading,
    backendStatus,
    sendMessage,
    clearMessages
  };
};

export default useChatBot;