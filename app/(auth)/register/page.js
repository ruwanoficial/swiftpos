"use client";

import { useState } from "react";
import Link from "next/link";
import ThemePicker from "./ThemePicker"
import {shopDesigns,STOREFRONT_THEMES} from "@/lib/storeThemes.mjs"
import { Monitor,Car,Leaf,ShoppingBasket, Pill, Smartphone, Shirt, Hammer, Utensils, Eye, EyeOff, Mail, Lock, User, Phone, Store, ArrowRight, Check } from "lucide-react";
import SignupCheck from "@/components/SignupCheck"
import { registerShop } from "./actions";

const BUSINESS_TYPES = [
  { id: "grocery",   label: "Grocery / Supermarket", icon: <ShoppingBasket size={22} strokeWidth={1.7}/>, color: "#15803D", accent: "#22C55E" },
  { id: "pharmacy",  label: "Pharmacy / Medical",     icon: <Pill size={22} strokeWidth={1.7}/>, color: "#0F766E", accent: "#14B8A6" },
  { id: "phone",     label: "Mobile Phone Store",       icon: <Smartphone size={22} strokeWidth={1.7}/>, color: "#334155", accent: "#64748B" },
  { id: "clothing",  label: "Clothing / Fashion",     icon: <Shirt size={22} strokeWidth={1.7}/>, color: "#BE123C", accent: "#F43F5E" },
  {id:"computer",label:"Computers / IT",icon:<Monitor size={22}/>,color:"#102439"},
  {id:"parts",label:"Vehicle Spare Parts",icon:<Car size={22}/>,color:"#20252B"},
  {id:"wellness",label:"Beauty / Ayurveda",icon:<Leaf size={22}/>,color:"#315E49"},
  { id: "hardware",  label: "Hardware Store",          icon: <Hammer size={22} strokeWidth={1.7}/>, color: "#B45309", accent: "#F59E0B" },
  { id: "restaurant",label: "Restaurant / Bakery",    icon: <Utensils size={22} strokeWidth={1.7}/>, color: "#92400E", accent: "#D97706" },
  { id: "general",   label: "General Shop",           icon: <Store size={22} strokeWidth={1.7}/>, color: "#7C3AED", accent: "#A855F7" },
];

function getPasswordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong", "Very strong"];
const STRENGTH_COLORS = ["", "bg-red-500", "bg-orange-400", "bg-yellow-400", "bg-green-500", "bg-green-600"];

const STEPS = [
  { label: "Business type", desc: "What kind of shop?" },
  { label: "Shop details",  desc: "Your shop info" },
  { label: "Your account",  desc: "Login details" },
  { label: "Review",        desc: "Confirm & create" },
];

