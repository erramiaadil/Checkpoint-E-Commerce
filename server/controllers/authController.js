import { failedLogins } from "../middleware/metrics.js";
import User from "../models/User.js";
import { audit } from "../utils/audit.js";
import generateToken from "../utils/generateToken.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";

// What the site keeps about the signed-in user
const session = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  token: generateToken(user),
});

// @desc    Create a customer account
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (![name, email, password].every(isText)) {
    return res
      .status(400)
      .json({ message: "Enter your name, email and password" });
  }

  try {
    // Public sign-ups are always customers. Admins are created with
    // "npm run admin:create", and only an admin can change a role.
    const user = await User.create({ name, email, password, role: "customer" });
    await audit(user, "account.created", user.email);
    res.status(201).json(session(user));
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }
    if (error.name === "ValidationError") {
      const [first] = Object.values(error.errors);
      return res.status(400).json({ message: first.message });
    }
    throw error;
  }
};

// @desc    Sign in
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    failedLogins.inc();
    await audit(null, "signin.failed", email.trim().slice(0, 100));
    return res.status(401).json({ message: "Invalid email or password" });
  }
  await audit(user, "signin.succeeded");
  res.json(session(user));
};

// @desc    Get the signed-in user's account
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  const { _id, name, email, role } = req.user;
  res.json({ _id, name, email, role });
};

// @desc    Change your name or password
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body ?? {};
  if (!isText(name)) return res.status(400).json({ message: "Enter your name" });

  const user = await User.findById(req.user._id);
  user.name = name.trim();
  if (newPassword) {
    if (!isText(newPassword)) {
      return res.status(400).json({ message: "Enter a new password" });
    }
    if (!isText(currentPassword) || !(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: "Your current password is wrong" });
    }
    user.password = newPassword;
    user.tokenVersion += 1; // Signs out every other device
  }

  try {
    await user.save();
  } catch (error) {
    if (error.name !== "ValidationError") throw error;
    const [first] = Object.values(error.errors);
    return res.status(400).json({ message: first.message });
  }
  await audit(
    user,
    "account.updated",
    user.email,
    newPassword ? "Name and password" : "Name",
  );
  res.json(session(user));
};
