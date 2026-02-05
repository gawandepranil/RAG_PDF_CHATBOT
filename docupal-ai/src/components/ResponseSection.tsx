import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ResponseSection as ResponseSectionType } from '@/types/chat';
import { cn } from '@/lib/utils';

interface ResponseSectionProps {
  section: ResponseSectionType;
  defaultCollapsed?: boolean;
}

export function ResponseSection({ section, defaultCollapsed = false }: ResponseSectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const renderContent = () => {
    switch (section.type) {
      case 'list':
        return (
          <ul className="space-y-2 pl-4">
            {section.content.split('\n').map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                <span className="flex-1">{item}</span>
              </li>
            ))}
          </ul>
        );

      case 'numbered-list':
        return (
          <ol className="space-y-3 pl-1">
            {section.content.split('\n').map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary mt-0.5">
                  {i + 1}
                </span>
                <span className="flex-1 pt-0.5">{item}</span>
              </li>
            ))}
          </ol>
        );

      case 'quote':
        return (
          <blockquote className="citation-block pl-4 py-2 italic text-sm">
            "{section.content}"
          </blockquote>
        );

      case 'code':
        return (
          <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
            <code>{section.content}</code>
          </pre>
        );

      default:
        return <p className="text-sm leading-relaxed">{section.content}</p>;
    }
  };

  return (
    <div className="rounded-lg border border-border/50 bg-card/50">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex w-full items-center justify-between gap-2 p-3 text-left hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-expanded={!isCollapsed}
      >
        <h4 className="font-medium text-sm text-foreground">{section.title}</h4>
        {isCollapsed ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      
      <div
        className={cn(
          "transition-all duration-200",
          isCollapsed ? "max-h-0 overflow-hidden" : "max-h-none"
        )}
      >
        <div className="p-3 pt-0 text-foreground/90">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