export default function RegisterPage() {
  const [sent,setSent]=useState(false);
  const [existing,setExisting]=useState(false);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [fields, setFields] = useState({
    businessType: "",design:"",
    shopName: "",
    phone: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const selectedType = BUSINESS_TYPES.find((b) => b.id === fields.businessType);
  const pwStrength = getPasswordStrength(fields.password);

  function update(key, value) { setFields((f) => ({ ...f, [key]: value })); }

  function advance(e) {
    e?.preventDefault();
    setError(null);
    if (step === 0 && !fields.businessType) return setError("Please pick your business type.");
    if (step === 1 && !fields.shopName.trim()) return setError("Shop name is required.");
    if(step===1&&!fields.design)return setError("Choose a website theme to continue.")
    if (step === 2) {
      if (!fields.fullName.trim()) return setError("Your name is required.");
      if (!fields.email.trim()) return setError("Email is required.");
      if (fields.password.length < 8) return setError("Password must be at least 8 characters.");
      if (fields.password !== fields.confirmPassword) return setError("Passwords do not match.");
    }
    setStep((s) => s + 1);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if(!sent){setLoading(false);return}
    const formData = new FormData(e.currentTarget);
    Object.entries(fields).forEach(([k, v]) => formData.append(k, v));
    const result = await registerShop(formData);
    if (result?.error) {
      if(result.codeUsed) setSent(false)
      setExisting(result.reason==="existing")
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create your shop</h1>
        <p className="text-gray-500 mt-1.5 text-sm">Get started free — 3-day trial, no card required</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1.5 mb-8">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-1.5 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
              i < step ? "bg-blue-600 text-white" :
              i === step ? "bg-blue-600 text-white ring-4 ring-blue-100" :
              "bg-gray-100 text-gray-400"
            }`}>
              {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 rounded transition-colors ${i < step ? "bg-blue-600" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 0: Business type ── */}
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">What type of shop do you run?</h2>
            <p className="text-xs text-gray-500 mt-0.5">We’ll suggest a website theme and set up starter categories.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {BUSINESS_TYPES.map((bt) => (
              <button key={bt.id} type="button" onClick={() => {setError(null);setFields(f=>f.businessType===bt.id?f:{...f,businessType:bt.id,design:shopDesigns[bt.id]||""})}}
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all hover:scale-[1.01] ${
                  fields.businessType === bt.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}>
                <span className="text-blue-700 shrink-0">{bt.icon}</span>
                <span className={`text-xs font-semibold leading-tight ${fields.businessType === bt.id ? "text-blue-700" : "text-gray-700"}`}>
                  {bt.label}
                </span>
                {fields.businessType === bt.id && (
                  <Check className="w-4 h-4 text-blue-600 ml-auto shrink-0" />
                )}
              </button>
            ))}
          </div>
          {error && <ErrorBox>{error}</ErrorBox>}
          <SubmitBtn onClick={advance}>Continue <ArrowRight className="w-4 h-4" /></SubmitBtn>
        </div>
      )}

      {/* ── Step 1: Shop details ── */}
      {step === 1 && (
        <form onSubmit={advance} className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Tell us about your shop
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">You can update this anytime in settings.</p>
          </div>
          <InputField icon={<Store className="w-4 h-4" />} label="Shop name" name="shopName"
            placeholder="e.g. Saman Stores" value={fields.shopName}
            onChange={(v) => update("shopName", v)} required />
          <InputField icon={<Phone className="w-4 h-4" />} label="Phone number" name="phone"
            type="tel" placeholder="+94 77 123 4567" value={fields.phone}
            onChange={(v) => update("phone", v)} />
          <ThemePicker type={fields.businessType} selected={fields.design} shopName={fields.shopName} onChange={id=>{update("design",id);setError(null)}}/>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex gap-3 pt-1">
            <BackBtn onClick={() => { setStep(0); setError(null); }} />
            <SubmitBtn type="submit">Continue <ArrowRight className="w-4 h-4" /></SubmitBtn>
          </div>
        </form>
      )}

      {/* ── Step 2: Account ── */}
      {step === 2 && (
        <form onSubmit={advance} className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Create your account</h2>
            <p className="text-xs text-gray-500 mt-0.5">You&apos;ll use this to sign in.</p>
          </div>
          <InputField icon={<User className="w-4 h-4" />} label="Full name"
            placeholder="Saman Perera" value={fields.fullName}
            onChange={(v) => update("fullName", v)} required />
          <InputField icon={<Mail className="w-4 h-4" />} label="Email address"
            type="email" placeholder="saman@example.com" value={fields.email}
            onChange={(v) => update("email", v)} required />

          {/* Password with strength */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input type={showPassword ? "text" : "password"} value={fields.password}
                onChange={(e) => update("password", e.target.value)}
                placeholder="Min. 8 characters" required
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
              <button type="button" onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fields.password && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((i) => (
                    <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${i <= pwStrength ? STRENGTH_COLORS[pwStrength] : "bg-gray-200"}`} />
                  ))}
                </div>
                <p className="text-xs text-gray-500">{STRENGTH_LABELS[pwStrength]}</p>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input type="password" value={fields.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                placeholder="••••••••" required
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-white text-gray-900 placeholder:text-gray-400 ${
                  fields.confirmPassword && fields.password !== fields.confirmPassword
                    ? "border-red-400"
                    : fields.confirmPassword && fields.password === fields.confirmPassword
                    ? "border-green-400"
                    : "border-gray-200"
                }`} />
              {fields.confirmPassword && fields.password === fields.confirmPassword && (
                <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
              )}
            </div>
          </div>

          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex gap-3 pt-1">
            <BackBtn onClick={() => { setStep(1); setError(null); }} />
            <SubmitBtn type="submit">Review <ArrowRight className="w-4 h-4" /></SubmitBtn>
          </div>
        </form>
      )}

      {/* ── Step 3: Review ── */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Review your shop</h2>
            <p className="text-xs text-gray-500 mt-0.5">Check your details before creating your account.</p>
          </div>

          {/* Preview card */}
          <div className="rounded-2xl border border-gray-200 overflow-hidden">
            {/* Theme preview header */}
            <div className="h-10 flex items-center px-4 gap-2" style={{ backgroundColor: selectedType?.color ?? "#7C3AED" }}>
              <span className="text-lg">{selectedType?.icon}</span>
              <span className="text-white text-sm font-semibold">{fields.shopName || "Your Shop"}</span>
              <span className="ml-auto text-white/60 text-xs">{selectedType?.label}</span>
            </div>
            <div className="divide-y divide-gray-100 text-sm">
              {[
                ["Shop name", fields.shopName],
                ["Business type", selectedType?.label],
                ["Website theme", STOREFRONT_THEMES.find(t=>t.id===fields.design)?.name],
                ["Your name", fields.fullName],
                ["Email", fields.email],
                fields.phone ? ["Phone", fields.phone] : null,
                ["Plan", "3-day free trial • Premium features at one location"],
              ].filter(Boolean).map(([label, value]) => (
                <div key={label} className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900 text-right max-w-[60%] truncate">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-gray-600 text-center">
            After your 3-day trial, you have 7 days to upgrade before your shop and its data are permanently deleted. Pending payments pause deletion during review. By creating an account you agree to our Terms of Service.
          </p>

          {error && <ErrorBox>{error}</ErrorBox>}
          {existing ? <Link className="text-blue-600 underline" href="/forgot-password">Reset password</Link> : <SignupCheck email={fields.email} onReady={()=>{setSent(true);setError(null)}}/>}
          <div className="flex gap-3">
            <BackBtn onClick={() => { setExisting(false);setSent(false);setStep(2); setError(null); }} />
            <button type="submit" hidden={!sent} disabled={!sent||loading}
              className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              ) : <>Verify & create shop <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="text-blue-600 font-semibold hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

/* ─── Shared UI ─── */
function InputField({ icon, label, type = "text", placeholder, value, onChange, required, name }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{icon}</span>
        <input name={name} type={type} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder} required={required}
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
      </div>
    </div>
  );
}

function ErrorBox({ children }) {
  return (
    <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
      <span className="shrink-0">✕</span> {children}
    </div>
  );
}

function SubmitBtn({ children, onClick, type = "button" }) {
  return (
    <button type={type} onClick={onClick}
      className="w-full flex-1 h-12 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2">
      {children}
    </button>
  );
}

function BackBtn({ onClick }) {
  return (
    <button type="button" onClick={onClick}
      className="h-11 px-5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
      Back
    </button>
  );
}
