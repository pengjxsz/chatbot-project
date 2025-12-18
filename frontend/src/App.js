import React from 'react';
import Layout from './components/Layout/Layout';
import ChatBot from './components/ChatBot/ChatBot';
import './App.css';

function App() {
  return (
    <Layout>
      <div className="app-content">
        <h1>欢迎使用智能聊天机器人</h1>
        <p>这是一个演示页面，展示聊天机器人的功能。您可以点击右下角的机器人图标开始对话。</p>
        
        <div className="demo-section">
          <h2>功能介绍</h2>
          <ul>
            <li>浮动显示在每个页面上</li>
            <li>优先使用规则库回答问题</li>
            <li>规则库无法回答时调用AI模型</li>
            <li>优化输出格式，层次分明</li>
            <li>支持多种问题类型</li>
          </ul>
        </div>
        
        <div className="demo-section">
          <h2>可以尝试的问题</h2>
          <div className="question-examples">
            <div className="question-card">
              <h3>产品相关</h3>
              <p>"你们的产品有哪些功能？"</p>
              <p>"如何购买你们的产品？"</p>
            </div>
            <div className="question-card">
              <h3>技术支持</h3>
              <p>"系统出现错误怎么办？"</p>
              <p>"如何重置密码？"</p>
            </div>
            <div className="question-card">
              <h3>一般问题</h3>
              <p>"今天的日期是什么？"</p>
              <p>"给我讲个笑话"</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* 聊天机器人组件 */}
      <ChatBot />
    </Layout>
  );
}

export default App;