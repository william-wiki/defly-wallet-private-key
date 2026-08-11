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
