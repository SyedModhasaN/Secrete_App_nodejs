// require("dotenv").config();
// const express = require("express");
// const mongoose = require("mongoose");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const cookieParser = require("cookie-parser");
// const helmet = require("helmet");
// const rateLimit = require("express-rate-limit");
// const path = require("path");

// const User = require("./models/User");

// const app = express();
// const PORT = process.env.PORT || 3000;

// const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";
// const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
// const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";

// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());
// app.use(cookieParser());
// app.use(express.static(path.join(__dirname, "public")));
// app.use(helmet());

// const authLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 10,
//   message: "Too many attempts from this IP, try again later."
// });

// mongoose.connect(process.env.MONGO_URI, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true
// }).then(()=> console.log("Mongo connected")).catch(err => console.error(err));

// const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// function authenticateJWT(req, res, next) {
//   const token = req.cookies?.token;
//   if (!token) return res.redirect("/login");

//   try {
//     const payload = jwt.verify(token, JWT_SECRET);
//     req.user = payload;
//     return next();
//   } catch (err) {
//     res.clearCookie("token");
//     return res.redirect("/login");
//   }
// }

// app.get("/", (req, res) => res.redirect("/login"));

// app.get("/register", (req, res) => {
//   res.render("register", { error: null, form: {} });
// });

// app.post("/register", authLimiter, async (req, res) => {
//   const { name, email, password } = req.body;
//   if (!name || !email || !password) {
//     return res.render("register", { error: "All fields are required.", form: { name, email } });
//   }
//   if (!emailRegex.test(email)) {
//     return res.render("register", { error: "Invalid email format.", form: { name, email } });
//   }
//   if (!passwordRegex.test(password)) {
//     return res.render("register", {
//       error: "Password must have a lowercase, uppercase, a number, and be at least 8 characters.",
//       form: { name, email }
//     });
//   }
//   try {
//     const existing = await User.findOne({ email: email.toLowerCase() });
//     if (existing) {
//       return res.render("register", { error: "Email already registered.", form: { name, email } });
//     }
//     const passwordHash = await bcrypt.hash(password, 12);
//     const user = new User({ name: name.trim(), email: email.toLowerCase(), passwordHash });
//     await user.save();
//     return res.redirect("/login");
//   } catch (err) {
//     console.error("Registration error:", err);
//     return res.render("register", { error: "Server error. Try again later.", form: { name, email } });
//   }
// });

// app.get("/login", (req, res) => {
//   res.render("login", { error: null, form: {} });
// });

// app.post("/login", authLimiter, async (req, res) => {
//   const { email, password } = req.body;
//   if (!email || !password) {
//     return res.render("login", { error: "Email and password are required.", form: { email } });
//   }
//   if (!emailRegex.test(email)) {
//     return res.render("login", { error: "Invalid email format.", form: { email } });
//   }
//   try {
//     const user = await User.findOne({ email: email.toLowerCase() });
//     if (!user) return res.render("login", { error: "Invalid email or password.", form: { email } });
//     const ok = await bcrypt.compare(password, user.passwordHash);
//     if (!ok) return res.render("login", { error: "Invalid email or password.", form: { email } });
//     const token = jwt.sign({ id: user._id.toString(), email: user.email, name: user.name }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
//     res.cookie("token", token, { httpOnly: true, secure: COOKIE_SECURE, sameSite: "Strict", maxAge: 1000*60*60 });
//     return res.redirect("/secrets");
//   } catch (err) {
//     console.error("Login error:", err);
//     return res.render("login", { error: "Server error. Try again later.", form: { email } });
//   }
// });

// app.get("/secrets", authenticateJWT, (req, res) => {
//   const user = { id: req.user.id, name: req.user.name, email: req.user.email };
//   res.render("secrets", { user });
// });

// app.post("/logout", (req, res) => {
//   res.clearCookie("token", { httpOnly: true, secure: COOKIE_SECURE, sameSite: "Strict" });
//   return res.redirect("/login");
// });

// app.use((req, res) => {
//   res.status(404).send("Not Found");
// });

// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const User = require("./models/User");

const app = express();
const PORT = process.env.PORT || 3000;

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(helmet());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many attempts from this IP, try again later."
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(()=> console.log("Mongo connected")).catch(err => console.error(err));

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function authenticateJWT(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.redirect("/login");

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    res.clearCookie("token");
    return res.redirect("/login");
  }
}

app.get("/", (req, res) => res.redirect("/login"));

// Registration routes
app.get("/register", (req, res) => {
  res.render("register", { error: null, form: {} });
});

app.post("/register", authLimiter, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render("register", { error: "All fields are required.", form: { name, email } });
  }
  if (!emailRegex.test(email)) {
    return res.render("register", { error: "Invalid email format.", form: { name, email } });
  }
  if (!passwordRegex.test(password)) {
    return res.render("register", {
      error: "Password must have a lowercase, uppercase, a number, and be at least 8 characters.",
      form: { name, email }
    });
  }
  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.render("register", { error: "Email already registered.", form: { name, email } });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = new User({ name: name.trim(), email: email.toLowerCase(), passwordHash, secrets: [] });
    await user.save();
    return res.redirect("/login");
  } catch (err) {
    console.error("Registration error:", err);
    return res.render("register", { error: "Server error. Try again later.", form: { name, email } });
  }
});

// Login routes
app.get("/login", (req, res) => {
  res.render("login", { error: null, form: {} });
});

app.post("/login", authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render("login", { error: "Email and password are required.", form: { email } });
  }
  if (!emailRegex.test(email)) {
    return res.render("login", { error: "Invalid email format.", form: { email } });
  }
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.render("login", { error: "Invalid email or password.", form: { email } });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.render("login", { error: "Invalid email or password.", form: { email } });
    const token = jwt.sign({ id: user._id.toString(), email: user.email, name: user.name }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.cookie("token", token, { httpOnly: true, secure: COOKIE_SECURE, sameSite: "Strict", maxAge: 1000*60*60 });
    return res.redirect("/secrets");
  } catch (err) {
    console.error("Login error:", err);
    return res.render("login", { error: "Server error. Try again later.", form: { email } });
  }
});

// Secrets routes
app.get("/secrets", authenticateJWT, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.redirect("/login");
    res.render("secrets", { user });
  } catch (err) {
    console.error("Error loading secrets:", err);
    res.status(500).send("Server error");
  }
});

app.post("/secrets", authenticateJWT, async (req, res) => {
  try {
    const secret = req.body.secret?.trim();
    if (!secret) return res.redirect("/secrets");

    const user = await User.findById(req.user.id);
    if (!user) return res.redirect("/login");

    user.secrets.push(secret);
    await user.save();

    res.redirect("/secrets");
  } catch (err) {
    console.error("Error saving secret:", err);
    res.status(500).send("Server error");
  }
});

// Logout route
app.post("/logout", (req, res) => {
  res.clearCookie("token", { httpOnly: true, secure: COOKIE_SECURE, sameSite: "Strict" });
  return res.redirect("/login");
});

app.use((req, res) => {
  res.status(404).send("Not Found");
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));