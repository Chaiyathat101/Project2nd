// Middleware: ตรวจสอบว่า login อยู่หรือเปล่า
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized - กรุณาเข้าสู่ระบบก่อน' });
  }
  next();
}

module.exports = { requireAuth };
