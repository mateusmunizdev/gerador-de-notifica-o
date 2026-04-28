import { useState, useEffect } from "react";

/**
 * Calcula e retorna o tempo decorrido desde `startISO` (string ISO 8601
 * ou formato "YYYY-MM-DD HH:mm"), atualizando a cada segundo.
 *
 * Retorna uma string no formato  "DDd HH:mm:ss"  ou  "HH:mm:ss".
 */
export function useElapsedTime(startISO, endISO) {
  const getElapsed = () => {
    if (!startISO) return "00:00:00";
    const start = new Date(startISO);
    if (isNaN(start)) return "00:00:00";

    const now = endISO ? new Date(endISO) : new Date();
    const diff = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 1000));

    const days    = Math.floor(diff / 86400);
    const hours   = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    const hh = String(hours).padStart(2, "0");
    const mm = String(minutes).padStart(2, "0");
    const ss = String(seconds).padStart(2, "0");

    return days > 0 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
  };

  const [elapsed, setElapsed] = useState(getElapsed);

  useEffect(() => {
    if (!startISO) return;
    if (endISO) {
      setElapsed(getElapsed()); // set once and do not start interval
      return;
    }
    const id = setInterval(() => setElapsed(getElapsed()), 1000);
    return () => clearInterval(id);
  }, [startISO, endISO]);

  return elapsed;
}
