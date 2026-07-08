import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <p className="tick-label text-rust mb-2 text-center">Join the store</p>
      <h1 className="font-display text-3xl text-center mb-8">Create your account</h1>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white/60 border border-line rounded-xl p-7">
        <div>
          <label className="tick-label text-muted block mb-1.5">Full name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
            placeholder="Jane Doe"
          />
        </div>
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
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
            placeholder="At least 6 characters"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink text-paper py-3 rounded-full font-medium hover:bg-rust transition-colors disabled:opacity-50"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-rust hover:underline">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
