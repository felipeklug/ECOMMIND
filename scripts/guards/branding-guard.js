#!/usr/bin/env node

/**
 * Branding Guard - Valida uso da logo + paleta definida
 * 
 * Verifica se:
 * - Logo ECOMMIND está sendo usada
 * - Paleta de cores roxo/fúcsia/preto/branco está aplicada
 * - Design System está implementado
 */

const fs = require('fs')
const path = require('path')

const BRAND_COLORS = [
  '#6D28D9', // brand-600 (roxo principal)
  '#8B5CF6', // brand-500 (roxo claro)
  '#C084FC', // brand-400 (lavanda)
  '#E879F9', // brand-300 (fúcsia suave)
  '#F0ABFC', // brand-200 (fúcsia clara)
  '#DB2777', // accent-600 (fúcsia vívido)
  '#F472B6', // accent-400 (fúcsia médio)
  '#0C0714', // brand-950 (preto-violeta)
  '#140A24', // brand-900 (preto-violeta escuro)
  '#FFFFFF'  // branco
]

const REQUIRED_BRAND_FILES = [
  'src/components/brand/LogoMark.tsx',
  'src/components/brand/LogoWord.tsx',
  'src/components/brand/LogoLockup.tsx',
  'src/theme/tokens.json',
  'src/app/globals.css'
]

function checkBrandFiles() {
  console.log('🔍 Verificando arquivos de marca...')
  
  const missingFiles = []
  
  for (const filePath of REQUIRED_BRAND_FILES) {
    const fullPath = path.join(process.cwd(), filePath)
    if (!fs.existsSync(fullPath)) {
      missingFiles.push(filePath)
    }
  }
  
  if (missingFiles.length > 0) {
    console.error('❌ Arquivos de marca não encontrados:')
    missingFiles.forEach(file => {
      console.error(`   - ${file}`)
    })
    return false
  }
  
  console.log('✅ Arquivos de marca encontrados')
  return true
}

function checkLogoUsage() {
  console.log('🔍 Verificando uso da logo ECOMMIND...')
  
  const pagesToCheck = [
    'src/app/page.tsx',
    'src/app/login/page.tsx',
    'src/app/signup/page.tsx',
    'src/app/dashboard/page.tsx'
  ]
  
  let logoUsageFound = false
  
  for (const pagePath of pagesToCheck) {
    const fullPath = path.join(process.cwd(), pagePath)
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8')
      if (content.includes('LogoLockup') || content.includes('LogoMark') || content.includes('ECOMMIND')) {
        logoUsageFound = true
        break
      }
    }
  }
  
  if (!logoUsageFound) {
    console.error('❌ Logo ECOMMIND não encontrada nas páginas principais')
    console.log('💡 Use os componentes LogoLockup, LogoMark ou LogoWord')
    return false
  }
  
  console.log('✅ Logo ECOMMIND está sendo usada')
  return true
}

function checkColorPalette() {
  console.log('🔍 Verificando paleta de cores...')
  
  const cssFile = path.join(process.cwd(), 'src/app/globals.css')
  const tokensFile = path.join(process.cwd(), 'src/theme/tokens.json')
  
  if (!fs.existsSync(cssFile)) {
    console.error('❌ Arquivo globals.css não encontrado')
    return false
  }
  
  const cssContent = fs.readFileSync(cssFile, 'utf8')
  
  // Verifica se as cores da marca estão definidas
  const brandColorsInCSS = [
    '--brand-950',
    '--brand-900',
    '--brand-800',
    '--brand-700',
    '--brand-600',
    '--brand-500',
    '--brand-400',
    '--brand-300',
    '--brand-200',
    '--brand-100',
    '--accent-600',
    '--accent-400'
  ]
  
  const missingColors = []
  
  for (const color of brandColorsInCSS) {
    if (!cssContent.includes(color)) {
      missingColors.push(color)
    }
  }
  
  if (missingColors.length > 0) {
    console.error('❌ Cores da marca não definidas no CSS:')
    missingColors.forEach(color => {
      console.error(`   - ${color}`)
    })
    return false
  }
  
  // Verifica se o arquivo de tokens existe e contém as cores
  if (fs.existsSync(tokensFile)) {
    const tokensContent = fs.readFileSync(tokensFile, 'utf8')
    if (!tokensContent.includes('#6D28D9') || !tokensContent.includes('#DB2777')) {
      console.error('❌ Cores da marca não encontradas no arquivo de tokens')
      return false
    }
  }
  
  console.log('✅ Paleta de cores da marca configurada')
  return true
}

