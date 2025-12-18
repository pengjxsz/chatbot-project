import React from 'react';
import MessageItem from './MessageItem';

const MessageList = ({ messages, isLoading }) => {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="empty-chat">
        <div className="empty-chat-icon">🤖</div>
        <h3>您好！我是智能助手</h3>
        <p>我可以回答您的问题，提供产品信息，或者只是陪您聊天。</p>
        <p>请随时问我任何问题！</p>
        <div className="drag-tip">
          <small>
            💡 提示：点击并拖拽聊天窗口的任何位置可以移动窗口
            <br />
            💡 双击窗口可以复位到默认位置
          </small>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message, index) => (
        <MessageItem 
          key={index} 
          message={message} 
        />
      ))}
      
      {isLoading && (
        <div className="typing-indicator">
          <div className="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p>正在思考中...</p>
        </div>
      )}
    </div>
  );
};

export default MessageList;