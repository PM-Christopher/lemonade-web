import React from "react";

export default function SafetyNotice() {
  return (
    <p
      role="note"
      className="text-meta rounded-xl border border-amber-200 bg-amber-50 p-3 leading-normal text-amber-900"
    >
      <strong>Stay safe.</strong> Lemonade does not verify who people are. If you meet someone in
      person, choose a public place, tell someone you trust where you are going, and never send
      money or share your home address with a stranger. You meet at your own risk.
    </p>
  );
}