function checkDesignSystemUsage() {
  console.log('🔍 Verificando uso do Design System...')
  
  const componentFiles = [
    'src/app/login/page.tsx',
    'src/app/signup/page.tsx',
    'src/app/dashboard/page.tsx'
  ]
  
  let designSystemUsage = false
  
  for (const filePath of componentFiles) {
    const fullPath = path.join(process.cwd(), filePath)
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8')
      
      // Verifica se usa componentes do design system
      if (content.includes('@/components/ui/') || 
          content.includes('@/components/core/') || 
          content.includes('@/components/brand/')) {
        designSystemUsage = true
        break
      }
    }
  }
  
  if (!designSystemUsage) {
    console.error('❌ Design System não está sendo usado')
    console.log('💡 Use componentes de @/components/ui/, @/components/core/ e @/components/brand/')
    return false
  }
  
  console.log('✅ Design System está sendo usado')
  return true
}

function checkTailwindConfig() {
  console.log('🔍 Verificando configuração do Tailwind...')
  
  const tailwindFile = path.join(process.cwd(), 'tailwind.config.js')
  
  if (!fs.existsSync(tailwindFile)) {
    console.error('❌ Arquivo tailwind.config.js não encontrado')
    return false
  }
  
  const tailwindContent = fs.readFileSync(tailwindFile, 'utf8')
  
  // Verifica se as cores da marca estão no Tailwind
  if (!tailwindContent.includes('brand-') || !tailwindContent.includes('accent-')) {
    console.error('❌ Cores da marca não configuradas no Tailwind')
    return false
  }
  
  console.log('✅ Tailwind configurado com cores da marca')
  return true
}

function checkForbiddenColors() {
  console.log('🔍 Verificando cores não permitidas...')
  
  const filesToCheck = [
    'src/app/page.tsx',
    'src/app/login/page.tsx',
    'src/app/signup/page.tsx',
    'src/app/dashboard/page.tsx'
  ]
  
  const forbiddenColors = [
    'bg-blue-',
    'text-blue-',
    'bg-green-',
    'text-green-',
    'bg-red-',
    'text-red-',
    'bg-yellow-',
    'text-yellow-'
  ]
  
  let forbiddenFound = false
  
  for (const filePath of filesToCheck) {
    const fullPath = path.join(process.cwd(), filePath)
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8')
      
      for (const forbidden of forbiddenColors) {
        if (content.includes(forbidden)) {
          console.error(`❌ Cor não permitida encontrada em ${filePath}: ${forbidden}`)
          forbiddenFound = true
        }
      }
    }
  }
  
  if (forbiddenFound) {
    console.log('💡 Use apenas as cores da marca: brand-*, accent-*, text-*, surface-*')
    return false
  }
  
  console.log('✅ Apenas cores da marca estão sendo usadas')
  return true
}

function main() {
  console.log('🎨 BRANDING GUARD - Verificando identidade visual\n')
  
  const checks = [
    checkBrandFiles,
    checkLogoUsage,
    checkColorPalette,
    checkDesignSystemUsage,
    checkTailwindConfig,
    checkForbiddenColors
  ]
  
  let allPassed = true
  
  for (const check of checks) {
    if (!check()) {
      allPassed = false
    }
    console.log('')
  }
  
  if (allPassed) {
    console.log('🎉 Identidade visual aprovada! Marca ECOMMIND aplicada corretamente.')
    process.exit(0)
  } else {
    console.log('🚫 Problemas de marca encontrados! Corrija antes de continuar.')
    console.log('\n📚 Guia de marca: README-DESIGN-SYSTEM.md')
    process.exit(1)
  }
}

// Executa apenas se chamado diretamente
if (require.main === module) {
  main()
}

module.exports = { main }
