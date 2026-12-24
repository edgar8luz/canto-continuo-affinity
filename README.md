# Canto Contínuo para Affinity

Um script para suavizar cantos de formas vetoriais. Você pode trabalhar no desenho inteiro ou só nos nós que escolher. O **raio** controla o tamanho do canto. A **suavização** controla como a reta entra na curva e volta a sair dela.

![Letra E original, com todos os cantos suavizados e com apenas alguns nós ajustados. Raio de 14 px e suavização de 60%.](Comparacao.svg)

**Beta 0.2.0** · Preparada para o Affinity 3.3.4 no macOS. A geometria tem testes automatizados. A execução dentro do Affinity ainda precisa de validação no Mac. Use o arquivo de treino antes de trabalhar em uma cópia do seu desenho.

## Experimente no navegador

1. No GitHub, clique em **Code → Download ZIP** e descompacte o arquivo.
2. Abra `Comece-aqui.html` no navegador. A demonstração funciona offline.
3. Na letra E, mantenha o raio em **14 px**. Alterne a suavização entre **0%** e **60%**. Em **Por nó**, clique nos pontos que deseja ajustar.
4. Use **Ver original** e **Ver ajuste** para comparar. **Restaurar** volta aos valores iniciais do exemplo atual.

**Salvar SVG** baixa o desenho exibido como uma curva vetorial, sem os pontos azuis. Você pode abrir esse SVG diretamente no Affinity. Para ajustar os cantos de um desenho seu, salve o script conforme as instruções abaixo.

## Adicione à biblioteca do Affinity

1. No Mac, abra **Affinity → Configurações → Scripts** e habilite os scripts. Este projeto não precisa de permissões de rede, arquivos, IA ou geração dinâmica de código.
2. Em `Comece-aqui.html`, clique em **Copiar código**. Se preferir, abra [Canto-Continuo.js](Canto-Continuo.js) em um editor de texto e copie todo o conteúdo.
3. No Affinity, abra **Janela → Scripts → Editor de scripts**. Crie um script, cole o código e mantenha **Executar como módulo** desativado (CommonJS).
4. Use **Salvar como** e dê o nome **Canto contínuo**. Você pode executá-lo em **Janela → Scripts → Biblioteca de scripts**.

O arquivo `.js` contém o código-fonte. A opção de importar da biblioteca usa o formato `.afscript`. Para este projeto, use o editor conforme os passos acima.

## Primeiro teste

Abra [Treino.svg](Treino.svg) no Affinity e selecione uma forma por vez.

| O que testar | Como conferir |
| --- | --- |
| Letra E inteira | Use a ferramenta Mover, execute o script e experimente 14 px e 60%. Confira os cantos internos e externos. |
| Só dois cantos | Volte ao original. Com a ferramenta Nó, selecione dois pontos do encaixe superior do E. A janela deve indicar **Só nos nós selecionados**. Se aparecer **Todos os cantos compatíveis**, cancele e confira a seleção. |
| Retângulo | Aumente o raio. Quando faltar espaço, confira o valor aplicado na prévia. |
| Folha | Ative **Incluir encontros com curvas**. Nas junções curvas, o raio é uma referência local. |

**Cancelar** deve descartar a prévia. Ao confirmar, o script tenta criar uma cópia editável e ocultar o original em **Camadas**. Confira a posição, o preenchimento e o resultado de **⌘ Z**. Para ajustar de novo, recomece pelo original. Os controles não ficam vinculados à cópia.

## Limites da beta

Use vetores simples ou retângulos sem raio. Para editar nós de um texto ou de uma forma geométrica, converta uma cópia em curvas. Máscaras, efeitos, símbolos vinculados e múltiplos preenchimentos ficam fora do escopo desta versão. A verificação de sobreposições é aproximada. Em contornos muito próximos ou curvas fechadas, revise a prévia e reduza o raio se necessário.

## Testes e contribuições

Com Node.js 22 ou superior, na pasta do projeto, execute `node --test cantos.test.js`. Os testes usam apenas módulos do Node. Eles verificam a geometria, a seleção de nós e a correspondência entre o código do guia e o do script. A exportação do SVG e as ações da janela são simuladas. A prévia e o cancelamento ainda precisam ser testados no aplicativo.

Para relatar um problema, abra uma **Issue** com as versões do Affinity e do macOS, a forma escolhida, os valores usados e o que aconteceu. Se puder, reproduza com `Treino.svg` ou com um desenho simples sem material de clientes.

[Configuração de scripts](https://www.affinity.studio/help/desktop-settings-scripting/) · [Editor de scripts](https://www.affinity.studio/pt_br/help/panels-script-editor-panel/) · [Biblioteca de scripts](https://www.affinity.studio/pt_br/help/panels-scripts-library-panel/)

Projeto independente de [edgar8luz](https://github.com/edgar8luz). Distribuído sob a [licença MIT](LICENSE).
