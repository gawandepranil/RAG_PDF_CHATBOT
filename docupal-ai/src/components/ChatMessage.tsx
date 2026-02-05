import { User, Bot, AlertTriangle } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types/chat';
import { SourceCitationsList } from './SourceCitation';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { ResponseSection } from './ResponseSection';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1">
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-typing-dot-1" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-typing-dot-2" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-typing-dot-3" />
    </div>
  );
}

function MessageSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-4 w-3/4 rounded bg-muted" />
      <div className="h-4 w-full rounded bg-muted" />
      <div className="h-4 w-2/3 rounded bg-muted" />
    </div>
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(message.timestamp);

  return (
    <div
      className={cn(
        "flex gap-3 animate-fade-in",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-primary" : "bg-secondary"
        )}
      >
        {isUser ? (
          <User className="h-4 w-4 text-primary-foreground" />
        ) : (
          <Bot className="h-4 w-4 text-secondary-foreground" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "flex max-w-[80%] flex-col gap-1",
          isUser ? "items-end" : "items-start"
        )}
      >
        <div
          className={cn(
            "px-4 py-3 shadow-soft",
            isUser ? "chat-bubble-user" : "chat-bubble-ai"
          )}
        >
          {message.isLoading ? (
            <div className="py-1">
              <TypingIndicator />
            </div>
          ) : (
            <>
              {/* Document prefix for AI responses */}
              {!isUser && !message.isNotFound && (
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  According to the document:
                </p>
              )}

              {/* Not found indicator */}
              {message.isNotFound && (
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-warning-foreground">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  <span className="text-sm font-medium">
                    Information not found in document
                  </span>
                </div>
              )}

              {/* Main content */}
              <div className="text-sm leading-relaxed">
                {message.content}
              </div>

              {/* Response sections */}
              {message.sections && message.sections.length > 0 && (
                <div className="mt-4 space-y-2">
                  {message.sections.map((section) => (
                    <ResponseSection key={section.id} section={section} />
                  ))}
                </div>
              )}

              {/* Confidence indicator */}
              {!isUser && message.confidence && (
                <div className="mt-3 pt-3 border-t border-border/50">
                  <ConfidenceIndicator level={message.confidence} />
                </div>
              )}
            </>
          )}
        </div>

        {/* Citations (outside bubble for better readability) */}
        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="w-full mt-2">
            <SourceCitationsList citations={message.citations} />
          </div>
        )}

        {/* Timestamp */}
        <span className="text-xs text-muted-foreground px-1">{formattedTime}</span>
      </div>
    </div>
  );
}
