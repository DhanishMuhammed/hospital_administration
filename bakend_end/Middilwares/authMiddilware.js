const jwt = require("jsonwebtoken");

const protect = (roles = []) => {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ msg: "Not authorized, no token" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      // role-based check
      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({ msg: "Access denied: insufficient role" });
      }

      next();
    } catch (err) {
      return res.status(401).json({ msg: "Not authorized, token failed" });
    }
  };
};

module.exports = protect;
