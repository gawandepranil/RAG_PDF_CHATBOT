import { useState, useMemo } from 'react';
import { History, Search, X, ChevronDown, ChevronRight, Clock, FileText, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { HistoryItem } from '@/types/chat';

interface HistoryPanelProps {
  items: HistoryItem[];
  isOpen: boolean;
  onToggle: () => void;
  onSelectItem: (item: HistoryItem) => void;
  onQuickLoad?: (item: HistoryItem) => void;
  recentItems?: HistoryItem[];
}

export function HistoryPanel({ 
  items, 
  isOpen, 
  onToggle, 
  onSelectItem, 
  onQuickLoad, 
  recentItems = [] 
}: HistoryPanelProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  // Group items by date for better organization
  const groupedItems = useMemo(() => {
    const groups: Record<string, HistoryItem[]> = {};
    
    items.forEach(item => {
      const date = new Date(item.timestamp).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
    });
    
    return groups;
  }, [items]);

  const toggleItemExpansion = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const filteredItems = items.filter(
    item =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.documentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Toggle button when closed */}
      {!isOpen && (
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          className="fixed left-4 top-4 z-50 h-10 w-10 rounded-xl border-border bg-card shadow-soft hover:shadow-medium"
          aria-label="Open history panel"
        >
          <History className="h-5 w-5" />
        </Button>
      )}

      {/* Panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sidebar-border p-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-sidebar-foreground" />
            <h2 className="font-semibold text-sidebar-foreground">Conversations</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label="Close history panel"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>

        {/* Quick Load Section */}
        {recentItems.length > 0 && (
          <div className="border-b border-sidebar-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-sidebar-foreground" />
              <h3 className="text-sm font-medium text-sidebar-foreground">Recent Chats</h3>
            </div>
            <div className="space-y-2">
              {recentItems.slice(0, 3).map(item => (
                <Button
                  key={item.id}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start h-auto py-2 px-3 text-left"
                  onClick={() => onQuickLoad?.(item)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.question}</p>
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {item.documentName}
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="border-b border-sidebar-border p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-sidebar-input border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* History list with collapsible threads */}
        <ScrollArea className="flex-1 p-2">
          {Object.keys(groupedItems).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sidebar-accent">
                <History className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm font-medium text-sidebar-foreground">
                {searchQuery ? 'No results found' : 'No conversations yet'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {searchQuery
                  ? 'Try a different search term'
                  : 'Your chats will appear here'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedItems).map(([date, dateItems]) => {
                const filteredDateItems = dateItems.filter(
                  item =>
                    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    item.documentName.toLowerCase().includes(searchQuery.toLowerCase())
                );
                
                if (filteredDateItems.length === 0) return null;
                
                return (
                  <div key={date} className="space-y-2">
                    <h3 className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {date}
                    </h3>
                    {filteredDateItems.map((item) => (
                      <div key={item.id} className="rounded-lg border border-sidebar-border bg-sidebar">
                        <button
                          onClick={() => toggleItemExpansion(item.id)}
                          className="flex w-full items-center justify-between p-3 text-left transition-colors hover:bg-sidebar-accent"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sidebar-accent">
                              <FileText className="h-4 w-4 text-sidebar-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="truncate text-sm font-medium text-sidebar-foreground">
                                {item.question}
                              </h4>
                              <p className="truncate text-xs text-muted-foreground mt-1">
                                {item.documentName}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                            {expandedItems.has(item.id) ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </button>
                        
                        {expandedItems.has(item.id) && (
                          <div className="border-t border-sidebar-border p-3 bg-sidebar-accent/30">
                            <div className="space-y-3">
                              <div>
                                <p className="text-xs font-medium text-sidebar-foreground mb-1">Last Message:</p>
                                <p className="text-sm text-muted-foreground">{item.question}</p>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => onSelectItem(item)}
                                  className="flex-1"
                                >
                                  Continue Chat
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    // Implement delete functionality
                                    console.log('Delete chat:', item.id);
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </aside>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/10 backdrop-blur-sm md:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}
    </>
  );
}