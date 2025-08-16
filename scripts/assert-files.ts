#!/usr/bin/env tsx
/**
 * Assert Files Script - Valida existência de arquivos importados
 * Usado para garantir que todos os imports existem antes de marcar PR como concluído
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Configuração
const PROJECT_ROOT = process.cwd();
const TARGET_FILES = [
  'src/app/page.tsx',
  'src/features/site/components/index.ts'
];

interface ImportInfo {
  importPath: string;
  resolvedPath: string;
  exists: boolean;
  line: number;
}

interface ValidationResult {
  file: string;
  imports: ImportInfo[];
  missingCount: number;
  totalCount: number;
}

/**
 * Resolve import path to absolute file path
 */
function resolveImportPath(importPath: string, fromFile: string): string {
  // Handle absolute imports (@/...)
  if (importPath.startsWith('@/')) {
    const relativePath = importPath.replace('@/', 'src/');
    return path.resolve(PROJECT_ROOT, relativePath);
  }
  
  // Handle relative imports (./... or ../...)
  if (importPath.startsWith('./') || importPath.startsWith('../')) {
    const fromDir = path.dirname(fromFile);
    return path.resolve(fromDir, importPath);
  }
  
  // Handle node_modules imports (skip validation)
  return '';
}

/**
 * Extract imports from TypeScript/JavaScript file
 */
function extractImports(filePath: string): ImportInfo[] {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    return [];
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const imports: ImportInfo[] = [];

  lines.forEach((line, index) => {
    // Match import statements
    const importMatch = line.match(/import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/);
    if (importMatch) {
      const importPath = importMatch[1];
      
      // Skip node_modules imports
      if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
        return;
      }

      const resolvedPath = resolveImportPath(importPath, filePath);
      if (!resolvedPath) return;

      // Check for .tsx, .ts, .js, .jsx extensions
      const possibleExtensions = ['.tsx', '.ts', '.js', '.jsx', '/index.ts', '/index.tsx'];
      let finalPath = resolvedPath;
      let exists = false;

      // Try exact path first
      if (fs.existsSync(resolvedPath)) {
        exists = true;
      } else {
        // Try with extensions
        for (const ext of possibleExtensions) {
          const pathWithExt = resolvedPath + ext;
          if (fs.existsSync(pathWithExt)) {
            finalPath = pathWithExt;
            exists = true;
            break;
          }
        }
      }

      imports.push({
        importPath,
        resolvedPath: finalPath,
        exists,
        line: index + 1
      });
    }
  });

  return imports;
}

/**
 * Validate all imports in a file
 */
function validateFile(filePath: string): ValidationResult {
  const absolutePath = path.resolve(PROJECT_ROOT, filePath);
  const imports = extractImports(absolutePath);
  const missingImports = imports.filter(imp => !imp.exists);

  return {
    file: filePath,
    imports,
    missingCount: missingImports.length,
    totalCount: imports.length
  };
}

/**
 * Main validation function
 */
function main() {
  console.log('🔍 ASSERT FILES - Validando imports...\n');

  let totalMissing = 0;
  let totalImports = 0;
  const results: ValidationResult[] = [];

  // Validate each target file
  for (const file of TARGET_FILES) {
    console.log(`📁 Validando: ${file}`);
    const result = validateFile(file);
    results.push(result);

    totalMissing += result.missingCount;
    totalImports += result.totalCount;

    if (result.missingCount === 0) {
      console.log(`  ✅ ${result.totalCount} imports OK`);
    } else {
      console.log(`  ❌ ${result.missingCount}/${result.totalCount} imports faltando:`);
      
      result.imports
        .filter(imp => !imp.exists)
        .forEach(imp => {
          console.log(`    Linha ${imp.line}: ${imp.importPath} → ${imp.resolvedPath}`);
        });
    }
    console.log('');
  }

  // Summary
  console.log('📊 RESUMO:');
  console.log(`  Total de imports: ${totalImports}`);
  console.log(`  Imports válidos: ${totalImports - totalMissing}`);
  console.log(`  Imports faltando: ${totalMissing}`);

  if (totalMissing === 0) {
    console.log('\n✅ ASSERT FILES: PASSOU - Todos os imports existem!');
    process.exit(0);
  } else {
    console.log('\n❌ ASSERT FILES: FALHOU - Imports faltando encontrados!');
    console.log('\n🔧 AÇÃO NECESSÁRIA:');
    console.log('  1. Crie os arquivos faltantes listados acima');
    console.log('  2. Ou corrija os caminhos de import');
    console.log('  3. Execute novamente: npm run assert-files');
    process.exit(1);
  }
}

// Execute if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { validateFile, extractImports, resolveImportPath };
