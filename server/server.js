import express from 'express'; import mongoose from 'mongoose'; import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken'; import cookies from 'cookie-parser'; import helmet from 'helmet'; import limit from 'express-rate-limit';
const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, NODE_ENV, PORT = 5000 } = process.env;
if (!JWT_SECRET) throw new Error('Set JWT_SECRET in .env');
const model = (n, s) => mongoose.model(n, new mongoose.Schema(s, { timestamps: true }));
const User = model('User', { name: String, email: { type: String, unique: true, required: true }, password: String, role: { type: String, default: 'customer' }, notes: { type: String, default: '' } });
const Product = model('Product', { name: { type: String, required: true }, category: { type: String, required: true }, price: { type: Number, min: 0, required: true }, stock: { type: Number, min: 0, default: 0 }, icon: { type: String, default: '📦' }, description: String });
const STATUS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const Order = model('Order', { user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, items: [{ product: mongoose.Schema.Types.ObjectId, name: String, price: Number, qty: Number }], total: Number, address: String, phone: String, status: { type: String, enum: STATUS, default: 'pending' } });

const app = express();
app.use(helmet(), express.json({ limit: '20kb' }), cookies());
const fail = (res, msg, code = 400) => res.status(code).json({ message: msg });
const auth = (admin) => async (req, res, next) => {
  try { req.user = await User.findById(jwt.verify(req.cookies.token, JWT_SECRET).id).select('-password'); } catch {}
  if (!req.user) return fail(res, 'Please log in', 401);
  if (admin && req.user.role !== 'admin') return fail(res, 'Admins only', 403);
  next();
};
const session = (res, u) => res.cookie('token', jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '7d' }), { httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production', maxAge: 6048e5 }).json({ name: u.name, email: u.email, role: u.role });
const guard = limit({ windowMs: 9e5, limit: 30 });

app.post('/api/register', guard, async (req, res) => {
  const name = String(req.body.name || '').trim(), email = String(req.body.email || '').toLowerCase().trim(), password = String(req.body.password || '');
  if (!name || !email.includes('@') || password.length < 8) return fail(res, 'Enter a name, a valid email and a password of 8+ characters');
  if (await User.exists({ email })) return fail(res, 'That email is already registered');
  session(res, await User.create({ name, email, password: await bcrypt.hash(password, 12) }));
});
app.post('/api/login', guard, async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password))) return fail(res, 'Wrong email or password', 401);
  session(res, u);
});
app.post('/api/logout', (req, res) => res.clearCookie('token').json({}));
app.get('/api/me', auth(), (req, res) => res.json(req.user));
app.get('/api/products', async (req, res) => res.json(await Product.find().sort('-createdAt')));
app.post('/api/orders', auth(), async (req, res) => {
  const { items, address, phone } = req.body;
  if (!Array.isArray(items) || !items.length || !address || !phone) return fail(res, 'Add items, an address and a phone number');
  const lines = [];
  const restore = () => Promise.all(lines.map(l => Product.updateOne({ _id: l.product }, { $inc: { stock: l.qty } })));
  try {
    for (const i of items) {
      const qty = Number(i.qty);
      const p = Number.isInteger(qty) && qty > 0 && await Product.findOneAndUpdate({ _id: String(i.id), stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (!p) { await restore(); return fail(res, 'An item is out of stock. Update your cart.'); }
      lines.push({ product: p._id, name: p.name, price: p.price, qty });
    }
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    res.json(await Order.create({ user: req.user._id, items: lines, total, address: String(address), phone: String(phone) }));
  } catch (e) { await restore(); throw e; }
});
app.get('/api/orders/mine', auth(), async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt')));

app.patch('/api/orders/:id/cancel', auth(), async (req, res) => {
  const o = await Order.findOneAndUpdate({ _id: req.params.id, user: req.user._id, status: 'pending' }, { status: 'cancelled' });
  if (!o) return fail(res, 'Only pending orders can be cancelled');
  for (const l of o.items) await Product.updateOne({ _id: l.product }, { $inc: { stock: l.qty } });
  res.json({});
});

app.get('/api/admin/data', auth(true), async (req, res) => {
  const [orders, products, users] = await Promise.all([Order.find().populate('user', 'name email').sort('-createdAt').lean(), Product.find().lean(), User.find({ role: 'customer' }).select('-password').lean()]);
  const customers = users.map(u => {
    const own = orders.filter(o => String(o.user?._id) === String(u._id) && o.status !== 'cancelled');
    const spent = own.reduce((s, o) => s + o.total, 0);
    return { ...u, orders: own.length, spent, segment: spent >= 10000 ? 'VIP' : own.length > 1 ? 'Repeat' : 'New' };
  });
  res.json({ orders, products, customers });
});
app.post('/api/admin/products', auth(true), async (req, res) => {
  const { name, category, price, stock, icon, description } = req.body;
  res.json(await Product.create({ name, category, price, stock, icon: icon || undefined, description }));
});
app.patch('/api/admin/products/:id', auth(true), async (req, res) => {
  const { name, category, price, stock, icon } = req.body;
  await Product.findByIdAndUpdate(req.params.id, { name, category, price, stock, icon: icon || '📦' }, { runValidators: true });
  res.json({});
});
app.delete('/api/admin/products/:id', auth(true), async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({}); });
app.patch('/api/admin/orders/:id', auth(true), async (req, res) => {
  const { status } = req.body;
  if (!STATUS.includes(status)) return fail(res, 'Unknown status');
  const old = await Order.findOneAndUpdate({ _id: req.params.id, status: { $ne: 'cancelled' } }, { status });
  if (!old) return fail(res, 'Cancelled orders cannot be changed');
  if (status === 'cancelled') for (const l of old.items) await Product.updateOne({ _id: l.product }, { $inc: { stock: l.qty } });
  res.json({});
});
app.patch('/api/admin/customers/:id', auth(true), async (req, res) => { await User.findByIdAndUpdate(req.params.id, { notes: String(req.body.notes || '') }); res.json({}); });
app.use((e, req, res, next) => { console.error(e); fail(res, 'Request failed. Check your input and try again.', 500); });

await mongoose.connect(MONGO_URI);
if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.exists({ email: ADMIN_EMAIL.toLowerCase() })))
  await User.create({ name: 'Admin', email: ADMIN_EMAIL.toLowerCase(), password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' });
if (!(await Product.countDocuments())) await Product.insertMany([['Wireless headphones','Electronics',3200,15,'🎧'],['Smart watch','Electronics',4500,8,'⌚'],['Cotton panjabi','Fashion',1850,20,'👘'],['Running shoes','Fashion',2900,4,'👟'],['Ceramic mug set','Home',780,30,'☕'],['Desk lamp','Home',1200,12,'💡']].map(([name,category,price,stock,icon])=>({name,category,price,stock,icon,description:`${name} for everyday use.`})));
app.listen(PORT, () => console.log('API on', PORT));
