const User = require("../models/User");

exports.login = async (req, res) => {
  try {
    const { username, pin } = req.body;

    if (!username || !pin) {
      return res.status(400).json({
        success: false,
        message: "Username and pin are required"
      });
    }

    const user = await User.findOne({ username, pin: String(pin) });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    return res.json({
      success: true,
      user: {
        username: user.username,
        accountNumber: user.accountNumber
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message
    });
  }
};