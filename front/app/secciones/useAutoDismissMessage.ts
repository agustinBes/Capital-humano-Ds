"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MESSAGE_DURATION_MS = 20_000;

export function useAutoDismissMessage(): [
  string | null,
  (message: string | null) => void,
] {
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimeoutIfNeeded = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const setTimedMessage = useCallback(
    (nextMessage: string | null) => {
      clearTimeoutIfNeeded();
      setMessage(nextMessage);

      if (nextMessage !== null) {
        timeoutRef.current = setTimeout(() => {
          timeoutRef.current = null;
          setMessage(null);
        }, MESSAGE_DURATION_MS);
      }
    },
    [clearTimeoutIfNeeded]
  );

  useEffect(() => () => clearTimeoutIfNeeded(), [clearTimeoutIfNeeded]);

  return [message, setTimedMessage];
}
