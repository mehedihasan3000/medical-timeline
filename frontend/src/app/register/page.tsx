"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { HeartPulse, ArrowLeft, EyeClosed, Eye } from "@gravity-ui/icons";

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await signUp.email({
        email,
        password,
        name,
        callbackURL: "/dashboard",
      });
      if (response?.error) {
        setError(response.error.message || "Failed to create account");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong during registration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#09090b] flex flex-col justify-center items-center px-4 overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-teal-500/5 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-blue-500/5 blur-[150px] pointer-events-none" />

      <div className="absolute top-8 left-8 z-10">
        <Link href="/" className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>

      <div className="w-full max-w-md glass border border-zinc-800 rounded-3xl shadow-2xl bg-zinc-950/40 p-8 z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/20 mb-4">
            <HeartPulse className="text-white w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Create Account</h1>
          <p className="text-zinc-500 text-sm mt-1">Join to organize your medical timeline</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/30 border border-red-500/30 text-red-400 text-sm rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {[
            { label: "Full Name", type: "text", value: name, setter: setName, placeholder: "John Doe" },
            { label: "Email Address", type: "email", value: email, setter: setEmail, placeholder: "name@example.com" },
          ].map(({ label, type, value, setter, placeholder }) => (
            <div key={label} className="flex flex-col gap-1.5">
              <label className="text-xs text-zinc-400 font-medium">{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={(e) => setter(e.target.value)}
                required
                className="w-full h-11 px-4 bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors placeholder:text-zinc-600"
              />
            </div>
          ))}

          {["Password", "Confirm Password"].map((label, i) => (
            <div key={label} className="flex flex-col gap-1.5">
              <label className="text-xs text-zinc-400 font-medium">{label}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={i === 0 ? "Minimum 8 characters" : "Repeat your password"}
                  value={i === 0 ? password : confirmPassword}
                  onChange={(e) => (i === 0 ? setPassword : setConfirmPassword)(e.target.value)}
                  required
                  className="w-full h-11 px-4 pr-11 bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors placeholder:text-zinc-600"
                />
                {i === 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showPassword ? <EyeClosed className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-60 shadow-lg shadow-teal-500/10 transition-opacity flex items-center justify-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-zinc-500 text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-400 hover:text-teal-300 hover:underline font-medium transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
