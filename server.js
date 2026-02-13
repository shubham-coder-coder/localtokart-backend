const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Atlas connection
mongoose.connect('mongodb+srv://shubhamsanakal07_db_user:lCA5txg6FfyA0UPP@localtoglobal.hguaysu.mongodb.net/localtokart')
  .then(() => console.log('MongoDB Atlas connected'))
  .catch(err => console.log(err));

// =====================
// SCHEMAS
// =====================

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  role: String,
  shopName: String,
  location: String,
  phone: String,
  isOpen: {
    type: Boolean,
    default: true,
  },
});

const User = mongoose.model('User', userSchema);

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  quantity: Number,
  unit: String,
  image: String,
  sellerName: String,
});

const Product = mongoose.model('Product', productSchema);

// Order Schema
const orderSchema = new mongoose.Schema({
  items: Array,
  total: Number,
  deliveryOption: String,
  paymentMethod: String,
  status: {
    type: String,
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order = mongoose.model('Order', orderSchema);

// Review Schema
const reviewSchema = new mongoose.Schema({
  productId: String,
  rating: Number,
  comment: String,
});

const Review = mongoose.model('Review', reviewSchema);

// =====================
// ROUTES
// =====================

// LOGIN
app.post('/login', async (req, res) => {
  const { name, role } = req.body;

  let user = await User.findOne({ name, role });

  if (!user) {
    user = new User({ name, role });
    await user.save();
  }

  res.json(user);
});

// GET SELLERS BY LOCATION
app.get('/sellers', async (req, res) => {
  const location = req.query.location;

  let query = { role: 'seller', isOpen: true };

  if (location) {
    query.location = location;
  }

  const sellers = await User.find(query);
  res.json(sellers);
});

// TOGGLE SELLER STATUS
app.put('/seller/:name/status', async (req, res) => {
  const updated = await User.findOneAndUpdate(
    { name: req.params.name, role: 'seller' },
    { isOpen: req.body.isOpen },
    { new: true }
  );
  res.json(updated);
});

// PRODUCTS
app.get('/products', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.post('/products', async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.json(product);
});

// GET PRODUCTS BY NAME (price comparison)
app.get('/products/by-name/:name', async (req, res) => {
  const products = await Product.find({
    name: req.params.name,
  });
  res.json(products);
});

// DELETE PRODUCT
app.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Product deleted' });
});

// REVIEWS
app.post('/reviews', async (req, res) => {
  const review = new Review(req.body);
  await review.save();
  res.json(review);
});

app.get('/reviews/:productId', async (req, res) => {
  const reviews = await Review.find({
    productId: req.params.productId,
  });
  res.json(reviews);
});

// ORDERS
app.post('/orders', async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  res.json(order);
});

app.get('/orders', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

app.put('/orders/:id', async (req, res) => {
  const updated = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(updated);
});

// =====================
// SERVER START
// =====================

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
