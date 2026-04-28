import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

let isStarted = false;

export async function startWorker() {
  if (isStarted) {
    return;
  }

  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: true,
  });

  isStarted = true;
}
