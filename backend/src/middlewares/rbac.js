export const requiereRol = (...roles) => (req, res, next) => {
  const usr = req.session?.usuario;
  if (!usr || !roles.includes(usr.rol)) return res.status(403).json({ error: "Prohibido" });
  next();
};
