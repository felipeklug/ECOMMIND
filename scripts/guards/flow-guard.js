#!/usr/bin/env node

/**
 * Flow Guard - Teste E2E do funil completo
 * 
 * Testa o fluxo:
 * Landing → Signup → Login → Dashboard
 */

const puppeteer = require('puppeteer')

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'
const TEST_EMAIL = 'test@ecommind.com.br'
const TEST_PASSWORD = 'test123456'
const TEST_NAME = 'Usuário Teste'

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function testLandingPage(page) {
  console.log('🔍 Testando Landing Page...')
  
  await page.goto(BASE_URL, { waitUntil: 'networkidle2' })
  
  // Verifica se a página carregou
  const title = await page.title()
  if (!title.includes('ECOMMIND')) {
    throw new Error('Título da página não contém ECOMMIND')
  }
  
  // Verifica se o logo está presente
  const logo = await page.$('[alt*="ECOMMIND"], [aria-label*="ECOMMIND"]')
  if (!logo) {
    throw new Error('Logo ECOMMIND não encontrada')
  }
  
  // Verifica se há CTAs para signup
  const signupButtons = await page.$$('a[href="/signup"], button[href="/signup"]')
  if (signupButtons.length === 0) {
    throw new Error('Botões de signup não encontrados')
  }
  
  console.log('✅ Landing Page funcionando')
  return true
}

async function testSignupFlow(page) {
  console.log('🔍 Testando fluxo de Signup...')
  
  // Navega para signup
  await page.goto(`${BASE_URL}/signup`, { waitUntil: 'networkidle2' })
  
  // Verifica se a página de signup carregou
  const signupForm = await page.$('form')
  if (!signupForm) {
    throw new Error('Formulário de signup não encontrado')
  }
  
  // Verifica campos obrigatórios
  const nameInput = await page.$('input[name="name"], input[placeholder*="nome"], input[id*="name"]')
  const emailInput = await page.$('input[type="email"]')
  const passwordInput = await page.$('input[type="password"]')
  
  if (!nameInput || !emailInput || !passwordInput) {
    throw new Error('Campos obrigatórios do signup não encontrados')
  }
  
  // Verifica se há link para login
  const loginLink = await page.$('a[href="/login"]')
  if (!loginLink) {
    throw new Error('Link para login não encontrado')
  }
  
  console.log('✅ Página de Signup funcionando')
  return true
}

async function testLoginFlow(page) {
  console.log('🔍 Testando fluxo de Login...')
  
  // Navega para login
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' })
  
  // Verifica se a página de login carregou
  const loginForm = await page.$('form')
  if (!loginForm) {
    throw new Error('Formulário de login não encontrado')
  }
  
  // Verifica campos obrigatórios
  const emailInput = await page.$('input[type="email"]')
  const passwordInput = await page.$('input[type="password"]')
  
  if (!emailInput || !passwordInput) {
    throw new Error('Campos obrigatórios do login não encontrados')
  }
  
  // Verifica se há link para signup
  const signupLink = await page.$('a[href="/signup"]')
  if (!signupLink) {
    throw new Error('Link para signup não encontrado')
  }
  
  // Verifica se há link para reset
  const resetLink = await page.$('a[href="/reset"]')
  if (!resetLink) {
    throw new Error('Link para reset de senha não encontrado')
  }
  
  console.log('✅ Página de Login funcionando')
  return true
}

async function testResetFlow(page) {
  console.log('🔍 Testando fluxo de Reset...')
  
  // Navega para reset
  await page.goto(`${BASE_URL}/reset`, { waitUntil: 'networkidle2' })
  
  // Verifica se a página de reset carregou
  const resetForm = await page.$('form')
  if (!resetForm) {
    throw new Error('Formulário de reset não encontrado')
  }
  
  // Verifica campo de email
  const emailInput = await page.$('input[type="email"]')
  if (!emailInput) {
    throw new Error('Campo de email do reset não encontrado')
  }
  
  // Verifica se há link para voltar ao login
  const loginLink = await page.$('a[href="/login"]')
  if (!loginLink) {
    throw new Error('Link para voltar ao login não encontrado')
  }
  
  console.log('✅ Página de Reset funcionando')
  return true
}

