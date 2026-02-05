export interface PDFDocument {
  id: string;
  name: string;
  size: number;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  progress?: number;
  path?: string;
}

export interface SourceCitation {
  id: string;
  pageNumber: number;
  text: string;
  relevanceScore: number;
}

export interface ResponseSection {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'list' | 'numbered-list' | 'quote' | 'code';
  isCollapsed?: boolean;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sections?: ResponseSection[];
  citations?: SourceCitation[];
  confidence?: ConfidenceLevel;
  isNotFound?: boolean;
  isLoading?: boolean;
}

export interface HistoryItem {
  id: string;
  question: string;
  timestamp: Date;
  documentName: string;
}
