import React from "react";

export default function SafetyNotice() {
  return (
    <div
      role="note"
      className="border-step-color/40 bg-light-green-10 flex flex-col gap-1 rounded-xl border p-4"
    >
      <p className="text-body-s font-semibold text-black">Stay Safe</p>
      <p className="text-meta text-text-grey leading-normal">
        Lemonade does not verify users’ identities. Always meet in public, let someone you trust
        know where you’re going, and never send money or share your home address with strangers.
        Meet at your own risk.
      </p>
    </div>
  );
}
