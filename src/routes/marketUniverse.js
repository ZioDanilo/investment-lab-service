const express = require('express');
const router = express.Router();
const requireAdminRole = require('../middleware/requireAdminRole');
const marketUniverseController = require('../controllers/marketUniverseController');


// Read-only diagnostic: does not regenerate or modify the Market Universe.
router.get('/v2/monte-carlo-diagnostics', marketUniverseController.getMonteCarloDiagnostics);
router.get('/v2/factor-audit', marketUniverseController.getFactorAudit);
router.get('/v2/return-calibration', marketUniverseController.getReturnCalibrationV6);
// Historical samples are supplied explicitly; validation never writes to the DB.
router.post('/v2/historical-factor-validation', requireAdminRole, marketUniverseController.validateHistoricalFactorPremiumsV6);

// V2 is the only Market Universe generation and projection API.
router.get('/v2/generation-status', marketUniverseController.getMarketUniverseV2GenerationStatus);
router.post('/v2/regenerate', requireAdminRole, marketUniverseController.regenerateMarketUniverseV2);
router.post('/v2/portfolio/projection/binary', marketUniverseController.buildBinaryPortfolioProjectionV2);

// Temporary hotfix diagnostic, using the existing administrator guard.
const { MarketUniverseV2Service } = require('../services/marketUniverseV2Service');
router.get('/v2/hotfix-report', requireAdminRole, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    res.json({ success: true, data: await MarketUniverseV2Service.hotfixReport() });
  } catch (error) {
    res.status(500).json({ success: false, error: MarketUniverseV2Service.hotfixError(error) });
  }
});
router.post('/v2/hotfix-generate', requireAdminRole, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    res.status(202).json({ success: true, data: await MarketUniverseV2Service.startRegeneration({ hotfixDiagnostic: true }) });
  } catch (error) {
    res.status(500).json({ success: false, error: MarketUniverseV2Service.hotfixError(error) });
  }
});

module.exports = router;
