
import React from 'react';
import { CallState } from '../types';
import { Icon } from './Icon';

interface SummaryPanelProps {
  callState: CallState;
  summaryData: { summary: string, followUps: string } | null;
  isGeneratingSummary: boolean;
  onGenerate: () => void;
}

// A simple markdown-to-HTML parser
const SimpleMarkdown: React.FC<{ content: string }> = ({ content }) => {
  const parsedContent = content
    .split('\n')
    .map((line, index) => {
      if (line.startsWith('* ')) {
        return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
      }
       if (line.startsWith('### ')) {
        return <h3 key={index} className="text-lg font-semibold mt-4 mb-2">{line.substring(4)}</h3>;
      }
      return <p key={index}>{line}</p>;
    })
    .reduce((acc, el, index) => {
      // Group list items into a <ul>
      if (el.type === 'li') {
        if (index > 0 && acc[acc.length - 1].type === 'ul') {
          (acc[acc.length - 1].props.children as React.ReactNode[]).push(el);
        } else {
          acc.push(<ul key={`ul-${index}`} className="space-y-1">{[el]}</ul>);
        }
      } else {
        acc.push(el);
      }
      return acc;
    }, [] as React.ReactElement[]);

  return <div className="space-y-2">{parsedContent}</div>;
};


export const SummaryPanel: React.FC<SummaryPanelProps> = ({ callState, summaryData, isGeneratingSummary, onGenerate }) => {
  const showGenerateButton = callState === CallState.ENDED && !summaryData && !isGeneratingSummary;
  const showInitialMessage = callState !== CallState.ENDED;

  return (
    <div className="h-full overflow-y-auto p-6">
      {showInitialMessage && (
         <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
            <h3 className="text-lg font-semibold">Summary & Actions</h3>
            <p className="text-sm">After the call ends, you can generate a summary and suggested follow-ups here.</p>
        </div>
      )}

      {showGenerateButton && (
        <div className="flex flex-col items-center justify-center h-full">
            <button
                onClick={onGenerate}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors duration-200"
            >
                <Icon icon="wand" />
                Generate Summary & Actions
            </button>
        </div>
      )}
      
      {isGeneratingSummary && (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Icon icon="loading" className="w-12 h-12 mb-4" />
            <p className="text-lg">Generating insights...</p>
        </div>
      )}

      {summaryData && (
        <div className="prose prose-invert prose-p:text-slate-300 prose-li:text-slate-300 prose-headings:text-white space-y-6">
            <div>
                <h3 className="text-xl font-bold border-b border-slate-700 pb-2 mb-3">Call Summary</h3>
                <SimpleMarkdown content={summaryData.summary} />
            </div>
             <div>
                <h3 className="text-xl font-bold border-b border-slate-700 pb-2 mb-3">Possible Follow-Ups</h3>
                <SimpleMarkdown content={summaryData.followUps} />
            </div>
        </div>
      )}
    </div>
  );
};
