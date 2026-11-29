#!/usr/bin/env node
import { RecoveryEngine, renderSummary } from '../lib/engine.ts';
import { checkPhraseShape, formatReportLine, isHexKey } from '../lib/format.ts';

interface ParsedArgs {
  command: string;
  targets: string[];
  reveal: boolean;
  visibleWords: number;
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { command: 'help', targets: [], reveal: false, visibleWords: 2 };
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--reveal') {
      parsed.reveal = true;
    } else if (arg === '--visible' && i + 1 < argv.length) {
      const value = Number.parseInt(argv[i + 1], 10);
      parsed.visibleWords = Number.isFinite(value) && value >= 0 ? value : 2;
      i += 1;
    } else {
      rest.push(arg);
    }
  }
  if (rest.length > 0) {
    parsed.command = rest[0];
    parsed.targets = rest.slice(1);
  }
  return parsed;
}

function usage(): string {
  return [
    'defly-wallet-private <command> [options]',
    '',
    'Commands:',
    '  validate <phrase>   check BIP39 style word count and shape',
    '  key <hex>           check key material length and alphabet',
    '  scan <file>         scan a backup file line by line',
    '  help                show this message',
    '',
    'Options:',
    '  --reveal            print full values instead of masked previews',
    '  --visible <n>       words shown per phrase when masked (default 2)',
  ].join('\n');
}

function runValidate(targets: string[]): number {
  const phrase = targets.join(' ');
  const shape = checkPhraseShape(phrase);
  console.log(formatReportLine('words', String(shape.count)));
  console.log(formatReportLine('valid', shape.valid ? 'yes' : 'no'));
  console.log(formatReportLine('detail', shape.reason));
  return shape.valid ? 0 : 1;
}

function runKey(targets: string[]): number {
  const value = targets[0] ?? '';
  const ok = isHexKey(value);
  console.log(formatReportLine('key', ok ? 'valid shape' : 'invalid shape'));
  return ok ? 0 : 1;
}

function runScan(targets: string[], reveal: boolean, visibleWords: number): number {
  if (targets.length === 0) {
    console.error('scan requires at least one file path');
    return 2;
  }
  const engine = new RecoveryEngine({ reveal, visibleWords });
  const summaries = engine.scanFiles(targets);
  for (const summary of summaries) {
    console.log(renderSummary(summary));
  }
  const invalid = summaries.reduce((acc, item) => acc + item.invalid, 0);
  return invalid === 0 ? 0 : 1;
}

function main(argv: string[]): number {
  const args = parseArgs(argv);
  switch (args.command) {
    case 'validate':
      return runValidate(args.targets);
    case 'key':
      return runKey(args.targets);
    case 'scan':
      return runScan(args.targets, args.reveal, args.visibleWords);
    case 'help':
    default:
      console.log(usage());
      return 0;
  }
}

process.exitCode = main(process.argv.slice(2));
