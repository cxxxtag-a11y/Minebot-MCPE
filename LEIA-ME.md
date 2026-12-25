# LIPE_BOT para Bedrock
Extraia o ZIP em uma pasta separada. Use Node.js 24, npm e Git para Windows. Em config.json preencha servidor sem a porta, porta UDP e nick. A porta padrão é 19132. Deixe versao vazia para usar a versão padrão da biblioteca ou informe uma versão Bedrock compatível, por exemplo 1.26.70. Use offline true somente se o servidor aceitar nick. Para Xbox/Microsoft use offline false localmente e siga a autenticação oficial no terminal. Não compartilhe .perfil.

Abra Iniciar.cmd. T testa a entrada no mapa e sai. E mantém o bot conectado. Ctrl+C encerra. A cada 45 segundos o bot procura um baú até quatro blocos, tenta abrir por dois segundos sem retirar itens e pula. Para desativar, altere abrirBau ou pular para false. Use onde bots e interação com baús forem permitidos. Quedas de conexão geram nova tentativa após 25 segundos. Recusas e três falhas seguidas encerram a execução.

Para GitHub use outro repositório, com os arquivos na raiz e .github/workflows/mcpe.yml no caminho indicado. Em Settings → Secrets and variables → Actions → Variables configure MC_HOST, MC_PORT, MC_USERNAME e opcionalmente MC_VERSION. Em Actions → Bot MCPE → Run workflow escolha testar ou executar. O fluxo é manual e usa apenas o modo offline.

O projeto usa a biblioteca experimental https://github.com/deepslate-bedrock/prismarine-bedrock da branch main. A instalação precisa de internet e Git. O comando npm test usa simulações locais. Confirme a compatibilidade com o servidor real usando T antes de executar.
