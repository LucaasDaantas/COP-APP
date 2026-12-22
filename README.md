# COP Cotação (celular)

Página de celular do **COP-Vendas — Copiloto de Vendas** para montar cotação com fotos e enviar pelo WhatsApp.

- Mesmo visual, mesma mensagem e mesma imagem de cotação da extensão (usa `styles/whatsapp.css` e `shared/defaults.js` da extensão).
- **📂 Importar Tabela Intelbras PE (.xlsx):** a mesma planilha do Dashboard. Fica guardada só no celular.
- **📷 Importar fotos:** arquivo `COP-fotos-AAAA-MM-DD.json` gerado no Dashboard da extensão (📱 Fotos p/ celular).
- **📲 Enviar no WhatsApp:** abre o compartilhamento do iPhone com as fotos e o texto (o texto também fica copiado).
- Preço principal: **PSD**, com opção de PSCF.
- **Visual de app de iPhone** com as cores da extensão (`app-theme.css`): abas embaixo (🔍 Busca · 🧾 Orçamento · ⚙️ Ajustes), cartões arredondados (no Orçamento: foto, nome, código, faixa Qtd. | % | Unitário e Subtotal de cada produto) e total fixo embaixo com o botão 📲 Enviar.
- **% em cada produto do Orç.** (igual à extensão): botão **%** ao lado do preço com −20% a +30%, **- Desc. / + Acrésc.** com valor digitado e **↺ Preço inicial**. O total, a mensagem e a imagem saem com o preço ajustado. O **Desc. (%)** de baixo continua valendo para o pedido todo.
- **Tela de abertura**: o raio acende, mostra o que já está no celular (Tabela PE, fotos, preços B2B, com ✓ de verdade), o nome da empresa das Configurações e o ícone voa para o topo do app. Fecha em ~1,2 s ou com um toque.
- **Ícone** (opção C, 22/12): anel verde e azul com o ⚡ e "COP" (`icons/icon.svg` é a fonte; os PNG 180/192/512 saem dele). No iPhone o ícone da Tela de Início só troca ao adicionar o app de novo.
- Este repositório só tem o código da página. Preços, fotos e clientes nunca saem do celular.

## Instalar no iPhone
1. Abra o endereço do GitHub Pages no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Abra pelo ícone ⚡ e importe a Tabela PE e as fotos.

Ao atualizar `shared/defaults.js` ou `styles/whatsapp.css` na extensão, copie os dois arquivos para cá.
