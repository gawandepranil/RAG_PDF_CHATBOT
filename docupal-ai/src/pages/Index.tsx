import { useState, useRef, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import { PDFUploadZone } from '@/components/PDFUploadZone';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { HistoryPanel } from '@/components/HistoryPanel';
import { EmptyState } from '@/components/EmptyState';
import { useChat } from '@/hooks/useChat';
import { cn } from '@/lib/utils';

const Index = () => {
  const {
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
  } = useChat();

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const isReady = document?.status === 'ready';
  const hasMessages = messages.length > 0;

  return (
    <div className="flex min-h-screen bg-background">
      {/* History Panel */}
      <HistoryPanel
        items={history}
        recentItems={recentChats}
        isOpen={isHistoryOpen}
        onToggle={() => setIsHistoryOpen(!isHistoryOpen)}
        onSelectItem={loadConversation}
        onQuickLoad={quickLoadChat}
      />

      {/* Main Content */}
      <main
        className={cn(
          "flex flex-1 flex-col transition-all duration-300",
          isHistoryOpen && "md:ml-80"
        )}
      >
        {/* Header */}
        <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">PDF Assistant</h1>
                <p className="text-xs text-muted-foreground">
                  Your intelligent document companion
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {document && (
                <div className="hidden items-center gap-2 rounded-full bg-secondary px-3 py-1.5 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                  <span className="text-xs font-medium text-secondary-foreground truncate max-w-[150px]">
                    {document.name}
                  </span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6">
            {/* Upload Zone */}
            <div className="mb-6">
              <PDFUploadZone
                pdfDocument={document}
                onUpload={uploadDocument}
                onRemove={removeDocument}
              />
            </div>

            {/* Chat Area */}
            <div className="flex flex-1 flex-col">
              {!hasMessages && isReady && <EmptyState />}

              {hasMessages && (
                <div className="flex-1 space-y-6 pb-4">
                  {messages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}

              {!isReady && !document && (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-center text-muted-foreground">
                    Upload a PDF to start asking questions
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="sticky bottom-0 border-t border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto max-w-4xl px-4 py-4">
            <ChatInput
              onSubmit={sendMessage}
              disabled={!isReady}
              isLoading={isLoading}
              placeholder={
                isReady
                  ? "Ask a question about your document..."
                  : "Upload a PDF to start asking questions"
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
