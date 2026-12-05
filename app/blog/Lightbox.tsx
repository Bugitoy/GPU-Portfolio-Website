'use client';

import { useEffect, useRef, useState } from 'react';

// Opens a post's screenshots in a modal instead of a new tab. Screenshot links stay plain links (so they still
// work without JavaScript, and middle-click still opens a tab); this catches ordinary clicks on any
// a[data-lightbox] in the post and shows that image in a <dialog>. ← / → step through the post's screenshots.
export default function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<HTMLAnchorElement[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-lightbox]');
      if (!link) return;
      e.preventDefault();
      const all = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]'));
      setItems(all);
      setIndex(all.indexOf(link));
      dialog.current?.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const step = (d: number) => setIndex((i) => (i + d + items.length) % items.length);
  const current = items[index];
  const img = current?.querySelector('img');
  const many = items.length > 1;

  return (
    <dialog
      ref={dialog}
      className="blog-lightbox"
      aria-label="Screenshot"
      // a click on the backdrop (the dialog itself, outside the figure) closes it
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
    >
      {current && (
        <figure>
          <img src={current.href} alt={img?.alt ?? ''} />
          <figcaption>
            {img?.alt}
            {many && (
              <span>
                {index + 1} / {items.length}
              </span>
            )}
          </figcaption>
        </figure>
      )}
      <form method="dialog">
        <button className="blog-lightbox-close" aria-label="Close">
          ×
        </button>
      </form>
      {many && (
        <>
          <button className="blog-lightbox-prev" aria-label="Previous screenshot" onClick={() => step(-1)}>
            ←
          </button>
          <button className="blog-lightbox-next" aria-label="Next screenshot" onClick={() => step(1)}>
            →
          </button>
        </>
      )}
    </dialog>
  );
}
