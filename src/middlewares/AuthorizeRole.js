const isRoleEnabled = (value) => value === true || value === "true" || value === 1 || value === "1";

export const authorizeRole = (allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Prefer database-backed roles assigned by authenticateUser; fall back to token claims.
    const roles = req.user.roles || req.user.role;

    if (!roles) {
      return res.status(403).json({ message: "Roles missing" });
    }

    let userRoles;
    try {
      userRoles = typeof roles === "string" ? JSON.parse(roles) : roles;
    } catch (error) {
      return res.status(500).json({ message: "Invalid role format" });
    }

    const hasAccess = Array.isArray(allowedRoles)
      ? allowedRoles.some((role) => isRoleEnabled(userRoles?.[role]))
      : isRoleEnabled(userRoles?.[allowedRoles]);

    if (hasAccess) {
      return next();
    }
    return res.status(403).json({ message: "Access Denied" });
  };
};