async function testDashboardAccess(page) {
  console.log('🔍 Testando acesso ao Dashboard...')
  
  // Tenta acessar dashboard sem autenticação
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle2' })
  
  // Deve ser redirecionado para login
  const currentUrl = page.url()
  if (!currentUrl.includes('/login')) {
    throw new Error('Dashboard não está protegido - deveria redirecionar para login')
  }
  
  console.log('✅ Dashboard protegido corretamente')
  return true
}

async function testNavigationFlow(page) {
  console.log('🔍 Testando navegação entre páginas...')
  
  // Landing → Signup
  await page.goto(BASE_URL, { waitUntil: 'networkidle2' })
  const signupButton = await page.$('a[href="/signup"]')
  if (signupButton) {
    await signupButton.click()
    await page.waitForNavigation({ waitUntil: 'networkidle2' })
    
    if (!page.url().includes('/signup')) {
      throw new Error('Navegação Landing → Signup falhou')
    }
  }
  
  // Signup → Login
  const loginLink = await page.$('a[href="/login"]')
  if (loginLink) {
    await loginLink.click()
    await page.waitForNavigation({ waitUntil: 'networkidle2' })
    
    if (!page.url().includes('/login')) {
      throw new Error('Navegação Signup → Login falhou')
    }
  }
  
  // Login → Reset
  const resetLink = await page.$('a[href="/reset"]')
  if (resetLink) {
    await resetLink.click()
    await page.waitForNavigation({ waitUntil: 'networkidle2' })
    
    if (!page.url().includes('/reset')) {
      throw new Error('Navegação Login → Reset falhou')
    }
  }
  
  console.log('✅ Navegação entre páginas funcionando')
  return true
}

async function testResponsiveness(page) {
  console.log('🔍 Testando responsividade...')
  
  const viewports = [
    { width: 1920, height: 1080, name: 'Desktop' },
    { width: 768, height: 1024, name: 'Tablet' },
    { width: 375, height: 667, name: 'Mobile' }
  ]
  
  for (const viewport of viewports) {
    await page.setViewport(viewport)
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' })
    
    // Verifica se não há scroll horizontal
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth)
    const viewportWidth = viewport.width
    
    if (bodyWidth > viewportWidth + 10) { // 10px de tolerância
      throw new Error(`Scroll horizontal detectado em ${viewport.name}`)
    }
  }
  
  console.log('✅ Responsividade funcionando')
  return true
}

async function main() {
  console.log('🧪 FLOW GUARD - Testando fluxo completo E2E\n')
  
  let browser
  
  try {
    browser = await puppeteer.launch({
      headless: process.env.CI ? true : false,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })
    
    const page = await browser.newPage()
    
    // Configura user agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
    
    const tests = [
      () => testLandingPage(page),
      () => testSignupFlow(page),
      () => testLoginFlow(page),
      () => testResetFlow(page),
      () => testDashboardAccess(page),
      () => testNavigationFlow(page),
      () => testResponsiveness(page)
    ]
    
    let allPassed = true
    
    for (const test of tests) {
      try {
        await test()
        await delay(1000) // Pausa entre testes
      } catch (error) {
        console.error(`❌ ${error.message}`)
        allPassed = false
      }
      console.log('')
    }
    
    if (allPassed) {
      console.log('🎉 Todos os testes E2E passaram! Fluxo completo funcionando.')
      process.exit(0)
    } else {
      console.log('🚫 Alguns testes falharam! Corrija os problemas antes de fazer deploy.')
      process.exit(1)
    }
    
  } catch (error) {
    console.error('❌ Erro ao executar testes:', error.message)
    process.exit(1)
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

// Executa apenas se chamado diretamente
if (require.main === module) {
  main()
}

module.exports = { main }
