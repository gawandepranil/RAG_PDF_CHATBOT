export interface ParsedSection {
  id: string;
  title: string;
  content: string;
  type: 'summary' | 'key-points' | 'section' | 'code' | 'steps' | 'text';
}

export function parseStructuredResponse(response: string): ParsedSection[] {
  const sections: ParsedSection[] = [];
  
  // Check if response starts with "According to the document:"
  const hasPrefix = response.toLowerCase().startsWith('according to the document:');
  let content = hasPrefix ? response.substring(27).trim() : response;
  
  // Parse Brief Summary
  const summaryMatch = content.match(/\*\*Brief Summary:\*\*\s*([^\n]+(?:\n(?!\*\*).*)*)/i);
  if (summaryMatch) {
    sections.push({
      id: 'summary',
      title: 'Brief Summary',
      content: summaryMatch[1].trim(),
      type: 'summary'
    });
  }
  
  // Parse Key Information
  const keyInfoMatch = content.match(/\*\*Key Information:\*\*\s*((?:\*\s*[^\n]+\n?)+)/i);
  if (keyInfoMatch) {
    const bulletPoints = keyInfoMatch[1].split('\n')
      .filter(line => line.trim().startsWith('*'))
      .map(line => line.trim().substring(1).trim());
    
    if (bulletPoints.length > 0) {
      sections.push({
        id: 'key-points',
        title: 'Key Information',
        content: bulletPoints.join('\n'),
        type: 'key-points'
      });
    }
  }
  
  // Parse Sectioned Content
  const sectionMatches = content.match(/###\s*([^\n]+)\n([^#]+)/g);
  if (sectionMatches) {
    sectionMatches.forEach((match, index) => {
      const lines = match.split('\n');
      const title = lines[0].replace('###', '').trim();
      const sectionContent = lines.slice(1).join('\n').trim();
      
      sections.push({
        id: `section-${index}`,
        title,
        content: sectionContent,
        type: 'section'
      });
    });
  }
  
  // Parse Code Snippets
  const codeMatches = content.match(/```(\w*)\n([\s\S]*?)```/g);
  if (codeMatches) {
    codeMatches.forEach((match, index) => {
      const lines = match.split('\n');
      const language = lines[0].replace('```', '').trim();
      const codeContent = lines.slice(1, -1).join('\n');
      
      sections.push({
        id: `code-${index}`,
        title: language ? `${language} Code` : 'Code Snippet',
        content: codeContent,
        type: 'code'
      });
    });
  }
  
  // Parse Numbered Steps
  const stepMatches = content.match(/\*\*\*Numbered Steps:\*\*\s*((?:\d+\.\s*[^\n]+\n?)+)/i);
  if (stepMatches) {
    const steps = stepMatches[1].split('\n')
      .filter(line => /^\d+\.\s/.test(line.trim()))
      .map(line => line.trim());
    
    if (steps.length > 0) {
      sections.push({
        id: 'steps',
        title: 'Steps',
        content: steps.join('\n'),
        type: 'steps'
      });
    }
  }
  
  // If no structured sections found, treat as plain text
  if (sections.length === 0) {
    sections.push({
      id: 'main',
      title: 'Response',
      content: content,
      type: 'text'
    });
  }
  
  return sections;
}

export function formatAsMarkdown(sections: ParsedSection[]): string {
  let markdown = '';
  
  sections.forEach(section => {
    switch (section.type) {
      case 'summary':
        markdown += `**${section.title}:** ${section.content}\n\n`;
        break;
      case 'key-points':
        markdown += `**${section.title}:**\n`;
        section.content.split('\n').forEach(point => {
          markdown += `* ${point}\n`;
        });
        markdown += '\n';
        break;
      case 'section':
        markdown += `### ${section.title}\n${section.content}\n\n`;
        break;
      case 'code':
        // Extract language from title if present
        const language = section.title.toLowerCase().includes('code') ? '' : section.title.split(' ')[0].toLowerCase();
        markdown += `\`\`\`${language}
${section.content}
\`\`\`

`;
        break;
      case 'steps':
        markdown += `**${section.title}:**\n`;
        section.content.split('\n').forEach((step, index) => {
          markdown += `${index + 1}. ${step.substring(step.indexOf('.') + 1).trim()}\n`;
        });
        markdown += '\n';
        break;
      default:
        markdown += section.content + '\n\n';
    }
  });
  
  return markdown.trim();
}