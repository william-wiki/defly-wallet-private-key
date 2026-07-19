#!/usr/bin/env node
import { RecoveryEngine, renderSummary } from '../lib/engine.ts';
import { checkPhraseShape, formatReportLine, isHexKey } from '../lib/format.ts';

interface ParsedArgs {
  command: string;
