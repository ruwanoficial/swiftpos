"use client"
import DepartmentIcon from "@/components/DepartmentIcon"
import {Folder as UiFolder, Lightbulb as UiLightbulb, Tag as UiTag,Loader2,Image,Save,Check} from "lucide-react"
import {useState,useEffect} from "react"
import {createClient} from "@/lib/supabase/client"
function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      className={`relative w-12 h-6 rounded-full transition-colors ${value ? "bg-violet-600" : "bg-gray-200"}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value ? "translate-x-6" : ""}`} />
    </button>
  );
}
function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p className="text-[11px] text-gray-400 mb-1.5">{hint}</p>}
      {children}
    </div>
  );
}
const INPUT = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400";
const TEXTAREA = `${INPUT} resize-none`;
export function CategoriesTab({ shop }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // category id being saved
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("categories")
        .select("id, name, slug, image_url, description, sort_order, show_on_storefront, is_active")
        .eq("shop_id", shop.id)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      setCategories(data ?? []);
      setLoading(false);
    }
    if (shop?.id) load();
  }, [shop?.id]);

  function updateLocal(id, field, value) {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  }

  async function saveCategory(cat) {
    setSaving(cat.id);
    const supabase = createClient();
    const {error} = await supabase.from("categories").update({
      image_url: cat.image_url || null,
      description: cat.description || null,
      sort_order: Number(cat.sort_order) || 0,
      show_on_storefront: cat.show_on_storefront,
    }).eq("id", cat.id).eq("shop_id",shop.id).select("id").single();
    if(error){setSaving(null);alert(error.message);return;}
    setSaved(cat.id);
    setTimeout(() => setSaved(null), 2000);
    setSaving(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-violet-500" />
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm">
        <p className="text-4xl mb-3"><UiFolder aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></p>
        <p className="font-semibold text-gray-700 mb-1">No categories yet</p>
        <p className="text-sm text-gray-400">Create categories in your POS — they'll appear here to manage storefront visibility.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-violet-50 rounded-2xl p-4 border border-violet-100">
        <p className="text-sm text-violet-800 font-medium"><UiLightbulb aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/> Categories are managed in your POS.</p>
        <p className="text-xs text-violet-600 mt-1">Here you control which categories appear on your storefront, their order, images, and descriptions.</p>
      </div>

      {categories.map(cat => (
        <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-4">
            {/* Preview image */}
            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-2xl"
              style={{ backgroundColor: "#f3f4f6" }}>
              {cat.image_url
                ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                : <UiTag aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-bold text-gray-900 text-sm">{cat.name}</h3>
                {!cat.is_active && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-semibold">Inactive in POS</span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-mono">/{cat.slug}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-500">{cat.show_on_storefront ? "Visible" : "Hidden"}</span>
              <Toggle value={cat.show_on_storefront ?? false} onChange={v => updateLocal(cat.id, "show_on_storefront", v)} />
            </div>
          </div>

          <DepartmentIcon name={cat.name} value={cat.image_url} onChange={value=>updateLocal(cat.id,"image_url",value)}/>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Image URL" hint="Shown in storefront category grid.">
              <div className="flex gap-2">
                <input
                  value={cat.image_url ?? ""}
                  onChange={e => updateLocal(cat.id, "image_url", e.target.value)}
                  placeholder="https://…"
                  className={INPUT}
                />
                <Image size={15} className="shrink-0 self-center text-gray-400" />
              </div>
            </Field>
            <Field label="Sort Order" hint="Lower number = shown first.">
              <input
                type="number"
                value={cat.sort_order ?? 0}
                onChange={e => updateLocal(cat.id, "sort_order", e.target.value)}
                className={INPUT}
                min={0}
              />
            </Field>
          </div>
          <Field label="Storefront Description" hint="Optional short description shown on the category page.">
            <textarea
              value={cat.description ?? ""}
              onChange={e => updateLocal(cat.id, "description", e.target.value)}
              rows={2}
              placeholder="e.g. Fresh organic produce sourced daily…"
              className={TEXTAREA}
            />
          </Field>

          <div className="flex items-center gap-3">
            <button
              onClick={() => saveCategory(cat)}
              disabled={saving === cat.id}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white font-semibold text-xs rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors">
              {saving === cat.id ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              {saving === cat.id ? "Saving…" : "Save"}
            </button>
            {saved === cat.id && (
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <Check size={12} /> Saved!
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}