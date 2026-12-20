const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const exists = await UserModel.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const user = await UserModel.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({
      message: 'Signup successful',
      token,
      data: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);

    res.status(200).json({
      message: 'Login successful',
      token,
      data: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

module.exports = { signup, login };