import React from "react";

export default function SafetyNotice() {
  return (
    <p
      role="note"
      className="text-meta border-step-color/40 bg-light-green-10 rounded-xl border p-3 leading-normal text-black"
    >
      <strong>Stay safe.</strong> Lemonade does not verify who people are. If you meet someone in
      person, choose a public place, tell someone you trust where you are going, and never send
      money or share your home address with a stranger. You meet at your own risk.
    </p>
  );
}
