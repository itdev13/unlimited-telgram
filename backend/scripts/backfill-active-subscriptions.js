/**
 * One-off backfill: repair locations stuck in subscription limbo.
 *
 * Background: a location that used its 3-day trial on an earlier install, then re-subscribed
 * in GHL, used to land in `status: 'inactive'` — because activate() required a payment webhook
 * that GHL doesn't send. Our model is "after the trial it's paid; a FAILED subscription arrives
 * as UNINSTALL (→ canceled)". activate() now sets re-installs to `active`, but existing records
 * written before that fix are still `inactive`. This script flips those to `active`.
 *
 * SAFETY — who we touch:
 *   - ONLY status === 'inactive'. We never touch 'canceled' (genuinely uninstalled / failed),
 *     'past_due' (payment failed), 'trialing' (still in trial — the service auto-converts those),
 *     or 'active' (already fine).
 *   - By default we also require the location to still be INSTALLED (Installation.status === 'active'),
 *     so we don't resurrect a location that uninstalled without leaving a 'canceled' sub. Pass
 *     --include-uninstalled to override (not recommended).
 *
 * Dry-run by default. Pass --apply to write. Pass --location <id> to limit to one location.
 *
 *   node scripts/backfill-active-subscriptions.js                 # dry run, all eligible
 *   node scripts/backfill-active-subscriptions.js --apply         # write
 *   node scripts/backfill-active-subscriptions.js --location abc --apply
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const Subscription = require('../src/schemas/subscription.schema');

// Installation schema is only needed to check install status. Load it defensively — if the
// path differs, we fall back to "don't filter by install" and warn.
let Installation = null;
try {
  Installation = require('../src/schemas/installation.schema');
} catch (_e) {
  // handled below
}

const APPLY = process.argv.includes('--apply');
const INCLUDE_UNINSTALLED = process.argv.includes('--include-uninstalled');
const locIdx = process.argv.indexOf('--location');
const ONLY_LOCATION = locIdx !== -1 ? process.argv[locIdx + 1] : null;

const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

async function main() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error('DATABASE_URL is required (set it in backend/.env)');

  await mongoose.connect(uri);
  console.log(`Connected. Mode: ${APPLY ? 'APPLY (writing)' : 'DRY RUN (no writes)'}`);
  if (ONLY_LOCATION) console.log(`Scoped to location: ${ONLY_LOCATION}`);

  const query = { status: 'inactive' };
  if (ONLY_LOCATION) query.locationId = ONLY_LOCATION;

  const candidates = await Subscription.find(query).lean();
  console.log(`Found ${candidates.length} 'inactive' subscription(s) to consider.`);

  let activated = 0;
  let skippedUninstalled = 0;
  const skippedList = [];

  for (const sub of candidates) {
    // Guard: don't activate a location that is no longer installed (and left no 'canceled' sub).
    if (!INCLUDE_UNINSTALLED && Installation) {
      const inst = await Installation.findOne({ locationId: sub.locationId }).lean();
      const installed = inst && inst.status === 'active';
      if (!installed) {
        skippedUninstalled++;
        skippedList.push(sub.locationId);
        continue;
      }
    }

    const now = new Date();
    console.log(
      `  → ${sub.locationId} (${sub.planName || 'no plan'}) inactive → active` +
        (APPLY ? '' : '  [dry run]'),
    );

    if (APPLY) {
      await Subscription.updateOne(
        { locationId: sub.locationId },
        {
          $set: {
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: new Date(now.getTime() + PERIOD_MS),
          },
        },
      );
    }
    activated++;
  }

  console.log('────────────────────────────────────────');
  console.log(`${APPLY ? 'Activated' : 'Would activate'}: ${activated}`);
  if (!INCLUDE_UNINSTALLED) {
    console.log(`Skipped (not currently installed): ${skippedUninstalled}`);
    if (skippedList.length) console.log(`  skipped locations: ${skippedList.join(', ')}`);
  }
  if (!Installation && !INCLUDE_UNINSTALLED) {
    console.warn('⚠️  installation.schema not found — install-status guard was skipped for all.');
  }

  await mongoose.disconnect();
  console.log('Done.');
}

main().catch((err) => {
  console.error('Backfill failed:', err.message);
  process.exit(1);
});
