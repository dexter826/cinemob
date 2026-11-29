import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './app';
import { ThemeProvider } from '@/app/providers/theme-provider';
import { ErrorBoundary } from '@/shared/components/feedback/error-boundary';
import { registerSW } from 'virtual:pwa-register';
import useToastStore from '@/shared/stores/toast-store';
import { MESSAGES } from '@/constants/messages';

console.log(`CineMOB ${__APP_VERSION__} (${__BUILD_COMMIT__}, ${__BUILD_TIME__})`);

let updateSW: (() => Promise<void>) | undefined;
// Thời lượng dài để toast cập nhật không tự tắt; người dùng tự bấm "Tải lại" hoặc đóng.
const UPDATE_PROMPT_DURATION_MS = 24 * 60 * 60 * 1000;
if ('serviceWorker' in navigator) {
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh: () => {
      useToastStore
        .getState()
        .showToast(MESSAGES.APP.UPDATE_READY, 'info', UPDATE_PROMPT_DURATION_MS, {
          label: MESSAGES.APP.UPDATE_ACTION,
          onAction: () => void updateSW?.(),
        });
    },
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
