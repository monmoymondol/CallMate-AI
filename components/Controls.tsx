
import React from 'react';
import { CallState } from '../types';
import { Icon } from './Icon';

interface ControlsProps {
  callState: CallState;
  isMicOn: boolean;
  isCameraOn: boolean;
  onStart: () => void;
  onEnd: () => void;
  toggleMic: () => void;
  toggleCamera: () => void;
}

const ControlButton: React.FC<React.PropsWithChildren<{ onClick?: () => void; className?: string; disabled?: boolean }>> = ({ onClick, className, children, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`p-3 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

export const Controls: React.FC<ControlsProps> = ({ callState, isMicOn, isCameraOn, onStart, onEnd, toggleMic, toggleCamera }) => {
  const isCallActive = callState === CallState.ACTIVE || callState === CallState.CONNECTING;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-auto bg-slate-800/70 backdrop-blur-sm rounded-full p-2 flex items-center justify-center gap-3 shadow-2xl">
      {isCallActive ? (
        <>
          <ControlButton
            onClick={toggleMic}
            className={isMicOn ? 'bg-slate-700 hover:bg-slate-600 focus:ring-slate-500' : 'bg-red-600 hover:bg-red-500 focus:ring-red-400'}
          >
            <Icon icon={isMicOn ? 'mic' : 'mic-off'} />
          </ControlButton>
          <ControlButton
            onClick={toggleCamera}
            className={isCameraOn ? 'bg-slate-700 hover:bg-slate-600 focus:ring-slate-500' : 'bg-red-600 hover:bg-red-500 focus:ring-red-400'}
          >
            <Icon icon={isCameraOn ? 'video' : 'video-off'} />
          </ControlButton>
          <ControlButton
            onClick={onEnd}
            className="bg-red-600 hover:bg-red-500 focus:ring-red-400"
          >
            <Icon icon="phone-off" />
          </ControlButton>
        </>
      ) : (
        <ControlButton
          onClick={onStart}
          disabled={callState === CallState.CONNECTING}
          className="bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-400 flex items-center gap-2 px-5"
        >
          {callState === CallState.CONNECTING ? (
            <>
              <Icon icon="loading" className="w-5 h-5" />
              <span>Connecting...</span>
            </>
          ) : (
             <>
              <Icon icon="start" className="w-5 h-5" />
              <span>Start Assistant</span>
            </>
          )}
        </ControlButton>
      )}
    </div>
  );
};
