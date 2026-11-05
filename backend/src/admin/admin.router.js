const { Router } = require('express');
const { formatError } = require('../utils/format-error');

/**
 * Internal admin endpoints — NOT embedded in the app UI. Protected by a shared secret
 * (ADMIN_API_KEY) passed as the `X-Admin-Key` header. If ADMIN_API_KEY is unset, every
 * admin route returns 404 so the surface simply doesn't exist in that deploy.
 */
function createAdminRouter(subscriptionService) {
  const router = Router();

  // Secret-key guard. Constant-ish comparison is fine here (single fixed key, not per-user).
  router.use((req, res, next) => {
    const expected = process.env.ADMIN_API_KEY;
    if (!expected) return res.status(404).json({ error: 'Not found' });
    const provided = req.get('X-Admin-Key') || req.query.key;
    if (!provided || provided !== expected) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  });

  // GET /admin/revenue — estimated MRR/ARR + plan breakdown from our subscription records.
  // GHL collects the actual money (and takes a share), so this is an app-side estimate of
  // gross; the authoritative figures live in the GHL Marketplace billing dashboard.
  router.get('/revenue', async (req, res) => {
    try {
      const stats = await subscriptionService.getRevenueStats();
      res.json({ success: true, ...stats });
    } catch (error) {
      console.error(`Admin revenue failed | ${formatError(error)}`);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
}

module.exports = { createAdminRouter };
