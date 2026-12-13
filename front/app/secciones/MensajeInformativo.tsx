import type { ReactNode } from "react";

interface MensajeInformativoProps {
  children: ReactNode;
}

export default function MensajeInformativo({
  children,
}: MensajeInformativoProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"
      role="status"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-current text-sm font-bold leading-none"
      >
        !
      </span>
      <p className="m-0">{children}</p>
    </div>
  );
}
