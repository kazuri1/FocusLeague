import { useEffect, useState } from 'react';

const ROTATE_MS = 30_000;

const NATURE_IMAGES = [
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2560&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2560&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=2560&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=2560&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?q=80&w=2560&auto=format&fit=crop',
];

export function Background() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(
      () => setCurrent((index) => (index + 1) % NATURE_IMAGES.length),
      ROTATE_MS,
    );
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {NATURE_IMAGES.map((url, index) => (
        <div
          key={url}
          className="background-image"
          style={{ backgroundImage: `url(${url})`, opacity: index === current ? 1 : 0 }}
        />
      ))}
      <div className="background-overlay" />
    </>
  );
}
