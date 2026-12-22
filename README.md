# COP Cotação (celular)

Página de celular do **COP-Vendas — Copiloto de Vendas** para montar cotação com fotos e enviar pelo WhatsApp.

- Mesmo visual, mesma mensagem e mesma imagem de cotação da extensão (usa `styles/whatsapp.css` e `shared/defaults.js` da extensão).
- **📂 Importar Tabela Intelbras PE (.xlsx):** a mesma planilha do Dashboard. Fica guardada só no celular.
- **📷 Importar fotos:** arquivo `COP-fotos-AAAA-MM-DD.json` gerado no Dashboard da extensão (📱 Fotos p/ celular).
- **📲 Enviar no WhatsApp:** abre o compartilhamento do iPhone com as fotos e o texto (o texto também fica copiado).
- Preço principal: **PSD**, com opção de PSCF.
- **Visual de app de iPhone** com as cores da extensão (`app-theme.css`): abas embaixo (🔍 Busca · 🧾 Orçamento · ⚙️ Ajustes), cartões arredondados (no Orçamento: foto, nome, código, faixa Qtd. | % | Unitário e Subtotal de cada produto) e total fixo embaixo com o botão 📲 Enviar.
- **% em cada produto do Orç.** (igual à extensão): botão **%** ao lado do preço com −20% a +30%, **- Desc. / + Acrésc.** com valor digitado e **↺ Preço inicial**. O total, a mensagem e a imagem saem com o preço ajustado. O **Desc. (%)** de baixo continua valendo para o pedido todo.
- **Topo do app**: ícone C + "COP-Vendas v1.0" + selo BETA (a etiqueta 📱 Cotação saiu do topo para caber em qualquer iPhone).
- **Abertura**: ícone C, selo BETA e "COP-Vendas — Copiloto de Vendas" no rodapé; dura uns 3 s (um toque pula).
- **Ícone** (opção C, 22/12): anel verde e azul com o ⚡ e "COP" (`icons/icon.svg` é a fonte; os PNG 180/192/512 saem dele). A tela de abertura usa o mesmo ícone. No iPhone o ícone da Tela de Início só troca ao adicionar o app de novo.
- **🔍 Ler pedido ou proposta** abre em tela cheia: ✕ Fechar sempre no topo, ➕ Adicionar sempre embaixo e só a lista rola. Depois de ler, a parte de colar fica recolhida em 📋 Ler outra mensagem ou foto. Cada item mostra as opções com foto, nome e preço para tocar (3 primeiras + Ver mais), 🔎 busca ali mesmo e 🔄 Trocar depois de escolhido.
- **Preço sempre da Tabela PE** (22/12/2026): item da Tabela não mostra nem usa preço do B2B; do B2B vem só a foto. Os produtos que existem só no B2B (🛒 Só no B2B) continuam com o preço do site e aparecem depois dos itens da Tabela na Busca. Orçamento antigo que já tinha preço do B2B guarda o valor e mostra um aviso com o botão Usar PSD.
- **💡 Sugestões de foto** (⚙️ Ajustes): mostra os itens da Tabela PE que parecem com um produto do B2B; ✅ É este (mesmo produto), 📷 Só a foto ou ❌ Nenhum destes. A aba 🤖 Automáticas confere o que o app ligou sozinho. A aba 🔒 Barradas mostra o que ele deixou de ligar e o motivo: tipo (Bullet/Dome, interno/externo), cor, versão, HD/cartão, remanufaturado, preço do B2B a mais de 8% do PSD, ou produto que já é de outro código. As respostas valem também no computador (Dashboard → 📱 Celular → 💡 Sugestões de foto): vão e voltam pela nuvem.
- **☁️ Download da nuvem mais firme**: fotos em pacotes pequenos (aguenta 4G lento), preços guardados antes das fotos, pede tudo de novo se o celular estiver sem catálogo, erro aparece na tela (barra 📷 e ⚙️ Ajustes) e botão ⬇️ Baixar tudo de novo.
- **➕ Adicionar ao orçamento**: um botão por produto abre a mesma janela do 📤, com quantidade (− +, respeita a Qtd. múltipla) e %; tocar no preço lança o item.
- **% no 📤 Enviar foto + preço**: −15% a +10% ou valor digitado; o preço enviado já sai com o %. Opção de mostrar "de R$ X por R$ Y" ao cliente (fica lembrada).
- **🔍 Ler pedido ou proposta** (Orçamento, uma entrada só): se o texto ou a imagem tiver "Cód." e preço, o app trata como proposta já enviada e compara com o preço de hoje; senão, lê como pedido do cliente e busca os produtos. Para proposta: cole o texto da imagem da proposta (Texto ao Vivo do iPhone) ou escolha a imagem (com a chave da IA). O app lê código, quantidade e preço, mostra o preço da proposta e o de hoje para conferir e monta o orçamento de novo. O iPhone não deixa app da Tela de Início aparecer no menu Compartilhar.
- Este repositório só tem o código da página. Preços, fotos e clientes nunca saem do celular.

## Instalar no iPhone
1. Abra o endereço do GitHub Pages no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Abra pelo ícone ⚡ e importe a Tabela PE e as fotos.

Ao atualizar `shared/defaults.js` ou `styles/whatsapp.css` na extensão, copie os dois arquivos para cá.
