import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FaRobot, FaTimes, FaPaperPlane, FaUser, FaSpinner } from 'react-icons/fa';
import { IoMdChatbubbles } from 'react-icons/io';
import MessageList from './MessageList';
import InputArea from './InputArea';
import useChatBot from '../../hooks/useChatBot';
import './ChatBot.css';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [position, setPosition] = useState({ x: 30, y: 120 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragStartTime, setDragStartTime] = useState(0);
  
  const messagesEndRef = useRef(null);
  const chatWindowRef = useRef(null);
  const dragStartPosition = useRef({ x: 0, y: 0 });
  
  const {
    messages,
    isLoading,
    sendMessage,
    clearMessages
  } = useChatBot();

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 检查元素是否可拖拽
  const isDraggableElement = (element) => {
    if (!element) return false;
    
    // 检查是否在聊天输出区域（消息内容）
    if (element.closest('.message-content') || 
        element.closest('.bot-response') ||
        element.closest('.message-content-wrapper') ||
        element.closest('.typing-indicator')) {
      return false;
    }
    
    // 检查是否在消息列表中（但不是消息内容本身）
    if (element.closest('.chatbot-messages')) {
      // 如果是消息列表容器本身（空白区域），允许拖拽
      if (element.classList && element.classList.contains('chatbot-messages')) {
        return true;
      }
      // 否则，在消息列表内部不允许拖拽
      return false;
    }
    
    // 检查是否在输入区域或交互元素中
    const tagName = element.tagName.toLowerCase();
    const interactiveTags = ['input', 'textarea', 'button', 'a', 'select', 'option'];
    
    if (interactiveTags.includes(tagName)) {
      return false;
    }
    
    // 检查是否有特定的类名（交互元素）
    const interactiveClasses = [
      'chat-input', 'send-button', 'clear-btn', 'action-btn',
      'quick-question-buttons', 'quick-question-buttons button',
      'empty-chat', 'drag-tip', 'message-item', 'message-avatar',
      'message-sender', 'message-time', 'source-tag', 'message-source'
    ];
    
    for (const className of interactiveClasses) {
      if (element.classList && element.classList.contains(className)) {
        return false;
      }
    }
    
    // 检查父元素
    if (element.parentElement) {
      return isDraggableElement(element.parentElement);
    }
    
    return true;
  };

  // 开始拖拽
  const handleMouseDown = useCallback((e) => {
    // 如果是移动设备，不启用拖拽
    if (window.innerWidth <= 768) return;
    
    // 如果元素不可拖拽，不触发拖拽
    if (!isDraggableElement(e.target)) {
      return;
    }
    
    // 防止文本选择
    e.preventDefault();
    
    setIsDragging(true);
    setDragStartTime(Date.now());
    dragStartPosition.current = { x: e.clientX, y: e.clientY };
    
    const rect = chatWindowRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    
    // 添加全局样式
    document.body.classList.add('chatbot-dragging');
  }, []);

  // 拖拽中
  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    
    // 计算新的位置
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // 限制在视窗范围内
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const chatWidth = chatWindowRef.current.offsetWidth;
    const chatHeight = chatWindowRef.current.offsetHeight;
    
    const maxX = windowWidth - chatWidth;
    const maxY = windowHeight - chatHeight;
    
    const clampedX = Math.max(0, Math.min(newX, maxX));
    const clampedY = Math.max(0, Math.min(newY, maxY));
    
    setPosition({ x: clampedX, y: clampedY });
  }, [isDragging, dragOffset]);

  // 结束拖拽
  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // 如果是点击（不是拖拽），处理点击事件
    const dragDuration = Date.now() - dragStartTime;
    const dragDistance = Math.sqrt(
      Math.pow(dragStartPosition.current.x - position.x, 2) +
      Math.pow(dragStartPosition.current.y - position.y, 2)
    );
    
    // 如果拖拽时间短且距离小，视为点击
    if (dragDuration < 200 && dragDistance < 5) {
      // 可以在这里处理点击事件
    }
    
    // 移除全局样式
    document.body.classList.remove('chatbot-dragging');
  }, [isDragging, position, dragStartTime]);

  // 添加全局鼠标事件监听
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 双击窗口复位到默认位置
  const handleDoubleClick = useCallback((e) => {
    // 如果双击的是非拖拽区域，不触发复位
    if (!isDraggableElement(e.target)) {
      return;
    }
    
    setPosition({ x: 30, y: 120 });
  }, []);

  const handleSendMessage = async () => {
    if (inputValue.trim() === '') return;
    
    await sendMessage(inputValue);
    setInputValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleQuickQuestion = (question) => {
    setInputValue(question);
  };

  // 响应式：在移动设备上禁止拖拽
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 保存位置到本地存储
  useEffect(() => {
    if (isOpen) {
      const savedPosition = localStorage.getItem('chatbot-position');
      if (savedPosition) {
        try {
          const { x, y } = JSON.parse(savedPosition);
          setPosition({ x, y });
        } catch (e) {
          console.log('无法解析保存的位置');
        }
      }
    }
  }, [isOpen]);

  // 保存位置
  useEffect(() => {
    if (isOpen && !isDragging) {
      localStorage.setItem('chatbot-position', JSON.stringify(position));
    }
  }, [position, isOpen, isDragging]);

  // 处理消息区域的鼠标事件
  const handleMessagesMouseDown = useCallback((e) => {
    // 如果是在消息内容区域，阻止拖拽
    if (e.target.closest('.message-content') || 
        e.target.closest('.bot-response') ||
        e.target.closest('.typing-indicator')) {
      e.stopPropagation();
      return;
    }
    
    // 如果是在消息列表的空白区域，允许拖拽
    if (e.target.classList && e.target.classList.contains('chatbot-messages')) {
      // 继续处理，允许拖拽
      return;
    }
    
    // 其他情况阻止拖拽
    e.stopPropagation();
  }, []);

  return (
    <>
      {/* 浮动按钮 */}
      <div 
        className={`chatbot-toggle ${isOpen ? 'hidden' : ''}`}
        onClick={toggleChat}
        aria-label="打开聊天机器人"
      >
        <div className="chatbot-icon">
          <FaRobot size={24} />
        </div>
        <div className="chatbot-pulse"></div>
      </div>

      {/* 聊天窗口 */}
      <div 
        ref={chatWindowRef}
        className={`chatbot-container ${isOpen ? 'open' : ''} ${isDragging ? 'dragging' : ''}`}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          cursor: isDragging ? 'grabbing' : (isMobile ? 'default' : 'grab'),
          userSelect: isDragging ? 'none' : 'auto'
        }}
        onMouseDown={!isMobile ? handleMouseDown : undefined}
        onDoubleClick={!isMobile ? handleDoubleClick : undefined}
      >
        {/* 聊天头部 */}
        <div className="chatbot-header">
          <div className="chatbot-title">
            <div className="chatbot-avatar">
              <FaRobot size={20} />
            </div>
            <div className="chatbot-title-content">
              <h3>智能助手</h3>
              <p className="chatbot-status">
                {isMobile ? '点击对话' : '拖拽移动 • 双击复位'}
                {isDragging && ' • 拖拽中...'}
              </p>
            </div>
          </div>
          
          <div className="chatbot-header-controls">
            <button 
              className="chatbot-close-btn"
              onClick={toggleChat}
              aria-label="关闭聊天机器人"
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* 聊天内容区域 */}
        <div 
          className="chatbot-messages"
          onMouseDown={handleMessagesMouseDown}
        >
          <MessageList 
            messages={messages}
            isLoading={isLoading}
          />
          <div ref={messagesEndRef} />
        </div>

        {/* 快速问题建议 */}
        {messages.length <= 1 && (
          <div className="quick-questions">
            <p>您可以尝试询问：</p>
            <div className="quick-question-buttons">
              <button onClick={() => handleQuickQuestion("你们的产品有哪些功能？")}>
                产品功能
              </button>
              <button onClick={() => handleQuickQuestion("如何联系客服？")}>
                联系客服
              </button>
              <button onClick={() => handleQuickQuestion("给我讲个笑话")}>
                讲个笑话
              </button>
              <button onClick={() => handleQuickQuestion("今天的日期是什么？")}>
                今天日期
              </button>
            </div>
          </div>
        )}

        {/* 输入区域 */}
        <div className="chatbot-input-area">
          <div className="input-container">
            <div className="input-wrapper">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="请输入您的问题..."
                disabled={isLoading}
                rows="3"
                className="chat-input"
                onMouseDown={(e) => e.stopPropagation()}
              />
              
              <button
                onClick={handleSendMessage}
                onMouseDown={(e) => e.stopPropagation()}
                disabled={isLoading || inputValue.trim() === ''}
                className="send-button"
                aria-label="发送消息"
              >
                {isLoading ? (
                  <FaSpinner className="spinner" size={18} />
                ) : (
                  <FaPaperPlane size={18} />
                )}
              </button>
            </div>
          </div>
          
          {/* 操作按钮 */}
          <div className="chatbot-actions">
            <button 
              className="action-btn clear-btn"
              onClick={clearMessages}
              onMouseDown={(e) => e.stopPropagation()}
              disabled={messages.length === 0}
            >
              <IoMdChatbubbles size={16} />
              清空对话
            </button>
            <div className="input-hint">
              按 Enter 发送，Shift + Enter 换行
            </div>
          </div>
        </div>
        
        {/* 拖拽指示器 */}
        {isDragging && (
          <div className="drag-indicator">
            拖拽中 - 释放鼠标停止
          </div>
        )}
        
        {/* 拖拽边界指示器 */}
        <div className="drag-boundary-indicator"></div>
      </div>
    </>
  );
};

export default ChatBot;