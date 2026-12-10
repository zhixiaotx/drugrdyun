import { ExternalLink, X } from 'lucide-react';
import type { ResourceItem } from '../types/pharma';
import { getDrivePreviewUrl, isSafeHttpUrl } from '../utils/resourceMatcher';

interface DrivePreviewModalProps {
  item: ResourceItem | null;
  onClose: () => void;
}

export function DrivePreviewModal({ item, onClose }: DrivePreviewModalProps) {
  if (!item) return null;
  const previewEmbedUrl = getDrivePreviewUrl(item);
  if (!previewEmbedUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="文献在线预览"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 pt-[max(0.5rem,env(safe-area-inset-top,0px))] pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] no-print"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-5xl h-[88dvh] sm:h-[85dvh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-blue-700 dark:text-blue-400">
              {item.compendium} · {item.category}
            </div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white truncate">
              {item.name}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSafeHttpUrl(item.url) && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-md"
              >
                新窗口打开
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭预览"
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative">
          <iframe
            src={previewEmbedUrl}
            title={item.name}
            className="w-full h-full border-0"
            allow="autoplay"
          />
        </div>
      </div>
    </div>
  );
}
