"use client";

import { useEffect } from "react";

export type FormErrorFields = Record<string, readonly string[]>;

export function mapErrorsToFields(
  errors: readonly string[],
  definitions: FormErrorFields
): { fields: Record<string, string[]>; general: string[] } {
  const fields: Record<string, string[]> = {};
  const general: string[] = [];
  const normalize = (value: string) =>
    value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  for (const error of errors) {
    const normalizedError = normalize(error);
    const matchingFields = Object.entries(definitions)
      .filter(([, aliases]) =>
        aliases.some((alias) => {
          const normalizedAlias = normalize(alias);
          return normalizedAlias === "longitud excedida"
            ? normalizedError === normalizedAlias
            : normalizedError.includes(normalizedAlias);
        })
      )
      .map(([field]) => field);

    if (matchingFields.length > 0) {
      for (const field of matchingFields) {
        (fields[field] ??= []).push(error);
      }
    } else {
      general.push(error);
    }
  }

  return { fields, general };
}

export function FieldError({ messages }: { messages?: readonly string[] }) {
  if (!messages?.length) return null;

  return (
    <div className="mt-1 text-sm text-red-700" role="alert">
      {messages.map((message, index) => (
        <p key={`${message}-${index}`}>{message}</p>
      ))}
    </div>
  );
}

export function ErrorFeedback({ errors }: { errors: readonly string[] }) {
  const signature = errors.join("\u0000");

  useEffect(() => {
    if (!signature || typeof window === "undefined") return;
    const AudioContextConstructor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextConstructor) return;

    let context: AudioContext;
    try {
      context = new AudioContextConstructor();
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 740;
      volume.gain.setValueAtTime(0.12, context.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.12);
      oscillator.onended = () => {
        void context.close();
      };
      if (context.state === "suspended") {
        void context.resume().catch(() => {
          void context.close();
        });
      }
    } catch {
      return;
    }
  }, [signature]);

  return null;
}
