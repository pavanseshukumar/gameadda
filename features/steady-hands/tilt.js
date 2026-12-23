"use client";

/**
 * iOS asks before sharing the tilt sensor, and only from a tap. Call this from
 * the Go button; elsewhere it resolves straight away.
 */
export async function askForTilt() {
  const D = typeof window !== "undefined" ? window.DeviceOrientationEvent : undefined;
  if (typeof D?.requestPermission !== "function") return true;
  try {
    return (await D.requestPermission()) === "granted";
  } catch {
    return false;
  }
}
