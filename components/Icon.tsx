
import React from 'react';

interface IconProps {
  icon: 'mic' | 'mic-off' | 'video' | 'video-off' | 'phone-off' | 'start' | 'loading' | 'wand';
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ icon, className = 'w-6 h-6' }) => {
  const icons = {
    mic: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 0v-1.5a6 6 0 0 0-12 0v1.5m12 0v-1.5a6 6 0 0 0-12 0v1.5m6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v-1.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.25a3 3 0 0 1-3-3v-1.5a3 3 0 0 1 6 0v1.5a3 3 0 0 1-3 3Z" />
      </svg>
    ),
    'mic-off': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l-2.25 2.25M19.5 12l2.25-2.25M12.75 15v3.75m0-10.5V4.5a3.75 3.75 0 1 0-7.5 0v3.75m.75 11.25 3.75-3.75m-3.75 3.75L9 18.75l-3.75 3.75M9 15.75l-3.75 3.75M9 15.75l3.75 3.75M4.5 12v-3.75a3.75 3.75 0 1 1 7.5 0v3.75" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5.75.75c.983.983 2.564.983 3.547 0L12 17.25m-4.5-7.5 4.5-4.5m-4.5 4.5 4.5 4.5" />
      </svg>
    ),
    video: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
      </svg>
    ),
    'video-off': (
       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M12 18.75H4.5A2.25 2.25 0 0 1 2.25 16.5V7.5A2.25 2.25 0 0 1 4.5 5.25H9m6.75 0-2.25-2.25m0 0L9 5.25m3 3-3-3m3 3l-3-3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m3 3 18 18" />
      </svg>
    ),
    'phone-off': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75a16.5 16.5 0 0 0-11.232 4.013M19.5 6.75a10.5 10.5 0 0 0-6.232-2.013m-4.508 1.959A10.5 10.5 0 0 0 3 10.5c0 1.63.35 3.18.966 4.595m13.434-2.256a16.5 16.5 0 0 1-4.013 11.232M3 10.5a16.5 16.5 0 0 1 11.232-4.013" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m3 3 18 18" />
      </svg>
    ),
    start: (
       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
      </svg>
    ),
    loading: (
      <svg className={`${className} animate-spin`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    ),
    wand: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.038-.502.069-.756.099M9.75 3.104c.249.038.498.069.744.099M12 21v-5.714a2.25 2.25 0 0 0-.659-1.591L7.5 10.5M12 21c.251-.038.502-.069.756-.099M12 21c-.249-.038-.498-.069-.744-.099M14.25 3.104v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.038.502.069.756.099M14.25 3.104c-.249.038-.498.069-.744-.099" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6-2.25v2.25m-12 0v2.25" />
      </svg>
    )
  };

  return icons[icon] || null;
};
