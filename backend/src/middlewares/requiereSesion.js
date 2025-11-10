export function requiereSesion(req, res, next) {
  if (!req.session?.usuario) return res.status(401).json({ error: "No autenticado" });
  next();
}
