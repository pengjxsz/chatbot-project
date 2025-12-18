import React from 'react';
import { FaUser, FaRobot } from 'react-icons/fa';

const MessageItem = ({ message }) => {
  const { sender, content, timestamp, isError, source } = message;
  
  const formattedTime = new Date(timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const isUser = sender === 'user';
  
  // 格式化响应内容的辅助函数
  const formatResponse = (text) => {
    if (!text) return text;
    
    // 简单的格式化处理
    let formatted = text;
    
    // 将 **粗体** 转换为 <strong>
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // 将 *斜体* 转换为 <em>
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // 处理换行
    formatted = formatted.replace(/\n/g, '<br />');
    
    return formatted;
  };
  
  const formattedContent = formatResponse(content);

  return (
    <div className={`message-item ${isUser ? 'user' : 'bot'} ${isError ? 'error' : ''}`}>
      <div className="message-avatar">
        {isUser ? <FaUser size={14} /> : <FaRobot size={14} />}
      </div>
      
      <div className="message-content-wrapper">
        <div className="message-header">
          <span className="message-sender">
            {isUser ? '您' : '智能助手'}
          </span>
          <span className="message-time">
            {formattedTime}
          </span>
        </div>
        
        <div className="message-content">
          {isUser ? (
            <p>{content}</p>
          ) : (
            <div className="bot-response">
              <div dangerouslySetInnerHTML={{ __html: formattedContent }} />
              
              {!isError && source && (
                <div className="message-source">
                  <span className="source-tag">
                    {source === 'rule' ? '规则库回答' : 'AI模型回答'}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;