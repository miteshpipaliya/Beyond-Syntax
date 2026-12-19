"use client";
import { useProgress } from "@react-three/drei";
export function LoadingCity() {
  const { progress } = useProgress();
  return <div className="rpFallback" role="status">Loading harbor · {Math.round(progress)}%</div>;
}
