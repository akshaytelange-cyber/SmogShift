// Reproducible engineering-quality measurements for any checkout of this repository.
// Usage: node scripts/quality-metrics.mjs [--json]
// Reads source files only: it makes no network calls and changes no files.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ESLint } from 'eslint';
import ts from 'typescript';

const root = process.cwd();
const CODE = /\.(ts|tsx|mjs|js)$/;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === 'node_modules' || name === 'dist') return [];
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function lineStats(dir) {
  const files = walk(join(root, dir)).filter((file) => CODE.test(file));
  let lines = 0;
  let maxLength = 0;
  let over120 = 0;
  let over160 = 0;
  for (const file of files) {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      lines += 1;
      maxLength = Math.max(maxLength, line.length);
      if (line.length > 120) over120 += 1;
      if (line.length > 160) over160 += 1;
    }
  }
  return { files: files.length, lines, maxLength, over120, over160 };
}

async function complexity(patterns) {
  const eslint = new ESLint({
    overrideConfig: {
      rules: {
        complexity: ['warn', 10],
        'max-statements-per-line': ['warn', { max: 1 }],
        'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
        'max-depth': ['warn', 4],
      },
    },
  });
  const results = await eslint.lintFiles(patterns);
  const counts = {
    complexityOver10: 0,
    maxComplexity: 0,
    multiStatementLines: 0,
    functionsOver60Lines: 0,
    depthOver4: 0,
    errors: 0,
  };
  const worst = [];
  for (const result of results) {
    for (const message of result.messages) {
      if (message.severity === 2) counts.errors += 1;
      if (message.ruleId === 'complexity') {
        counts.complexityOver10 += 1;
        const value = Number(/complexity of (\d+)/.exec(message.message)?.[1] ?? 0);
        counts.maxComplexity = Math.max(counts.maxComplexity, value);
        worst.push({
          file: relative(root, result.filePath).replaceAll('\\', '/'),
          line: message.line,
          value,
        });
      }
      if (message.ruleId === 'max-statements-per-line') counts.multiStatementLines += 1;
      if (message.ruleId === 'max-lines-per-function') counts.functionsOver60Lines += 1;
      if (message.ruleId === 'max-depth') counts.depthOver4 += 1;
    }
  }
  worst.sort((a, b) => b.value - a.value);
  return { ...counts, worst: worst.slice(0, 8) };
}

function typeProbe(flags) {
  const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
  try {
    execFileSync(process.execPath, [tsc, '--noEmit', '-p', '.', ...flags], {
      stdio: 'pipe',
      encoding: 'utf8',
    });
    return 0;
  } catch (error) {
    return (String(error.stdout).match(/error TS\d+/g) ?? []).length;
  }
}

// Counts `value as Type` and `<Type>value` assertions with the TypeScript parser, excluding `as const`.
function typeAssertions(dir) {
  let count = 0;
  for (const file of walk(join(root, dir)).filter((name) => /\.tsx?$/.test(name))) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    const visit = (node) => {
      const isConst = ts.isAsExpression(node) && node.type.getText(source) === 'const';
      if ((ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) && !isConst) count += 1;
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return count;
}

const areas = Object.fromEntries(
  ['src', 'tests', 'scripts', 'demo'].map((dir) => [dir, lineStats(dir)]),
);
const metrics = {
  commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
  areas,
  complexity: {
    src: await complexity(['src/**/*.{ts,tsx}']),
    tooling: await complexity(['scripts/**/*.{ts,mjs}', 'demo/**/*.mjs']),
  },
  typescript: {
    baseline: typeProbe([]),
    unusedAndReturns: typeProbe([
      '--noUnusedLocals',
      '--noUnusedParameters',
      '--noImplicitReturns',
      '--noFallthroughCasesInSwitch',
    ]),
    exactOptionalPropertyTypes: typeProbe(['--exactOptionalPropertyTypes']),
    noUncheckedIndexedAccess: typeProbe(['--noUncheckedIndexedAccess']),
    typeAssertionsInSrc: typeAssertions('src'),
  },
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(metrics, null, 2));
} else {
  console.log(`commit ${metrics.commit}`);
  for (const [dir, stats] of Object.entries(areas)) {
    console.log(
      `${dir.padEnd(8)} files ${stats.files}  lines ${stats.lines}  max ${stats.maxLength}  >120 ${stats.over120}  >160 ${stats.over160}`,
    );
  }
  for (const [scope, value] of Object.entries(metrics.complexity)) {
    const { worst, ...counts } = value;
    console.log(`${scope.padEnd(8)} ${JSON.stringify(counts)}`);
    for (const item of worst) console.log(`         ${item.value}  ${item.file}:${item.line}`);
  }
  console.log(`typescript ${JSON.stringify(metrics.typescript)}`);
}
