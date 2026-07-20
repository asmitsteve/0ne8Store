import React from "react";

export default function Marquee({ text = "NEW DROP", accent = "*" }) {
  return (
    <div className="overflow-hidden bg-[#FF3B30] text-white border-y-2 border-[#0A0A0A]">
      <div className="marquee-track py-3">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="font-['Anton'] uppercase text-2xl md:text-3xl px-6 whitespace-nowrap">
            {text} <span className="text-[#0A0A0A]">{accent}</span> SHIP PAN-INDIA <span className="text-[#0A0A0A]">{accent}</span> FREE OVER ₹5000 <span className="text-[#0A0A0A]">{accent}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
