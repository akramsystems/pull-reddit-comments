import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 dark:bg-gray-900">
      <img
        className="mx-auto w-1/3 max-w-[120px] object-contain"
        src="/snoo.png"
        alt="Snoo"
      />
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          r/shopify Comment Puller
        </h1>
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">
          Open the expanded view.
        </p>
      </div>
      <div className="mt-5 flex items-center justify-center">
        <button
          className="flex h-10 w-auto cursor-pointer items-center justify-center rounded-full bg-[#d93900] px-4 text-white transition-colors hover:bg-[#c23300] dark:bg-orange-600 dark:hover:bg-orange-700"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          Open Puller
        </button>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
