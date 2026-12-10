# Política de segurança / Security policy

Profile Lock 1.0.0 é uma barreira de privacidade local para usuários comuns; não é uma fronteira de segurança do navegador ou do sistema operacional.

- Não há telemetria, servidor ou recuperação remota.
- Credencial local: PBKDF2-SHA256, 600.000 iterações e salt de 128 bits.
- Não impede desinstalação, acesso às páginas internas, outros perfis ou acesso aos arquivos do perfil.
- Testes de integração no Chrome real ainda estão pendentes.

Para relatar vulnerabilidades, prefira o recurso de denúncia privada do GitHub se estiver disponível, ou abra uma issue sem dados sensíveis. Nunca publique senhas, cookies, informações pessoais ou credenciais.

English: Report bugs without including personal data or secrets. This extension is designed only for casual privacy, not to withstand a privileged local attacker.
