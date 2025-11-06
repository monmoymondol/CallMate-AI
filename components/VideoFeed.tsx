
import React, { useEffect, useRef } from 'react';

interface VideoFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraOn: boolean;
}

export const VideoFeed: React.FC<VideoFeedProps> = ({ videoRef, isCameraOn }) => {
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      if (isCameraOn && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          streamRef.current = stream;
        } catch (error) {
          console.error("Error accessing camera:", error);
        }
      }
    };

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        streamRef.current = null;
      }
    };

    if (isCameraOn) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isCameraOn, videoRef]);

  return (
    <div className="relative w-full h-full bg-slate-800 rounded-2xl overflow-hidden shadow-lg">
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]"></video>
      {!isCameraOn && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-800/80">
          <div className="text-center text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M12 18.75H4.5A2.25 2.25 0 0 1 2.25 16.5V7.5A2.25 2.25 0 0 1 4.5 5.25H9m6.75 0-2.25-2.25m0 0L9 5.25m3 3-3-3m3 3l-3-3" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m3 3 18 18" />
            </svg>
            <p className="mt-2">Camera is off</p>
          </div>
        </div>
      )}
    </div>
  );
};
