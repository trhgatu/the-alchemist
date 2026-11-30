import { useEffect, useState, useRef } from "react";
import { useProgress } from "@react-three/drei";

export function useProgressLoader(onDone: () => void) {
  const { progress } = useProgress();
  const [count, setCount] = useState(0);

  const countRef = useRef(0);
  const progressRef = useRef(progress);
  const simulatedProgressRef = useRef(0);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let raf = 0;

    const animate = () => {
      if (doneRef.current) return;

      simulatedProgressRef.current += (100 - simulatedProgressRef.current) * 0.05;
      if (simulatedProgressRef.current > 99.5) simulatedProgressRef.current = 100;

      const targetProgress = Math.max(progressRef.current, simulatedProgressRef.current);
      const next = countRef.current + (targetProgress - countRef.current) * 0.1;

      if (next >= 99.5) {
        countRef.current = 100;
        doneRef.current = true;
        setCount(100);
        onDoneRef.current();
        return;
      }

      countRef.current = next;
      setCount(next);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  return Math.floor(count);
}
