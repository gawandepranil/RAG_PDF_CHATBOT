import { useState, useCallback, useEffect } from 'react';
import type { ChatMessage, PDFDocument, HistoryItem } from '@/types/chat';
import { localStorageService } from '@/services/localStorageService';
import { parseStructuredResponse } from '@/utils/markdownParser';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [document, setDocument] = useState<PDFDocument | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [recentChats, setRecentChats] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load persisted data on mount
  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = useCallback(() => {
    try {
      // Load chat history
      const storedHistory = localStorageService.getChatHistory();
      const historyItems: HistoryItem[] = storedHistory.map(chat => ({
        id: chat.id,
        question: chat.question,
        timestamp: new Date(chat.timestamp),
        documentName: chat.documentName
      }));
      setHistory(historyItems);

      // Load recent chats
      const recentChatIds = localStorageService.getRecentChats();
      const recentItems = historyItems.filter(item => 
        recentChatIds.includes(item.id)
      );
      setRecentChats(recentItems);

      console.log('Loaded persisted data:', { 
        historyCount: historyItems.length, 
        recentCount: recentItems.length 
      });
    } catch (error) {
      console.error('Failed to load persisted data:', error);
    }
  }, []);

  const generateId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const uploadDocument = useCallback(async (file: File) => {
    const newDoc: PDFDocument = {
      id: generateId(),
      name: file.name,
      size: file.size,
      uploadedAt: new Date(),
      status: 'uploading',
      progress: 0,
    };

    setDocument(newDoc);
    setMessages([]);

    try {
      // Create form data for file upload
      const formData = new FormData();
      formData.append('file', file);

      // Update progress during upload
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setDocument(prev => prev ? { ...prev, progress } : null);
        }
      });

      // Set up the request
      xhr.open('POST', 'http://localhost:8000/upload/');
      
      // Handle response
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            try {
              const response = JSON.parse(xhr.responseText);
              setDocument(prev => prev ? { 
                ...prev, 
                status: 'processing',
                progress: 100,
                // Store the path returned by the backend
                path: response.location
              } : null);
              
              // After upload, we consider the document as ready for querying
              setTimeout(() => {
                setDocument(prev => prev ? { ...prev, status: 'ready' } : null);
              }, 500); // Small delay to show processing state
              
            } catch (error) {
              console.error('Error parsing upload response:', error);
              setDocument(prev => prev ? { ...prev, status: 'error' } : null);
            }
          } else {
            console.error('Upload failed:', xhr.statusText);
            setDocument(prev => prev ? { ...prev, status: 'error' } : null);
          }
        }
      };

      // Send the request
      xhr.send(formData);
    } catch (error) {
      console.error('Upload error:', error);
      setDocument(prev => prev ? { ...prev, status: 'error' } : null);
    }
  }, [generateId]);

  const removeDocument = useCallback(() => {
    setDocument(null);
    setMessages([]);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!document || document.status !== 'ready') return;
      
      // If there's no document path, we can't ask questions to the backend
      if (!document.path) {
        // Show an informative message to the user
        const infoMessage: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: 'This conversation was loaded from history, but the original document is no longer available. Please re-upload the PDF to continue asking questions.',
          timestamp: new Date(),
          isNotFound: true,
        };
        setMessages(prev => [...prev, infoMessage]);
        return;
      }

      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content,
        timestamp: new Date(),
      };

      const loadingMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isLoading: true,
      };

      setMessages((prev) => [...prev, userMessage, loadingMessage]);
      setIsLoading(true);

      try {
        // Call backend API to ask question
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const response = await fetch(`${API_BASE_URL}/ask/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            file_path: document.path,
            question: content
          }),
        });

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        
        // Parse the response to extract structured information
        const answer = data.answer;
        
        // Determine if the answer indicates information was not found
        const isNotFound = answer.toLowerCase().includes('information not found') ||
                          answer.toLowerCase().includes('i don\'t know') ||
                          answer.toLowerCase().includes('not found in the document');
        
        // Parse structured response into sections
        const parsedSections = parseStructuredResponse(answer);
        const sections = parsedSections.map(section => ({
          id: section.id,
          title: section.title,
          content: section.content,
          type: section.type === 'key-points' ? 'list' as const : 
                 section.type === 'steps' ? 'numbered-list' as const : 
                 section.type === 'code' ? 'text' as const : 'text' as const
        }));
        
        // If no sections were parsed and it's not a not-found response, create a default section
        if (sections.length === 0 && !isNotFound) {
          sections.push({
            id: 'main',
            title: 'Response',
            content: answer,
            type: 'text' as const
          });
        }
        
        // Estimate confidence based on response characteristics
        let confidence: 'high' | 'medium' | 'low' = 'medium';
        if (isNotFound) {
          confidence = 'low';
        } else if (answer.toLowerCase().includes('according to the document')) {
          confidence = 'high';
        }
        
        const assistantMessage: ChatMessage = {
          id: loadingMessage.id,
          role: 'assistant',
          content: isNotFound ? "Information not found in the document." : answer,
          timestamp: new Date(),
          sections: sections,
          // We don't get citations from the current backend, so we'll add a placeholder
          citations: [],
          confidence: confidence,
          isNotFound: isNotFound,
        };

        setMessages((prev) =>
          prev.map((msg) => (msg.id === loadingMessage.id ? assistantMessage : msg))
        );

        // Add to history with persistence
        const historyItem: HistoryItem = {
          id: generateId(),
          question: content,
          timestamp: new Date(),
          documentName: document.name,
        };
        
        setHistory((prev) => [historyItem, ...prev]);
        
        // Persist to localStorage
        const storedChat = {
          id: historyItem.id,
          question: historyItem.question,
          documentName: historyItem.documentName,
          timestamp: historyItem.timestamp,
          messages: [
            { ...userMessage, timestamp: userMessage.timestamp },
            { ...assistantMessage, timestamp: assistantMessage.timestamp }
          ]
        };
        
        localStorageService.addChatToHistory(storedChat);
        localStorageService.addRecentChat(historyItem.id);
        
        // Update recent chats
        setRecentChats(prev => {
          const filtered = prev.filter(item => item.id !== historyItem.id);
          return [historyItem, ...filtered].slice(0, 5);
        });

      } catch (error) {
        console.error('Error sending message:', error);
        
        // Create an error message
        const errorMessage: ChatMessage = {
          id: loadingMessage.id,
          role: 'assistant',
          content: 'Sorry, there was an error processing your request. Please try again.',
          timestamp: new Date(),
          confidence: 'low',
          isNotFound: true,
        };

        setMessages((prev) =>
          prev.map((msg) => (msg.id === loadingMessage.id ? errorMessage : msg))
        );
      } finally {
        setIsLoading(false);
      }
    },
    [document, generateId]
  );

  const fetchHistory = useCallback(async () => {
    // Load fresh data from localStorage
    loadPersistedData();
    return history;
  }, [history, loadPersistedData]);

  const loadConversation = useCallback((item: HistoryItem) => {
    // Load conversation from localStorage
    const storedChats = localStorageService.getChatHistory();
    const storedChat = storedChats.find(chat => chat.id === item.id);
    
    if (storedChat) {
      // Convert stored messages to ChatMessage format
      const loadedMessages: ChatMessage[] = storedChat.messages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
      
      setMessages(loadedMessages);
      
      // Set document context - but since we don't have the file path anymore,
      // we'll set it to 'ready' state but with a note that the file isn't available
      setDocument({
        id: generateId(), // Generate a new ID for this session
        name: storedChat.documentName,
        size: 0, // We don't have size info in stored data
        uploadedAt: new Date(storedChat.timestamp),
        status: 'ready',
        path: '', // We don't persist the file path for security reasons
        // Add a note that the file isn't available for new questions
      });
      
      // Update recent chats
      localStorageService.addRecentChat(item.id);
      setRecentChats(prev => {
        const filtered = prev.filter(chat => chat.id !== item.id);
        return [item, ...filtered].slice(0, 5);
      });
    } else {
      // Fallback behavior
      setMessages([
        {
          id: generateId(),
          role: 'assistant',
          content: `Loading conversation: ${item.question}`,
          timestamp: new Date(),
        }
      ]);
      
      // Set document context for fallback
      setDocument({
        id: generateId(),
        name: item.documentName,
        size: 0,
        uploadedAt: new Date(),
        status: 'ready',
        path: ''
      });
    }
    
    console.log('Loading conversation:', item);
  }, [generateId]);

  // Quick load function for recent chats
  const quickLoadChat = useCallback((item: HistoryItem) => {
    loadConversation(item);
  }, [loadConversation]);

  return {
    messages,
    document,
    history,
    recentChats,
    isLoading,
    uploadDocument,
    removeDocument,
    sendMessage,
    fetchHistory,
    loadConversation,
    quickLoadChat,
  };
}

// Export utility functions for external use
export { localStorageService };