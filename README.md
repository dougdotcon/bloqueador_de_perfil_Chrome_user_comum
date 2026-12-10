<div align="center">

<img src="icons/128.png" width="96" alt="Profile Lock logo">

# 🔐 Profile Lock — Bloqueador de Perfil do Chrome

**Proteja seu perfil do Google Chrome com uma senha local contra acessos casuais.**

**Chrome profile password lock for everyday users.**

![Version](https://img.shields.io/badge/version-1.0.0-2563eb)
![Chrome](https://img.shields.io/badge/Chrome-120%2B-4285F4?logo=googlechrome&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-16a34a)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=black)
![Privacy](https://img.shields.io/badge/privacy-local_only-0f766e)
![PBKDF2](https://img.shields.io/badge/PBKDF2-SHA256-64748b)
[![Stars](https://img.shields.io/github/stars/dougdotcon/bloqueador_de_perfil_Chrome_user_comum?style=flat)](https://github.com/dougdotcon/bloqueador_de_perfil_Chrome_user_comum/stargazers)

[⬇️ Baixar ZIP](https://github.com/dougdotcon/bloqueador_de_perfil_Chrome_user_comum/archive/refs/heads/main.zip) · [Instalação](#instalação) · [Segurança](#segurança-e-limitações) · [English](#english)

</div>

## O que é?

Uma extensão gratuita para Google Chrome, voltada a usuários comuns que compartilham um computador e querem reduzir o acesso casual ao seu perfil do navegador. Ao iniciar uma sessão do Chrome, o Profile Lock solicita uma senha própria antes de liberar a navegação HTTP/HTTPS. Não exige conta, servidor, assinatura ou internet para autenticar.

> [!IMPORTANT]
> Não é uma autenticação nativa do Chrome, não impede a abertura da janela e não protege contra usuários capazes de desativar extensões. É uma camada de privacidade voluntária, não um mecanismo de segurança do sistema operacional.

## Recursos

- Bloqueio automático na inicialização completa do Chrome.
- Cadastro local de senha de 8 a 256 caracteres.
- Bloqueio manual pelo ícone da extensão.
- Bloqueio de novas navegações HTTP/HTTPS por regras declarativas e redirecionamento de abas.
- PBKDF2-SHA256 com 600.000 iterações e salt aleatório de 128 bits.
- Espera progressiva após cinco erros (30 segundos a 5 minutos).
- Interface em português, sem telemetria nem dependências externas em execução.

## Como funciona

```mermaid
flowchart TD
 A[Iniciar Chrome] --> B[Regra estática bloqueia navegação HTTP/HTTPS]
 B --> C{Senha cadastrada?}
 C -- Não --> D[Cadastrar senha]
 C -- Sim --> E[Solicitar senha]
 E --> F{Senha válida?}
 F -- Não --> G[Contabilizar erro e aplicar espera]
 G --> E
 F -- Sim --> H[Liberar navegação na sessão]
 D --> H
 H --> I{Bloqueio manual ou reinício completo?}
 I -- Sim --> B
```

## Instalação

1. [Baixe o ZIP do repositório](https://github.com/dougdotcon/bloqueador_de_perfil_Chrome_user_comum/archive/refs/heads/main.zip) e extraia em uma pasta permanente.
2. Abra o perfil do Chrome que deseja proteger.
3. Digite `chrome://extensions/` na barra de endereços.
4. Ative **Modo do desenvolvedor**.
5. Clique em **Carregar sem compactação** e escolha a pasta extraída que contém `manifest.json`.
6. Cadastre a senha e confirme.
7. Encerre completamente o Chrome e abra novamente para testar.
8. Fixe o ícone da extensão para bloquear manualmente.

Não publicado na Chrome Web Store. Requer Chrome 120 ou superior. Se o Chrome continuar executando em segundo plano, fechar uma janela pode não bloquear a sessão.

## Segurança e limitações

| Recurso | Escopo |
|---|---|
| Senha local | Hash derivado com PBKDF2; não armazenada em texto puro |
| HTTP/HTTPS | Novas navegações principais bloqueadas antes da liberação |
| Abas abertas | Redirecionamento e tentativa de restauração; pode haver breve exposição |
| Dados do perfil | Não criptografa histórico, cookies, arquivos ou senhas salvas |
| Administração | Páginas internas, desativação e remoção permanecem disponíveis |
| Outros perfis | Não bloqueia convidado, anônimo, outros perfis ou navegadores |

Se esquecer a senha, remova e reinstale a extensão para limpar a configuração. O redirecionamento pode descartar formulários não salvos. Teste em um perfil separado. Para proteção efetiva de dados sensíveis, utilize contas separadas do sistema operacional, senha de sessão e criptografia de disco.

## Arquitetura

| Arquivo | Responsabilidade |
|---|---|
| `manifest.json` | Manifest V3 e permissões |
| `background.js` | Estado da sessão, eventos, bloqueio e autenticação |
| `crypto.js` | Derivação e verificação da senha |
| `rules.json` | Regra estática de bloqueio HTTP/HTTPS |
| `lock.html`, `lock.js`, `style.css` | Interface de bloqueio |
| `icons/` | Ícones da extensão |
| `tests/auth.test.mjs` | Testes de autenticação com APIs simuladas |

Permissões: `storage` para credenciais e estado local; `tabs` para administrar abas; `declarativeNetRequest` para bloquear navegações. Não há envio de dados para servidores.

## Testes e desenvolvimento

Node.js 22 ou superior:

```bash
node --experimental-default-type=module tests/auth.test.mjs
```

Os testes simulam as APIs Chrome; não equivalem a teste de integração no navegador. A validação real em Chromium permanece pendente devido a políticas administrativas no ambiente de desenvolvimento.

## English

**Profile Lock** is a local password-protection Chrome extension for casual privacy on shared computers. It blocks new HTTP/HTTPS main-frame navigations until the user enters a locally configured password. Install via Developer mode > Load unpacked and select the folder containing manifest.json. Chrome 120+ required.

It uses Manifest V3, session-scoped authorization, PBKDF2-SHA256 (600,000 iterations), a random salt and progressive retry delays. No account, backend or telemetry. This is not an OS-level security boundary: internal browser pages, extension removal, guest/incognito mode and other profiles are outside its protection. Browser integration testing is pending.

## Descoberta / Search keywords

Bloquear Chrome com senha · senha para perfil Chrome · extensão bloquear navegador · proteger perfil Google Chrome · privacidade em computador compartilhado · bloqueador de perfil Chrome para usuário comum · Chrome profile lock · Chrome password protection · browser lock extension · password protect Chrome profile · local privacy · Manifest V3.

## Contribuições

Sugestões e relatos de bugs são bem-vindos em [Issues](https://github.com/dougdotcon/bloqueador_de_perfil_Chrome_user_comum/issues). Não envie senhas, cookies ou dados pessoais em relatórios. Consulte [SECURITY.md](SECURITY.md) para detalhes.

Projeto mantido por [dougdotcon](https://github.com/dougdotcon).
