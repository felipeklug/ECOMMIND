# 🚫 ARCHIVE BLOCKLIST - UI LEGACY

## ⚠️ PROIBIDO IMPORTAR DESTE DIRETÓRIO

Este diretório contém código UI legado que foi arquivado durante o reset da interface.

### 🚨 REGRAS OBRIGATÓRIAS:

1. **NUNCA** importe nada de `archive/`
2. **NUNCA** copie código deste diretório
3. **NUNCA** use como referência para novos componentes

### ✅ USE APENAS:

- `src/components/ui/` (shadcn/ui)
- `src/premium/` (componentes premium)
- `src/styles/` (novos tokens)

### 📁 CONTEÚDO ARQUIVADO:

- `ui_legacy/` - Componentes antigos
- `site_legacy/` - Landing page antiga
- `auth_legacy/` - Autenticação antiga
- `styles_legacy/` - Estilos antigos
- `stories_legacy/` - Storybook antigo

### 🎯 OBJETIVO:

Forçar uso da nova arquitetura premium e evitar regressão para padrões antigos.

---

**Data do arquivamento:** ${new Date().toISOString()}
**Motivo:** Reset completo da UI para baseline premium
