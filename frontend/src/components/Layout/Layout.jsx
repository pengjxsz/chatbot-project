import React from 'react';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="layout">
      <header className="header">
        <div className="container">
          <h1>智能聊天助手</h1>
          <nav>
            <a href="#home">首页</a>
            <a href="#features">功能</a>
            <a href="#about">关于</a>
            <a href="#contact">联系我们</a>
          </nav>
        </div>
      </header>
      <main className="main-content">
        {children}
      </main>
      <footer className="footer">
        <div className="container">
          <p>© 2023 智能聊天助手演示. 版权所有.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;