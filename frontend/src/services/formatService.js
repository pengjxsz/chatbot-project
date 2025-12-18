// 格式化响应文本，使其层次分明
export const formatResponse = (text) => {
  if (!text) return text;
  
  let formattedText = text;
  
  // 确保标题有适当的换行
  formattedText = formattedText.replace(/(#{1,6} .+)/g, '\n$1\n');
  
  // 确保列表项有适当的格式
  formattedText = formattedText.replace(/^\s*[-*+]\s+/gm, '- ');
  
  // 确保代码块有适当的格式
  formattedText = formattedText.replace(/```(\w+)?\n([\s\S]*?)\n```/g, '```$1\n$2\n```');
  
  // 添加适当的段落间距
  formattedText = formattedText.replace(/\n\s*\n/g, '\n\n');
  
  // 移除开头和结尾的多余空行
  formattedText = formattedText.trim();
  
  return formattedText;
};

// 将普通文本转换为Markdown格式
export const textToMarkdown = (text) => {
  if (!text) return '';
  
  // 检测并格式化标题
  let mdText = text
    .replace(/^(#{1,6})\s*(.+)$/gm, '$1 $2')
    .replace(/^(【.+】)/gm, '### $1')
    .replace(/^(一、|二、|三、|四、|五、|六、|七、|八、|九、|十、)/gm, '## $1');
  
  // 检测并格式化列表
  const lines = mdText.split('\n');
  const formattedLines = lines.map(line => {
    // 检测数字列表
    if (/^\d+[\.、]/.test(line)) {
      return line.replace(/^(\d+)[\.、]\s*/, '$1. ');
    }
    // 检测项目符号列表
    if (/^[•\-*]\s/.test(line)) {
      return line.replace(/^([•\-*])\s/, '- ');
    }
    // 检测复选框
    if (/^\[(x| )\]/.test(line)) {
      return line.replace(/^\[(x| )\]/, '- [$1]');
    }
    return line;
  });
  
  mdText = formattedLines.join('\n');
  
  return mdText;
};