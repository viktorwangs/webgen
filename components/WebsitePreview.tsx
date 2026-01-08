import React, { useRef, useEffect } from 'react';

interface WebsitePreviewProps {
  htmlCode: string;
}

const WebsitePreview: React.FC<WebsitePreviewProps> = ({ htmlCode }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(htmlCode);
        doc.close();
      }
    }
  }, [htmlCode]);

  return (
    <div className="w-full h-full bg-white dark:bg-slate-900 rounded-lg shadow-lg overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex items-center space-x-2 transition-colors duration-200">
        <div className="flex space-x-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-amber-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
        </div>
        <div className="flex-1 text-center">
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-3 py-1 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-200">
            preview.html
          </span>
        </div>
      </div>
      <iframe
        ref={iframeRef}
        className="w-full h-[600px] bg-white"
        title="Website Preview"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};

export default WebsitePreview;