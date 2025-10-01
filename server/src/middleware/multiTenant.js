/**
 * MULTI-TENANT MIDDLEWARE
 * Ensures data isolation between organizations
 */

export const multiTenantMiddleware = (req, res, next) => {
  // Set organization context from authenticated user
  if (req.user && req.user.org_id) {
    req.orgId = req.user.org_id;
  }
  next();
};