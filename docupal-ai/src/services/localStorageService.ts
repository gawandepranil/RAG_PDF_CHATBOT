// Local Storage Service for Chat History Persistence

const STORAGE_KEYS = {
  CHAT_HISTORY: 'docupal-ai-chat-history',
  RECENT_CHATS: 'docupal-ai-recent-chats',
  SETTINGS: 'docupal-ai-settings'
} as const;

const MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB limit

interface StoredChat {
  id: string;
  question: string;
  documentName: string;
  timestamp: Date;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
}

interface ChatSettings {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  autoSave: boolean;
}

class LocalStorageService {
  private checkStorageQuota(): boolean {
    try {
      const usedSpace = JSON.stringify(localStorage).length;
      return usedSpace < MAX_STORAGE_SIZE;
    } catch (error) {
      console.warn('Storage quota check failed:', error);
      return false;
    }
  }

  private compressData<T>(data: T): string {
    try {
      return JSON.stringify(data);
    } catch (error) {
      console.error('Data compression failed:', error);
      return '';
    }
  }

  private decompressData<T>(data: string): T | null {
    try {
      return JSON.parse(data) as T;
    } catch (error) {
      console.error('Data decompression failed:', error);
      return null;
    }
  }

  // Chat History Methods
  saveChatHistory(chats: StoredChat[]): boolean {
    if (!this.checkStorageQuota()) {
      console.warn('Storage quota exceeded');
      return false;
    }

    try {
      const compressed = this.compressData(chats);
      if (compressed) {
        localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, compressed);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to save chat history:', error);
      return false;
    }
  }

  getChatHistory(): StoredChat[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      if (stored) {
        const decompressed = this.decompressData<StoredChat[]>(stored);
        return decompressed || [];
      }
      return [];
    } catch (error) {
      console.error('Failed to retrieve chat history:', error);
      return [];
    }
  }

  addChatToHistory(chat: StoredChat): boolean {
    const history = this.getChatHistory();
    
    // Remove existing chat with same ID if it exists
    const filteredHistory = history.filter(c => c.id !== chat.id);
    
    // Add new chat to beginning of array
    const updatedHistory = [chat, ...filteredHistory];
    
    // Limit to 100 most recent chats to prevent storage bloat
    const limitedHistory = updatedHistory.slice(0, 100);
    
    return this.saveChatHistory(limitedHistory);
  }

  removeChatFromHistory(chatId: string): boolean {
    const history = this.getChatHistory();
    const filteredHistory = history.filter(chat => chat.id !== chatId);
    return this.saveChatHistory(filteredHistory);
  }

  clearChatHistory(): boolean {
    try {
      localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
      return true;
    } catch (error) {
      console.error('Failed to clear chat history:', error);
      return false;
    }
  }

  // Recent Chats Methods
  saveRecentChats(chatIds: string[]): boolean {
    if (!this.checkStorageQuota()) {
      console.warn('Storage quota exceeded');
      return false;
    }

    try {
      const compressed = this.compressData(chatIds);
      if (compressed) {
        localStorage.setItem(STORAGE_KEYS.RECENT_CHATS, compressed);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to save recent chats:', error);
      return false;
    }
  }

  getRecentChats(): string[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.RECENT_CHATS);
      if (stored) {
        const decompressed = this.decompressData<string[]>(stored);
        return decompressed || [];
      }
      return [];
    } catch (error) {
      console.error('Failed to retrieve recent chats:', error);
      return [];
    }
  }

  addRecentChat(chatId: string): boolean {
    const recent = this.getRecentChats();
    
    // Remove if already exists
    const filtered = recent.filter(id => id !== chatId);
    
    // Add to beginning (most recent)
    const updated = [chatId, ...filtered];
    
    // Limit to 10 most recent
    const limited = updated.slice(0, 10);
    
    return this.saveRecentChats(limited);
  }

  // Settings Methods
  saveSettings(settings: Partial<ChatSettings>): boolean {
    if (!this.checkStorageQuota()) {
      console.warn('Storage quota exceeded');
      return false;
    }

    try {
      const currentSettings = this.getSettings();
      const mergedSettings = { ...currentSettings, ...settings };
      const compressed = this.compressData(mergedSettings);
      
      if (compressed) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, compressed);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  }

  getSettings(): ChatSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) {
        const decompressed = this.decompressData<ChatSettings>(stored);
        return decompressed || {
          theme: 'system',
          sidebarCollapsed: false,
          autoSave: true
        };
      }
      
      // Return default settings
      return {
        theme: 'system',
        sidebarCollapsed: false,
        autoSave: true
      };
    } catch (error) {
      console.error('Failed to retrieve settings:', error);
      return {
        theme: 'system',
        sidebarCollapsed: false,
        autoSave: true
      };
    }
  }

  // Utility Methods
  getStorageUsage(): { used: number; total: number; percentage: number } {
    try {
      const used = JSON.stringify(localStorage).length;
      return {
        used,
        total: MAX_STORAGE_SIZE,
        percentage: Math.round((used / MAX_STORAGE_SIZE) * 100)
      };
    } catch (error) {
      console.error('Failed to calculate storage usage:', error);
      return { used: 0, total: MAX_STORAGE_SIZE, percentage: 0 };
    }
  }

  clearAllData(): boolean {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (error) {
      console.error('Failed to clear all data:', error);
      return false;
    }
  }

  // Migration method for existing data
  migrateOldData(): boolean {
    try {
      // Check if old format exists and convert
      const oldHistory = localStorage.getItem('chat-history');
      if (oldHistory) {
        const parsed = JSON.parse(oldHistory);
        if (Array.isArray(parsed)) {
          this.saveChatHistory(parsed);
          localStorage.removeItem('chat-history');
        }
      }
      return true;
    } catch (error) {
      console.error('Migration failed:', error);
      return false;
    }
  }
}

export const localStorageService = new LocalStorageService();