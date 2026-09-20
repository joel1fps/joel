# Joel Filho — Hero

React, JavaScript, Vite e Motion. Hero com abertura Iris e sequência controlada pelo scroll, seguido por janelas interativas de apresentação.

## Executar

Use Node.js 22.12 ou superior. Execute `npm install` e `npm run dev`.

`npm run build` prepara os frames e gera `dist`. `npm run preview` abre a versão de produção. `npm run lint` verifica o código.

## Imagens

`hero_site_250_organizados` é a fonte original e deve acompanhar o repositório. O script de preparação confere a sequência numérica e deduplica pelo SHA-256, copiando os bytes sem compressão para `public/hero`. O manifesto gerado preserva todas as posições. Nenhum original é modificado. Imagens geradas não precisam ser versionadas.

O cache guarda até 26 imagens decodificadas no desktop e 12 no mobile. A animação não cria quadros intermediários: as 250 posições existentes contêm 67 imagens distintas.

## Vercel

Importe o repositório com preset Vite, comando `npm run build` e diretório de saída `dist`. Não há rotas de SPA adicionais. Configure o domínio real antes de adicionar URL canônica e URLs absolutas de Open Graph. Nenhum serviço externo é necessário.

## Ajustes

### Janelas de apresentação

`src/components/ProfileSection` fica após o container completo do Hero. As três janelas começam compactas. Vermelho recolhe e interrompe animações internas; amarelo reinicia o conteúdo; verde maximiza/restaura. Escape restaura uma janela maximizada, com foco e rolagem interna controlados. A digitação começa após a abertura e pode ser concluída imediatamente pelo botão “Mostrar texto completo”. Movimento reduzido exibe o texto diretamente.

Biografia, conhecimentos e contatos ficam em `src/data/profile.js`. O WhatsApp usa exatamente o número fornecido, sem acrescentar dígitos: `558699248167`. Os links sociais existentes são reutilizados. Não há dependências adicionais.

### Hero

Texto: `HeroContent.jsx`. Links: `src/data/socials.js`. Distância de scroll: variável `--step` em `Hero.css` (24 px desktop, 16 px mobile por intervalo entre poses diferentes). Movimento reduzido mantém uma imagem estática e remove o percurso longo.

A sequência visual elimina repetições consecutivas e distribui as 67 poses igualmente: 1.584 px de percurso no desktop e 1.056 px no mobile. O manifesto e os arquivos originais mantêm as 250 posições. O preload usa uma janela de poses próximas e cancela solicitações distantes após saltos de scroll. A troca direta de imagens preserva a nitidez; a mistura foi descartada por produzir contornos duplicados. Os frames originais não são interpolados nem alterados.
