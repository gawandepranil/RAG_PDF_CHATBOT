import { FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { SourceCitation as SourceCitationType } from '@/types/chat';
import { cn } from '@/lib/utils';

interface SourceCitationProps {
  citation: SourceCitationType;
  index: number;
}

export function SourceCitation({ citation, index }: SourceCitationProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getRelevanceColor = (score: number) => {
    if (score >= 0.8) return 'bg-confidence-high';
    if (score >= 0.5) return 'bg-confidence-medium';
    return 'bg-confidence-low';
  };

  return (
    <button
      onClick={() => setIsExpanded(!isExpanded)}
      className="citation-block w-full text-left p-3 transition-all duration-200 hover:bg-citation/80 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-r-lg"
      aria-expanded={isExpanded}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 min-w-0">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-citation-border/30 text-xs font-medium text-citation-text">
            {index + 1}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 shrink-0 text-citation-text/70" />
              <span className="text-xs font-medium text-citation-text">
                Page {citation.pageNumber}
              </span>
              <span className={cn(
                "h-2 w-2 rounded-full",
                getRelevanceColor(citation.relevanceScore)
              )} />
            </div>
            
            <p className={cn(
              "mt-1 text-sm text-citation-text/90 transition-all duration-200",
              isExpanded ? "" : "line-clamp-2"
            )}>
              "{citation.text}"
            </p>
          </div>
        </div>
        
        <span className="shrink-0 text-citation-text/60">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </div>
    </button>
  );
}

interface SourceCitationsListProps {
  citations: SourceCitationType[];
}

export function SourceCitationsList({ citations }: SourceCitationsListProps) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Sources Referenced
      </p>
      <div className="space-y-2">
        {citations.map((citation, index) => (
          <SourceCitation key={citation.id} citation={citation} index={index} />
        ))}
      </div>
    </div>
  );
}
