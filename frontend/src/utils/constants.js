export const CHAT_CONFIG = {
  MAX_MESSAGES: 50,
  TYPING_DELAY: 500, // 毫秒
  AI_TIMEOUT: 10000, // 10秒超时
  STORAGE_KEY: 'chatbot_history',
};

export const MESSAGE_TYPES = {
  USER: 'user',
  BOT: 'bot',
  SYSTEM: 'system',
};

export const SOURCE_TYPES = {
  RULE: 'rule',
  AI: 'ai',
};