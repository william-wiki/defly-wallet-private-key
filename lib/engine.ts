import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkPhraseShape, isHexKey, maskKey, maskPhrase } from './format.ts';

export type FindingKind = 'phrase' | 'key' | 'unknown';

export interface Finding {
  line: number;
  kind: FindingKind;
  valid: boolean;
  detail: string;
  preview: string;
  fingerprint: string;
}

export interface ScanSummary {
  source: string;
  total: number;
  valid: number;
  invalid: number;
  findings: Finding[];
}

export interface EngineOptions {
  reveal: boolean;
  visibleWords: number;
}

export class RecoveryEngine {
  private readonly options: EngineOptions;

  constructor(options: Partial<EngineOptions> = {}) {
    this.options = {
      reveal: options.reveal ?? false,
      visibleWords: options.visibleWords ?? 2,
    };
  }

  fingerprint(value: string): string {
    return createHash('sha256').update(value, 'utf8').digest('hex').slice(0, 16);
  }

  classify(entry: string): { kind: FindingKind; valid: boolean; detail: string; preview: string } {
    const trimmed = entry.trim();
    if (trimmed.length === 0) {
      return { kind: 'unknown', valid: false, detail: 'blank entry', preview: '' };
    }
    const looksLikeKey = isHexKey(trimmed) && !/\s/.test(trimmed);
    if (looksLikeKey) {
      const preview = this.options.reveal ? trimmed : maskKey(trimmed);
      return { kind: 'key', valid: true, detail: 'hex key material', preview };
    }
    const shape = checkPhraseShape(trimmed);
    if (shape.count >= 3) {
      const preview = this.options.reveal
        ? shape.words.join(' ')
        : maskPhrase(shape.words, this.options.visibleWords);
      return {
        kind: 'phrase',
        valid: shape.valid,
        detail: `${shape.count} words, ${shape.reason}`,
        preview,
      };
    }
    return { kind: 'unknown', valid: false, detail: 'unrecognized entry', preview: trimmed.slice(0, 12) };
  }

  scanText(text: string, source: string): ScanSummary {
    const lines = text.split(/\r?\n/);
    const findings: Finding[] = [];
    lines.forEach((raw, index) => {
      if (raw.trim().length === 0) {
        return;
      }
      const result = this.classify(raw);
      findings.push({
        line: index + 1,
        kind: result.kind,
        valid: result.valid,
        detail: result.detail,
        preview: result.preview,
        fingerprint: this.fingerprint(raw.trim()),
      });
    });
    const valid = findings.filter((item) => item.valid).length;
    return {
      source,
      total: findings.length,
      valid,
      invalid: findings.length - valid,
      findings,
    };
  }

  scanFile(path: string): ScanSummary {
    const text = readFileSync(path, 'utf8');
    return this.scanText(text, path);
  }

  scanFiles(paths: string[]): ScanSummary[] {
    return paths.map((path) => this.scanFile(path));
  }
}

export function renderSummary(summary: ScanSummary): string {
  const rows = summary.findings.map((item) => {
    const status = item.valid ? 'ok' : 'bad';
    return `line ${item.line} ${item.kind} ${status} ${item.fingerprint} ${item.preview}`;
  });
  const header = `${summary.source}: ${summary.valid} valid, ${summary.invalid} invalid`;
  return [header, ...rows].join('\n');
}
