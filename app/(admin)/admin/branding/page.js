"use client";
import { useState, useEffect, useRef } from "react";
import { Upload, Trash2, CheckCircle, AlertCircle, ImageIcon } from "lucide-react";

export default function BrandingPage() {
  const [icon,setIcon]=useState(null)
  const [logoUrl, setLogoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [toast, setToast] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    fetch("/api/admin/branding")
      .then(r => r.json())
      .then(d=>{setLogoUrl(d.marketing_logo_url??null);setIcon(d.platform_favicon_url)});
  }, []);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleFile(e,favicon=false) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);if(favicon)fd.append("kind","favicon");
      const res = await fetch("/api/admin/branding/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if(favicon){setIcon(data.url);showToast("Favicon updated. Reload to see the new tab icon.");return}
      setLogoUrl(data.url);
      showToast("Logo uploaded — live on the marketing site");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleRemove() {
    if (!confirm("Remove the custom logo? The default icon + text will show instead.")) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/admin/branding", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "marketing_logo_url" }),
      });
      if (!res.ok) throw new Error("Failed");
      setLogoUrl(null);
      showToast("Logo removed — default branding restored");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="p-4 sm:p-8 max-w-3xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-medium border ${
          toast.type === "error"
            ? "bg-rose-50 border-rose-500/30 text-rose-700"
            : "bg-green-50 border-green-500/30 text-green-700"
        }`}>
          {toast.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Branding</h1>
        <p className="text-slate-600 text-sm mt-1">Manage the logo shown on the marketing site (nav, footer).</p>
      </div>

      <section className="mb-6 rounded-2xl bg-white border border-slate-200 p-6 flex flex-wrap gap-5 items-center">
       <img src={icon||"/icons/ceylonra.svg"} alt="Ceylonra favicon" className="size-12 rounded-lg"/>
       <div className="flex-1"><h2 className="font-semibold">Platform favicon</h2><p className="text-sm text-slate-600">Square PNG, 48–1024 px, up to 1 MB. Shops keep their own icons.</p>
       <input aria-label="Upload favicon" className="mt-3 text-sm max-w-full" type="file" accept="image/png" disabled={uploading} onChange={e=>handleFile(e,true)}/></div>
       {icon&&<button disabled={uploading} onClick={async()=>{const res=await fetch("/api/admin/branding",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:"platform_favicon_url"})});if(res.ok)setIcon(null);else showToast("Reset failed","error")}}>Reset favicon</button>}
      </section>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto mb-6">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Marketing Site Logo</h2>
          <p className="text-xs text-slate-600 mt-0.5">Shown in the nav bar and footer. Recommended: SVG or PNG with transparent background, max 400px wide.</p>
        </div>

        <div className="p-6">
          {/* Preview area */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-3">Preview</p>


            <div className="rounded-xl bg-white border border-slate-200 p-6 flex items-center gap-6">
              <div className="text-xs text-slate-600 w-16 shrink-0">Light bg</div>
              {logoUrl ? (
                <img src={logoUrl} alt="Logo preview" className="h-10 w-auto object-contain max-w-[200px]" />
              ) : (
                <div className="flex items-center gap-2.5">
                  <img width="32" alt="" src="/ceylonra-mail.png"/>
                  <span className="font-bold text-lg text-gray-900">Ceylonra</span>
                  <span className="text-xs text-slate-600 ml-2">(default)</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,.svg,.webp" className="hidden" onChange={handleFile} />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors">
              {uploading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Uploading…
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  {logoUrl ? "Replace logo" : "Upload logo"}
                </>
              )}
            </button>

            {logoUrl && (
              <button
                onClick={handleRemove}
                disabled={removing}
                className="flex items-center gap-2 px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-700 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50">
                <Trash2 className="w-4 h-4" />
                {removing ? "Removing…" : "Remove logo"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-blue-500/5 border border-blue-500/15 rounded-2xl p-5 flex gap-3">
        <ImageIcon className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-600 leading-relaxed">
          <p className="font-semibold text-blue-700 mb-1">Tips for best results</p>
          <ul className="space-y-1 text-xs">
            <li>• Use SVG for perfect sharpness at any size</li>
            <li>• PNG with transparent background works on both dark and light backgrounds</li>
            <li>• Avoid white-only logos — they'll be invisible on the light preview</li>
            <li>• Keep the logo under 100 KB for fast page loads</li>
            <li>• Logo height is capped at 32px in the nav — make it wide, not tall</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
