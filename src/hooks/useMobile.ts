import { useSyncExternalStore } from 'react';

const query = '(max-width: 768px)';

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

export const useMobile = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
