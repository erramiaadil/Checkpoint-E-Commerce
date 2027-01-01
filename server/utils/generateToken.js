import jwt from "jsonwebtoken";

const generateToken = (user) =>
  jwt.sign({ id: user._id, version: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

export default generateToken;
