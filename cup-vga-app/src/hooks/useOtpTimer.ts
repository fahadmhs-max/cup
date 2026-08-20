import { useEffect, useState } from 'react';

const DURATION = 60;

export const useOtpTimer = (initial = DURATION) => {
  const [time, setTime] = useState<number>(initial);

  useEffect(() => {
    if (time === 0) return;

    const interval = setInterval(() => {
      setTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [time]);

  const reset = () => setTime(initial);

  return { time, reset };
};
