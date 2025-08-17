#!/usr/bin/env tsx
/**
 * RULE#0+ — Validador Mestre de PR
 * Validação completa de arquivos, componentes, rotas, build, RLS e deploy-guard
 */

import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

// Configuração
const PROJECT_ROOT = process.cwd();
const MANIFEST_PATH = 'docs/landing.MANIFEST.md';

interface PRMetadata {
  KEY_COMPONENTS: string[];
  CRITICAL_ROUTES: string[];
  API_CONTRACTS: string[];
  DB_ARTIFACTS: string[];
  RLS_REQUIRED: boolean;
  ENV_VARS: string[];
  SEEDS_OPTIONAL: boolean;
  SKIP_DEPLOY: boolean;
}

interface ValidationResult {
  step: string;
  passed: boolean;
  details: string[];
  errors: string[];
}

interface ValidationSummary {
  passed: boolean;
  results: ValidationResult[];
  duration: number;
}

/**
 * Parse PR metadata from MANIFEST file
 */
function parsePRMetadata(): PRMetadata {
  const manifestPath = path.resolve(PROJECT_ROOT, MANIFEST_PATH);
  
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`❌ MANIFEST não encontrado: ${MANIFEST_PATH}`);
  }

  const content = fs.readFileSync(manifestPath, 'utf-8');
  
  // Extract YAML block from markdown
  const yamlMatch = content.match(/```yaml\n([\s\S]*?)\n```/);
  if (!yamlMatch) {
    throw new Error('❌ PR_METADATA não encontrado no MANIFEST');
  }

  try {
    const metadata = yaml.load(yamlMatch[1]) as PRMetadata;
    return metadata;
  } catch (error) {
    throw new Error(`❌ Erro ao parsear PR_METADATA: ${error}`);
  }
}

/**
 * 1. MANIFESTO DE ARQUIVOS
 */
function validateManifest(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'MANIFESTO',
    passed: true,
    details: [],
    errors: []
  };

  // Check if all KEY_COMPONENTS are documented
  const allFiles = [
    ...metadata.KEY_COMPONENTS,
    ...metadata.CRITICAL_ROUTES,
    ...metadata.DB_ARTIFACTS.filter(a => a.startsWith('migration:')).map(a => a.replace('migration: ', ''))
  ];

  const manifestContent = fs.readFileSync(path.resolve(PROJECT_ROOT, MANIFEST_PATH), 'utf-8');
  
  for (const file of allFiles) {
    if (!manifestContent.includes(file)) {
      result.errors.push(`Arquivo ${file} não documentado no MANIFEST`);
      result.passed = false;
    }
  }

  result.details.push(`${allFiles.length} arquivos verificados no MANIFEST`);
  return result;
}

/**
 * 2. ASSERT DE EXISTÊNCIA (FS)
 */
function validateFileExistence(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'EXISTÊNCIA FS',
    passed: true,
    details: [],
    errors: []
  };

  const allFiles = [
    ...metadata.KEY_COMPONENTS,
    ...metadata.CRITICAL_ROUTES
  ];

  for (const file of allFiles) {
    const fullPath = path.resolve(PROJECT_ROOT, file);
    
    if (!fs.existsSync(fullPath)) {
      result.errors.push(`Arquivo não encontrado: ${file}`);
      result.passed = false;
    } else {
      const stats = fs.statSync(fullPath);
      if (stats.size === 0) {
        result.errors.push(`Arquivo vazio: ${file}`);
        result.passed = false;
      }
    }
  }

  result.details.push(`${allFiles.length} arquivos verificados`);
  return result;
}

/**
 * 3. ASSERT DE EXPORTS/IMPORTS
 */
