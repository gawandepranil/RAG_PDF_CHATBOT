import { MessageSquare, FileText, Sparkles, Shield } from 'lucide-react';

export function EmptyState() {
  const features = [
    {
      icon: FileText,
      title: 'Upload any PDF',
      description: 'Drop your document and start asking questions',
    },
    {
      icon: MessageSquare,
      title: 'Natural conversation',
      description: 'Ask questions in plain language',
    },
    {
      icon: Sparkles,
      title: 'Smart citations',
      description: 'See exactly where answers come from',
    },
    {
      icon: Shield,
      title: 'Confidence ratings',
      description: 'Know how reliable each answer is',
    },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
        <MessageSquare className="h-10 w-10 text-primary" />
      </div>

      <h2 className="text-2xl font-semibold text-foreground">
        Your Research Assistant
      </h2>
      <p className="mt-2 max-w-md text-center text-muted-foreground">
        Upload a PDF document and ask any question. I'll find the answers and show you exactly where they come from.
      </p>

      <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-soft"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <feature.icon className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{feature.title}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
