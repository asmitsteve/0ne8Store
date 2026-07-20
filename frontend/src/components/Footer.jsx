import React from "react";

export default function Footer() {
  return (
    <footer className="bg-[#0A0A0A] text-white mt-24 border-t-2 border-[#0A0A0A]">
      <div className="overflow-hidden border-b-2 border-white/20">
        <div className="marquee-track py-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="font-['Anton'] uppercase text-4xl md:text-6xl px-6 whitespace-nowrap">
              OBSIDIAN/SHOP <span className="text-[#FF3B30]">*</span> BUILT FOR CONCRETE <span className="text-[#FF3B30]">*</span>
            </span>
          ))}
        </div>
      </div>
      <div className="px-6 md:px-12 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h4 className="label-mono text-[#FF3B30] mb-4">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li>Sneakers</li><li>Jackets</li><li>Tops</li><li>Bottoms</li>
          </ul>
        </div>
        <div>
          <h4 className="label-mono text-[#FF3B30] mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li>Shipping</li><li>Returns</li><li>Contact</li>
          </ul>
        </div>
        <div>
          <h4 className="label-mono text-[#FF3B30] mb-4">About</h4>
          <ul className="space-y-2 text-sm">
            <li>Story</li><li>Journal</li><li>Careers</li>
          </ul>
        </div>
        <div>
          <h4 className="label-mono text-[#FF3B30] mb-4">Contact</h4>
          <p className="text-sm">hello@obsidianshop.dev<br/>Capstone Project 2026</p>
        </div>
      </div>
      <div className="px-6 md:px-12 py-6 border-t border-white/20 text-xs label-mono flex flex-col md:flex-row justify-between gap-2">
        <span>© 2026 OBSIDIAN/SHOP</span>
        <span>Built raw. Shipped fast.</span>
      </div>
    </footer>
  );
}
