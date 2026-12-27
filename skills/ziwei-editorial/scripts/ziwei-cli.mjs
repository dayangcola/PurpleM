#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { calculateBondBaseline, calculateChartWithIztro } from '../../../shared/ziwei/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const iztroPath = path.resolve(__dirname, '../../../shared/ziwei/iztro.min.js');
const sandbox = { self: {} };
sandbox.self = sandbox;
vm.runInNewContext(fs.readFileSync(iztroPath, 'utf8'), sandbox);
const iztro = sandbox.iztro;

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

const [command, ...rest] = process.argv.slice(2);
const flags = parseArgs(rest);

if (command === 'chart') {
  if (!flags.date) {
    console.error('Usage: ziwei-cli.mjs chart --date YYYY-MM-DD [--hour 12] [--gender female|male] [--name You]');
    process.exit(1);
  }
  const chart = calculateChartWithIztro(iztro, {
    name: flags.name || 'You',
    birthDate: flags.date,
    birthHour: Number(flags.hour ?? 12),
    gender: flags.gender === 'male' ? 'male' : 'female',
  });
  console.log(JSON.stringify(chart, null, 2));
} else if (command === 'bond') {
  if (!flags['a-date'] || !flags['b-date']) {
    console.error('Usage: ziwei-cli.mjs bond --a-date YYYY-MM-DD --b-date YYYY-MM-DD [options]');
    process.exit(1);
  }
  const chartA = calculateChartWithIztro(iztro, {
    name: flags['a-name'] || 'Person A',
    birthDate: flags['a-date'],
    birthHour: Number(flags['a-hour'] ?? 12),
    gender: flags['a-gender'] === 'male' ? 'male' : 'female',
  });
  const chartB = calculateChartWithIztro(iztro, {
    name: flags['b-name'] || 'Person B',
    birthDate: flags['b-date'],
    birthHour: Number(flags['b-hour'] ?? 12),
    gender: flags['b-gender'] === 'male' ? 'male' : 'female',
  });
  const baseline = calculateBondBaseline(chartA, chartB);
  console.log(
    JSON.stringify(
      {
        personA: { profile: chartA.profile, bigThree: chartA.bigThree, aiSummary: chartA.aiSummary },
        personB: { profile: chartB.profile, bigThree: chartB.bigThree, aiSummary: chartB.aiSummary },
        baseline,
      },
      null,
      2
    )
  );
} else {
  console.error('Commands:\n  chart  Compute a single Zi Wei Dou Shu chart\n  bond   Compute a two-person Zi Wei compatibility baseline');
  process.exit(1);
}
