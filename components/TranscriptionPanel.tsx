
import React, { useRef, useEffect } from 'react';
import { TranscriptionEntry } from '../types';

interface TranscriptionPanelProps {
  transcripts: TranscriptionEntry[];
}

export const TranscriptionPanel: React.FC<TranscriptionPanelProps> = ({ transcripts }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto p-4 space-y-4">
      {transcripts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5l.415-.207a.75.75 0 011.085.67V10.5m0 0h6m-6 0a.75.75 0 00.75.75h4.5a.75.75 0 00.75-.75V8.25a.75.75 0 00-.75-.75h-4.5a.75.75 0 00-.75.75v2.25m0 0A2.25 2.25 0 006 12.75v4.5a2.25 2.25 0 002.25 2.25h3.75a2.25 2.25 0 002.25-2.25v-4.5A2.25 2.25 0 0012 10.5h-1.5m-3 0v-3.75a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V7.5" />
            </svg>
            <h3 className="text-lg font-semibold">Live Captions will appear here</h3>
            <p className="text-sm">Start the assistant to see real-time transcription and translation.</p>
        </div>
      ) : (
        transcripts.map((entry) => (
          <div key={entry.id} className={`flex flex-col ${entry.speaker === 'user' ? 'items-start' : 'items-end'}`}>
            <div className={`p-3 rounded-lg max-w-lg ${entry.speaker === 'user' ? 'bg-slate-700' : 'bg-indigo-600'} ${entry.isFinal ? 'opacity-100' : 'opacity-60'}`}>
              <p className="text-white">{entry.text}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
