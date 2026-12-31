"use client";

import { useEffect, useState } from "react";

export type NoticeContent = { text: string; isError?: boolean; undo?: () => void };

/** A short message about what just happened. It leaves by itself. */
export function useNotice() {
  const [notice, setNotice] = useState<NoticeContent | null>(null);

  useEffect(() => {
    if (!notice) return;
    // Longer when there is something to do about it. Some people read a word a second.
    const timer = setTimeout(() => setNotice(null), notice.undo || notice.isError ? 20_000 : 8_000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Next.js keeps a page alive after someone leaves it. By the next visit its message is old.
  useEffect(() => () => setNotice(null), []);

  return [notice, setNotice] as const;
}

/** The region is always on the page: screen readers announce only changes inside one they know. */
export function Notice({ notice, onClose }: { notice: NoticeContent | null; onClose: () => void }) {
  const undo = notice?.undo;
  return (
    <div role="status">
      {notice && (
        <div className="notice">
          <span>{notice.text}</span>
          {undo && <button type="button" onClick={() => { undo(); onClose(); }}>ফিরিয়ে আনুন</button>}
        </div>
      )}
    </div>
  );
}
