export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[40%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: "linear-gradient(145deg, #1e1040 0%, #3b1fa8 50%, #5b21b6 100%)" }}>

        {/* Background pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 rounded-full bg-violet-300 blur-3xl" />
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center font-bold text-white text-lg">
              S
            </div>
            <span className="text-white font-bold text-xl tracking-tight">SwiftPOS</span>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative space-y-6">
          <div className="space-y-3">
            <p className="text-violet-300 text-sm font-semibold uppercase tracking-widest">Built for Sri Lanka</p>
            <h2 className="text-white text-4xl font-bold leading-tight">
              Your shop.<br />Your brand.<br />Online & offline.
            </h2>
            <p className="text-white/60 text-base leading-relaxed max-w-sm">
              Run your POS, manage inventory, and sell online — all from one beautiful platform.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {["POS Terminal", "Online Storefront", "Inventory", "Reports", "WhatsApp Orders"].map((f) => (
              <span key={f} className="px-3 py-1.5 bg-white/10 backdrop-blur rounded-full text-white/80 text-xs font-medium border border-white/10">
                {f}
              </span>
            ))}
          </div>

          {/* Social proof */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex -space-x-2">
              {["S", "K", "A", "P"].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-violet-800 flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: ["#7C3AED","#0F766E","#BE123C","#B45309"][i] }}>
                  {l}
                </div>
              ))}
            </div>
            <p className="text-white/60 text-sm">
              <span className="text-white font-semibold">500+</span> shops already using SwiftPOS
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="relative">
          <p className="text-white/30 text-xs">© {new Date().getFullYear()} SwiftPOS. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 bg-gray-50 dark:bg-[#0A0A0F]">
        {/* Mobile logo */}
        <div className="lg:hidden text-center mb-8">
          <div className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center font-bold text-white text-sm">S</div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">SwiftPOS</span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[420px]">
          {children}
        </div>
      </div>
    </div>
  );
}
