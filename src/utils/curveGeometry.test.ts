import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateHeroNotchPath,
  generateSteppedFooterPath,
  generateInterlockingStatsPath,
  generateCardCornerNotchPath,
  formatPersianNumber,
  toPersianDigits,
  generateReactCurveSnippet,
  ETEMADVAM_COLOR_TOKENS,
  AF_PRODUCTS,
  HARDWARE_SOFTWARE_MATRIX,
  TELEMETRY_UNITS,
  filterAfProductsByTag,
  calculateFleetRoi,
  SITE_PAGE_META,
  resolveSitePageFromLocation,
} from './curveGeometry';

test('toPersianDigits and formatPersianNumber convert numbers accurately', () => {
  assert.equal(toPersianDigits(99.9), '۹۹.۹');
  assert.equal(toPersianDigits('24/7'), '۲۴/۷');
  assert.equal(toPersianDigits('+50,000'), '+۵۰,۰۰۰');
  assert.equal(formatPersianNumber(6800000), '۶،۸۰۰،۰۰۰');
});

test('generateHeroNotchPath creates valid closed SVG path with concave sweep=0 arc for top-right notch', () => {
  const path = generateHeroNotchPath({
    width: 1360,
    height: 540,
    outerRadius: 38,
    notchWidth: 230,
    notchHeight: 84,
    notchRadius: 34,
  });

  assert.ok(path.startsWith('M 0 38'));
  assert.ok(path.endsWith('Z'));
  assert.ok(path.includes('A 34 34 0 0 0'), 'Expected concave fillet arc with sweep-flag 0');
  assert.ok(path.includes('A 34 34 0 0 1 1130 34'));
});

test('generateCardCornerNotchPath creates valid concave top-left and top-right card paths', () => {
  const topLeftPath = generateCardCornerNotchPath({
    width: 380,
    height: 220,
    outerRadius: 24,
    notchWidth: 140,
    notchHeight: 42,
    notchRadius: 18,
    corner: 'top-left',
  });
  assert.ok(topLeftPath.startsWith('M 0 60'));
  assert.ok(topLeftPath.includes('A 18 18 0 0 0 140 24'));
  assert.ok(topLeftPath.endsWith('Z'));

  const topRightPath = generateCardCornerNotchPath({
    width: 380,
    height: 220,
    outerRadius: 24,
    notchWidth: 140,
    notchHeight: 42,
    notchRadius: 18,
    corner: 'top-right',
  });
  assert.ok(topRightPath.includes('A 18 18 0 0 0'));
  assert.ok(topRightPath.endsWith('Z'));
});

test('AF_PRODUCTS, filterAfProductsByTag, HARDWARE_SOFTWARE_MATRIX, and TELEMETRY_UNITS match reference site', () => {
  assert.equal(AF_PRODUCTS.length, 3);
  assert.equal(filterAfProductsByTag('').length, 3);
  assert.equal(filterAfProductsByTag('همه کلاس‌ها').length, 3);
  assert.equal(filterAfProductsByTag('ناوگان سازمانی و توزیع').length, 1);
  assert.equal(filterAfProductsByTag('زنجیره سرد و ترانزیت (سنسوردار)').length, 1);
  assert.equal(filterAfProductsByTag('خودروی شخصی و پایه').length, 1);
  assert.equal(HARDWARE_SOFTWARE_MATRIX.length, 8);
  assert.equal(TELEMETRY_UNITS.length, 3);
});

test('generateSteppedFooterPath and generateInterlockingStatsPath generate complementary S-curves', () => {
  const params = {
    width: 1360,
    height: 150,
    outerRadius: 30,
    leftTabWidth: 360,
    stepDropHeight: 22,
    sCurveWidth: 64,
    tension: 0.5,
  };
  const footerPath = generateSteppedFooterPath(params);
  const statsPath = generateInterlockingStatsPath({ ...params, height: 180 });

  assert.ok(footerPath.startsWith('M 0 30'));
  assert.ok(footerPath.includes('L 360 0'));
  assert.ok(footerPath.includes('C 392 0, 392 22, 424 22'));
  assert.ok(statsPath.includes('C 392 180, 392 158, 360 158'));
  assert.ok(statsPath.endsWith('Z'));
});

test('generateReactCurveSnippet and ETEMADVAM_COLOR_TOKENS are complete', () => {
  const snippet = generateReactCurveSnippet(
    { width: 1360, height: 540, outerRadius: 38, notchWidth: 230, notchHeight: 84, notchRadius: 34 },
    { width: 1360, height: 150, outerRadius: 30, leftTabWidth: 360, stepDropHeight: 22, sCurveWidth: 64, tension: 0.5 }
  );
  assert.ok(snippet.includes('HERO_NOTCH_PATH'));
  assert.ok(snippet.includes('PRODUCT_CARD_NOTCH_PATH'));
  assert.ok(snippet.includes('STEPPED_FOOTER_PATH'));
  assert.equal(ETEMADVAM_COLOR_TOKENS.length, 8);
});

test('resolveSitePageFromLocation and SITE_PAGE_META handle all 5 production pages', () => {
  assert.equal(Object.keys(SITE_PAGE_META).length, 5);
  assert.equal(resolveSitePageFromLocation('/'), 'home');
  assert.equal(resolveSitePageFromLocation('/hardware'), 'hardware');
  assert.equal(resolveSitePageFromLocation('/software.html'), 'software');
  assert.equal(resolveSitePageFromLocation('/company/'), 'company');
  assert.equal(resolveSitePageFromLocation('/', '?page=contact'), 'contact');
  assert.equal(resolveSitePageFromLocation('/', '', '#software'), 'software');

  const roi = calculateFleetRoi({
    vehicleCount: 25,
    dailyKmPerVehicle: 180,
    fleetType: 'semi-heavy',
  });
  assert.ok(roi.monthlyDistanceKm > 0);
  assert.ok(roi.totalMonthlySavingsToman > 0);
  assert.equal(roi.efficiencyImprovementPercent, 21);
});