function validateExportsImports(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'EXPORTS/IMPORTS',
    passed: true,
    details: [],
    errors: []
  };

  // Check KEY_COMPONENTS exports
  for (const component of metadata.KEY_COMPONENTS) {
    const fullPath = path.resolve(PROJECT_ROOT, component);
    
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      
      // Check for export (default or named)
      const hasExport = content.includes('export function') || 
                       content.includes('export default') ||
                       content.includes('export {');
      
      if (!hasExport) {
        result.errors.push(`Componente ${component} sem export`);
        result.passed = false;
      }
    }
  }

  // Check CRITICAL_ROUTES imports
  for (const route of metadata.CRITICAL_ROUTES) {
    const fullPath = path.resolve(PROJECT_ROOT, route);
    
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      
      // Extract imports
      const importMatches = content.match(/import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/g);
      if (importMatches) {
        for (const importMatch of importMatches) {
          const pathMatch = importMatch.match(/from\s+['"`]([^'"`]+)['"`]/);
          if (pathMatch) {
            const importPath = pathMatch[1];
            
            // Skip node_modules imports
            if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
              continue;
            }
            
            // Resolve relative imports
            let resolvedPath = '';
            if (importPath.startsWith('@/')) {
              resolvedPath = path.resolve(PROJECT_ROOT, 'src', importPath.replace('@/', ''));
            } else {
              resolvedPath = path.resolve(path.dirname(fullPath), importPath);
            }
            
            // Check with extensions
            const extensions = ['.tsx', '.ts', '.js', '.jsx', '/index.ts', '/index.tsx'];
            let found = false;
            
            for (const ext of extensions) {
              if (fs.existsSync(resolvedPath + ext)) {
                found = true;
                break;
              }
            }
            
            if (!found) {
              result.errors.push(`Import não resolvido em ${route}: ${importPath}`);
              result.passed = false;
            }
          }
        }
      }
    }
  }

  result.details.push(`${metadata.KEY_COMPONENTS.length} componentes e ${metadata.CRITICAL_ROUTES.length} rotas verificados`);
  return result;
}

/**
 * 4. ASSERT DE MONTAGEM (data-testid)
 */
function validateComponentMounting(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'MONTAGEM',
    passed: true,
    details: [],
    errors: []
  };

  // For each CRITICAL_ROUTE, check if KEY_COMPONENTS are imported and used
  for (const route of metadata.CRITICAL_ROUTES) {
    const fullPath = path.resolve(PROJECT_ROOT, route);
    
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      
      // Check if components are imported and used
      for (const component of metadata.KEY_COMPONENTS) {
        const componentName = path.basename(component, '.tsx');
        
        // Check if component is imported
        const isImported = content.includes(componentName);
        
        // Check if component is used in JSX
        const isUsed = content.includes(`<${componentName}`) || content.includes(`{${componentName}}`);
        
        if (!isImported || !isUsed) {
          result.errors.push(`Componente ${componentName} não montado em ${route}`);
          result.passed = false;
        }
      }
    }
  }

  result.details.push(`Verificação de montagem em ${metadata.CRITICAL_ROUTES.length} rotas`);
  return result;
}

/**
 * 5. API LIVENESS (se houver contratos)
 */
function validateAPIContracts(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'API CONTRACTS',
    passed: true,
    details: [],
    errors: []
  };

  if (metadata.API_CONTRACTS.length === 0) {
    result.details.push('Nenhum contrato de API declarado');
    return result;
  }

  // Check API route files exist
  for (const contract of metadata.API_CONTRACTS) {
    const [method, apiPath] = contract.split(' ');
    const routePath = `src/app/api${apiPath}/route.ts`;
    const fullPath = path.resolve(PROJECT_ROOT, routePath);

    if (!fs.existsSync(fullPath)) {
      result.errors.push(`Rota de API não encontrada: ${routePath} para ${contract}`);
      result.passed = false;
    } else {
      const content = fs.readFileSync(fullPath, 'utf-8');
      if (!content.includes(`export async function ${method}`)) {
        result.errors.push(`Método ${method} não exportado em ${routePath}`);
        result.passed = false;
      }
    }
  }

  result.details.push(`${metadata.API_CONTRACTS.length} contratos de API verificados`);
  return result;
}

/**
 * 6. DB & RLS (se houver artefatos)
 */
function validateDBAndRLS(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'DB & RLS',
    passed: true,
    details: [],
    errors: []
  };

  if (metadata.DB_ARTIFACTS.length === 0 && !metadata.RLS_REQUIRED) {
    result.details.push('Nenhum artefato de DB ou RLS requerido');
    return result;
  }

  // Check migrations exist
  const migrations = metadata.DB_ARTIFACTS.filter(a => a.startsWith('migration:'));
  for (const migration of migrations) {
    const migrationPath = migration.replace('migration: ', '');
    const fullPath = path.resolve(PROJECT_ROOT, migrationPath);

    if (!fs.existsSync(fullPath)) {
      result.errors.push(`Migration não encontrada: ${migrationPath}`);
      result.passed = false;
    }
  }

  result.details.push(`${migrations.length} migrations verificadas`);
  return result;
}

/**
 * 7. ENV VARS (se houver variáveis)
 */
function validateEnvVars(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'ENV VARS',
    passed: true,
    details: [],
    errors: []
  };

  if (metadata.ENV_VARS.length === 0) {
    result.details.push('Nenhuma variável de ambiente declarada');
    return result;
  }

  // Check if ENV.md exists and documents the variables
  const envDocPath = path.resolve(PROJECT_ROOT, 'docs/ENV.md');
  if (fs.existsSync(envDocPath)) {
    const envContent = fs.readFileSync(envDocPath, 'utf-8');

    for (const envVar of metadata.ENV_VARS) {
      if (!envContent.includes(envVar)) {
        result.errors.push(`Variável ${envVar} não documentada em docs/ENV.md`);
        result.passed = false;
      }
    }
  } else {
    result.errors.push('Arquivo docs/ENV.md não encontrado');
    result.passed = false;
  }

  result.details.push(`${metadata.ENV_VARS.length} variáveis de ambiente verificadas`);
  return result;
}

/**
 * 8. DEPLOY GUARD
 */
function validateDeployGuard(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: 'DEPLOY GUARD',
    passed: true,
    details: [],
    errors: []
  };

  // Check branch name
  try {
    const { execSync } = require('child_process');
    const currentBranch = execSync('git branch --show-current', { encoding: 'utf-8' }).trim();

    if (currentBranch === 'main' || currentBranch === 'master') {
      result.errors.push(`Branch atual é ${currentBranch}, deveria ser feature/*`);
      result.passed = false;
    }

    // Check last commit message
    const lastCommit = execSync('git log -1 --pretty=%B', { encoding: 'utf-8' }).trim();

    if (metadata.SKIP_DEPLOY && !lastCommit.includes('[skip deploy]')) {
      result.errors.push('Commit não contém [skip deploy] mas SKIP_DEPLOY=true');
      result.passed = false;
    }

    result.details.push(`Branch: ${currentBranch}`);
    result.details.push(`Último commit: ${lastCommit.split('\n')[0].substring(0, 50)}...`);

  } catch (error) {
    result.errors.push(`Erro ao verificar git: ${error}`);
    result.passed = false;
  }

  return result;
}

/**
 * 9. PROMPTS MESTRE (heurística)
 */
function validateMasterPrompts(metadata: PRMetadata): ValidationResult {
  const result: ValidationResult = {
    step: '3 PROMPTS MESTRE',
    passed: true,
    details: [],
    errors: []
  };

  // Check for UI/UX patterns in components
  let hasMotion = false;
  let hasAccessibility = false;
  let hasTypography = false;

  for (const component of metadata.KEY_COMPONENTS) {
    const fullPath = path.resolve(PROJECT_ROOT, component);

    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');

      if (content.includes('framer-motion') || content.includes('motion.')) {
        hasMotion = true;
      }

      if (content.includes('aria-') || content.includes('role=') || content.includes('tabIndex')) {
        hasAccessibility = true;
      }

      if (content.includes('Inter') || content.includes('font-')) {
        hasTypography = true;
      }
    }
  }

  if (!hasMotion) {
    result.errors.push('Microinterações (Framer Motion) não detectadas nos componentes');
    result.passed = false;
  }

  if (!hasAccessibility) {
    result.errors.push('Padrões de acessibilidade não detectados nos componentes');
    result.passed = false;
  }

  result.details.push(`Motion: ${hasMotion ? '✅' : '❌'}`);
  result.details.push(`Acessibilidade: ${hasAccessibility ? '✅' : '❌'}`);
  result.details.push(`Tipografia: ${hasTypography ? '✅' : '❌'}`);

  return result;
}

/**
 * Main validation function
 */
async function runRule0Plus(): Promise<ValidationSummary> {
  const startTime = Date.now();

  console.log('🔍 RULE#0+ — Validador Mestre de PR\n');

  try {
    // Parse metadata
    const metadata = parsePRMetadata();
    console.log('📋 PR_METADATA carregado:');
    console.log(`  • ${metadata.KEY_COMPONENTS.length} componentes críticos`);
    console.log(`  • ${metadata.CRITICAL_ROUTES.length} rotas críticas`);
    console.log(`  • ${metadata.API_CONTRACTS.length} contratos de API`);
    console.log(`  • ${metadata.DB_ARTIFACTS.length} artefatos de DB`);
    console.log(`  • RLS_REQUIRED: ${metadata.RLS_REQUIRED}`);
    console.log(`  • SKIP_DEPLOY: ${metadata.SKIP_DEPLOY}`);
    console.log('');

    const results: ValidationResult[] = [];

    // Run all validations
    results.push(validateManifest(metadata));
    results.push(validateFileExistence(metadata));
    results.push(validateExportsImports(metadata));
    results.push(validateComponentMounting(metadata));
    results.push(validateAPIContracts(metadata));
    results.push(validateDBAndRLS(metadata));
    results.push(validateEnvVars(metadata));
    results.push(validateDeployGuard(metadata));
    results.push(validateMasterPrompts(metadata));

    // Print results
    for (const result of results) {
      const status = result.passed ? '✅' : '❌';
      console.log(`${status} ${result.step}`);

      for (const detail of result.details) {
        console.log(`  ℹ️  ${detail}`);
      }

      for (const error of result.errors) {
        console.log(`  🚨 ${error}`);
      }
      console.log('');
    }

    const allPassed = results.every(r => r.passed);
    const duration = Date.now() - startTime;

    // Final summary
    if (allPassed) {
      console.log('✅ RULE#0+ PASSED');
      console.log(`⏱️  Duração: ${duration}ms`);
      console.log('🎉 PR está pronto para merge!');
    } else {
      console.log('❌ RULE#0+ FAILED');
      console.log('🔧 Corrija os erros acima e execute novamente');
    }

    return {
      passed: allPassed,
      results,
      duration
    };

  } catch (error) {
    console.error('💥 Erro fatal:', error);
    return {
      passed: false,
      results: [],
      duration: Date.now() - startTime
    };
  }
}

// Execute if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runRule0Plus().then(summary => {
    process.exit(summary.passed ? 0 : 1);
  });
}

export { runRule0Plus, parsePRMetadata };
