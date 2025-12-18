// src/services/ruleEngine.js
import ruleLibrary from '../data/ruleLibrary';

// 从规则库获取回答
export const getRuleBasedResponse = (question) => {
  const normalizedQuestion = question.toLowerCase().trim();
  
  for (const rule of ruleLibrary) {
    for (const keyword of rule.keywords) {
      if (normalizedQuestion.includes(keyword.toLowerCase())) {
        if (typeof rule.response === 'function') {
          return rule.response(question);
        }
        return rule.response;
      }
    }
  }
  
  return null;
};

// 模拟响应（后备方案）
const getSimulationResponse = async (question) => {
  console.log('使用模拟API');
  
  try {
    const response = await fetch('http://localhost:8080/api/chat/simulation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: question,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`模拟API失败: ${response.status}`);
    }

    const data = await response.json();
    return data.reply;
    
  } catch (error) {
    console.error('模拟API也失败:', error);
    
    const fallbackResponses = [
      `关于"${question}"，这是一个很好的问题。目前AI服务暂时不可用，请稍后再试。`,
      `我理解您的问题"${question}"，但暂时无法连接AI服务。您可以尝试：1.刷新页面 2.检查网络连接 3.联系管理员`,
      `抱歉，AI服务暂时无法访问。您的问题"${question}"已被记录，请稍后再试。`
    ];
    
    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }
};

// 调用真实的后端API
export const getAIResponse = async (question) => {
  console.log('调用AI模型，问题:', question);
  
  try {
    const response = await fetch('http://localhost:8080/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: question,
        stream: false
      })
    });

    if (!response.ok) {
      console.warn(`主API失败 (${response.status})，尝试模拟API`);
      return await getSimulationResponse(question);
    }

    const data = await response.json();
    
    if (data.success) {
      console.log('AI回复成功，来源:', data.source);
      return data.reply;
    } else {
      console.error('API返回错误:', data.error);
      return `抱歉，AI服务暂时不可用: ${data.error}`;
    }
    
  } catch (error) {
    console.error('调用AI接口失败:', error);
    
    try {
      return await getSimulationResponse(question);
    } catch (simError) {
      return `网络连接失败: ${error.message}。请检查后端服务是否运行 (http://localhost:8080)`;
    }
  }
};

// 测试后端连接
export const testBackendConnection = async () => {
  try {
    const response = await fetch('http://localhost:8080/health');
    if (response.ok) {
      const data = await response.json();
      return { 
        connected: true, 
        status: data.status,
        service: data.service 
      };
    }
    return { connected: false, error: `状态码: ${response.status}` };
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

// ⚠️ 注意：文件到此结束，末尾没有额外的 export {} 块