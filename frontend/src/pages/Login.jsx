import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <p className="tick-label text-rust mb-2 text-center">Welcome back</p>
      <h1 className="font-display text-3xl text-center mb-8">Sign in to your account</h1>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white/60 border border-line rounded-xl p-7">
        <div>
          <label className="tick-label text-muted block mb-1.5">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="tick-label text-muted block mb-1.5">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink text-paper py-3 rounded-full font-medium hover:bg-rust transition-colors disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-rust hover:underline">Create one</Link>
      </p>
    </div>
  );
};

export default Login;
