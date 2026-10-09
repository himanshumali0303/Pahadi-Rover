import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Transient success message shown after a mutation. Returns [message, show]
 * where show(text) displays it and hides it after `duration` ms.
 */
export function useFlash(duration = 4000) {
  const [message, setMessage] = useState("");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const show = useCallback(
    (text) => {
      clearTimeout(timerRef.current);
      setMessage(text);
      timerRef.current = setTimeout(() => setMessage(""), duration);
    },
    [duration]
  );

  return [message, show];
}