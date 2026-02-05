import { useCallback, useState } from 'react';
import { FileText, Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import type { PDFDocument } from '@/types/chat';
import { cn } from '@/lib/utils';

interface PDFUploadZoneProps {
  pdfDocument: PDFDocument | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export function PDFUploadZone({ pdfDocument, onUpload, onRemove }: PDFUploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    console.log('File dropped');
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      console.log('Dropped file:', file.name, file.type, file.size);
      // Check if it's a PDF by extension or MIME type
      const isPdf = file.type === 'application/pdf' || 
                    file.name.toLowerCase().endsWith('.pdf');
      
      if (isPdf) {
        console.log('Uploading dropped PDF file');
        onUpload(file);
      } else {
        // Show error or handle non-PDF files
        console.warn('Only PDF files are accepted. File type:', file.type);
      }
    }
  }, [onUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input changed');
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      console.log('File selected:', file.name, file.type, file.size);
      // Check if it's a PDF by extension or MIME type
      const isPdf = file.type === 'application/pdf' || 
                    file.name.toLowerCase().endsWith('.pdf');
      
      if (isPdf) {
        console.log('Uploading PDF file');
        onUpload(file);
      } else {
        // Show error or handle non-PDF files
        console.warn('Only PDF files are accepted. File type:', file.type);
      }
    }
    // Reset input to allow uploading the same file again
    e.target.value = '';
  }, [onUpload]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (pdfDocument) {
    return (
      <div className="animate-fade-in rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="flex items-start gap-4">
          <div className={cn(
            "flex h-12 w-12 items-center justify-center rounded-lg",
            pdfDocument.status === 'ready' ? 'bg-secondary' : 'bg-muted'
          )}>
            <FileText className={cn(
              "h-6 w-6",
              pdfDocument.status === 'ready' ? 'text-secondary-foreground' : 'text-muted-foreground'
            )} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{pdfDocument.name}</p>
                <p className="text-sm text-muted-foreground">{formatFileSize(pdfDocument.size)}</p>
              </div>
              
              {pdfDocument.status === 'ready' && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={onRemove}
                  aria-label="Remove document"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {pdfDocument.status === 'uploading' && (
              <div className="mt-3 space-y-2">
                <Progress value={pdfDocument.progress || 0} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  Uploading... {pdfDocument.progress}%
                </p>
              </div>
            )}

            {pdfDocument.status === 'processing' && (
              <div className="mt-3 flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-xs text-muted-foreground">Processing document...</p>
              </div>
            )}

            {pdfDocument.status === 'ready' && (
              <div className="mt-2 flex items-center gap-1.5 text-success">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Ready to answer questions</span>
              </div>
            )}

            {pdfDocument.status === 'error' && (
              <div className="mt-2 flex items-center gap-1.5 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">Failed to process document</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "upload-zone rounded-xl p-8 text-center transition-all duration-200 cursor-pointer",
        isDragActive && "upload-zone-active"
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => {
        // Trigger click on the hidden input
        const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
        if (fileInput) {
          fileInput.click();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Upload PDF document"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // Trigger click on the hidden input
          const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
          if (fileInput) {
            fileInput.click();
          }
        }
      }}
    >
      <input
        id="pdf-upload"
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={handleFileInput}
        // Ensure the input is positioned properly
        style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={cn(
          "flex h-16 w-16 items-center justify-center rounded-2xl transition-colors duration-200",
          isDragActive ? "bg-primary/10" : "bg-muted"
        )}>
          <Upload className={cn(
            "h-8 w-8 transition-colors duration-200",
            isDragActive ? "text-primary" : "text-muted-foreground"
          )} />
        </div>
        
        <div>
          <p className="font-medium text-foreground">
            {isDragActive ? 'Drop your PDF here' : 'Drag & drop a PDF'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse from your computer
          </p>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>PDF files up to 50MB</span>
        </div>
      </div>
    </div>
  );
}
