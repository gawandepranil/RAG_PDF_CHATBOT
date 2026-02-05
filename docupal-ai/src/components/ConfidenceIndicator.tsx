import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ConfidenceLevel } from '@/types/chat';
import { cn } from '@/lib/utils';

interface ConfidenceIndicatorProps {
  level: ConfidenceLevel;
  showLabel?: boolean;
}

const confidenceConfig = {
  high: {
    icon: ShieldCheck,
    label: 'High confidence',
    description: 'Strong evidence found in document',
    className: 'text-success',
  },
  medium: {
    icon: Shield,
    label: 'Medium confidence',
    description: 'Some relevant information found',
    className: 'text-warning',
  },
  low: {
    icon: ShieldAlert,
    label: 'Low confidence',
    description: 'Limited evidence in document',
    className: 'text-destructive',
  },
};

export function ConfidenceIndicator({ level, showLabel = true }: ConfidenceIndicatorProps) {
  const config = confidenceConfig[level];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-1.5" title={config.description}>
      <Icon className={cn("h-4 w-4", config.className)} />
      {showLabel && (
        <span className={cn("text-xs font-medium", config.className)}>
          {config.label}
        </span>
      )}
    </div>
  );
}
