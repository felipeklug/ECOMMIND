#!/usr/bin/env node

const { execSync } = require('child_process');

/**
 * DeployGuard - Prevents unnecessary deploys for copy-only changes
 *
 * Rules:
 * - If only content/copy files changed, skip deploy and create preview
 * - If code files changed, proceed with normal deploy
 * - Batch copy changes every 2 hours
 */

const COPY_ONLY_PATTERNS = [
  /^content\//,
  /^src\/i18n\//,
  /^public\/copy\//,
  /\.md$/,
  /\.txt$/,
  /copy\.json$/
];

const CODE_PATTERNS = [
  /\.tsx?$/,
  /\.jsx?$/,
  /\.css$/,
  /\.scss$/,
  /package\.json$/,
  /tailwind\.config/,
  /next\.config/
];

class DeployGuard {
  constructor() {
    this.changedFiles = this.getChangedFiles();
    this.isCopyOnly = this.analyzeCopyOnly();
  }

  getChangedFiles() {
    try {
      const output = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' });
      return output.split('\n').filter(file => file.trim());
    } catch (error) {
      console.log('⚠️  Could not get git diff, proceeding with deploy');
      return [];
    }
  }
  analyzeCopyOnly() {
    if (this.changedFiles.length === 0) return false;

    const copyFiles = this.changedFiles.filter(file =>
      COPY_ONLY_PATTERNS.some(pattern => pattern.test(file))
    );

    const codeFiles = this.changedFiles.filter(file =>
      CODE_PATTERNS.some(pattern => pattern.test(file))
    );

    // If we have code changes, always deploy
    if (codeFiles.length > 0) return false;

    // If we only have copy changes, consider skipping
    return copyFiles.length > 0 && codeFiles.length === 0;
  }

  shouldSkipDeploy() {
    if (!this.isCopyOnly) return false;

    // Check if we should batch copy changes
    const lastDeployTime = this.getLastDeployTime();
    const now = Date.now();
    const twoHours = 2 * 60 * 60 * 1000;

    return (now - lastDeployTime) < twoHours;
  }

  getLastDeployTime() {
    try {
      // In a real implementation, you'd check your deployment system
      // For now, return a time that allows deployment
      return Date.now() - (3 * 60 * 60 * 1000); // 3 hours ago
    } catch (error) {
      return 0; // Allow deployment if we can't determine last deploy time
    }
  }

function checkRequiredFiles() {
  console.log('🔍 Verificando arquivos de autenticação...')
  
  const missingFiles = []
  
  for (const filePath of REQUIRED_FILES) {
    const fullPath = path.join(process.cwd(), filePath)
    if (!fs.existsSync(fullPath)) {
      missingFiles.push(filePath)
    }
  }
  
  if (missingFiles.length > 0) {
    console.error('❌ Arquivos de autenticação não encontrados:')
    missingFiles.forEach(file => {
      console.error(`   - ${file}`)
    })
    return false
  }
  
  console.log('✅ Arquivos de autenticação encontrados')
  return true
}

function checkSupabaseConfiguration() {
  console.log('🔍 Verificando configuração do Supabase...')
  
  const clientFile = path.join(process.cwd(), 'src/lib/supabase/client.ts')
  const serverFile = path.join(process.cwd(), 'src/lib/supabase/server.ts')
  
  try {
    const clientContent = fs.readFileSync(clientFile, 'utf8')
    const serverContent = fs.readFileSync(serverFile, 'utf8')
    
    // Verifica se os arquivos contêm as importações corretas
    if (!clientContent.includes('createBrowserClient')) {
      console.error('❌ Configuração do cliente Supabase incorreta')
      return false
    }
    
    if (!serverContent.includes('createServerClient')) {
      console.error('❌ Configuração do servidor Supabase incorreta')
      return false
    }
    
    console.log('✅ Configuração do Supabase válida')
    return true
  } catch (error) {
    console.error('❌ Erro ao verificar configuração do Supabase:', error.message)
    return false
  }
}

function checkAuthFlow() {
  console.log('🔍 Verificando fluxo de autenticação...')
  
  const middlewareFile = path.join(process.cwd(), 'src/middleware.ts')
  
  try {
    const middlewareContent = fs.readFileSync(middlewareFile, 'utf8')
    
    // Verifica se o middleware inclui proteção de rotas
    if (!middlewareContent.includes('dashboard') || !middlewareContent.includes('login')) {
      console.error('❌ Middleware de autenticação não configurado corretamente')
      return false
    }
    
    console.log('✅ Fluxo de autenticação configurado')
    return true
  } catch (error) {
    console.error('❌ Erro ao verificar middleware:', error.message)
    return false
  }
}

function main() {
  console.log('🛡️  DEPLOY GUARD - Verificando configuração de autenticação\n')
  
  const checks = [
    checkEnvironmentVariables,
    checkRequiredFiles,
    checkSupabaseConfiguration,
    checkAuthFlow
  ]
  
  let allPassed = true
  
  for (const check of checks) {
    if (!check()) {
      allPassed = false
    }
    console.log('')
  }
  
  if (allPassed) {
    console.log('🎉 Todas as verificações passaram! Deploy autorizado.')
    process.exit(0)
  } else {
    console.log('🚫 Deploy bloqueado! Corrija os problemas acima antes de fazer deploy.')
    console.log('\n📚 Documentação: https://supabase.com/docs/guides/auth')
    process.exit(1)
  }
}

// Executa apenas se chamado diretamente
if (require.main === module) {
  main()
}

module.exports = { main }
