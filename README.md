# Canto Contínuo para Affinity

Português (Brasil) · [English](README.en.md) · [Beta 0.2.2](https://github.com/edgar8luz/canto-continuo-affinity/releases/tag/v0.2.2)

Acompanhe com os olhos a borda de cima dos dois ícones azuis, do centro para a direita. Em qual deles é mais fácil perceber onde a reta vira curva?

![Uma pena desenhada sobre a malha de construção e dois ícones azuis com a mesma pena. O do centro tem cantos circulares. O da direita tem 60% de suavização.](Comparacao.svg)

A pena, a cor e o raio são os mesmos. Só muda a maneira como a reta entra na curva.

O **Canto Contínuo** é um script de ajuste óptico para o Affinity. Você controla o raio e a suavização na forma inteira ou só nos nós que escolher.

[Baixar a versão 0.2.2 com a demonstração](https://github.com/edgar8luz/canto-continuo-affinity/releases/download/v0.2.2/Canto-Continuo-0.2.2.zip) · [Instalar no Affinity](#instalar-no-affinity)

## Onde a curva começa

Veja o ponto azul se deslocar na borda do ícone. A suavização varia de **0% a 60%**. O ícone continua com **100 × 100 px** e o raio permanece em **26 px**. A medida em azul-claro indica a distância do início da curva até a quina do quadrado original.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Detalhe.svg">
  <img src="Suavizacao.gif" alt="O ícone e o canto ampliado mudam juntos. Com raio de 26 px, o início da curva passa de 26 px a 39,1 px da quina conforme a suavização aumenta.">
</picture>

<details>
<summary>Comparar os dois cantos sem movimento</summary>

![Ampliação dos dois cantos. A curva começa a 26 px da quina no circular e a 39,1 px no contínuo. As pequenas hastes azul-claras têm altura quase constante no primeiro e crescem aos poucos no segundo.](Detalhe.svg)

</details>

As hastes azul-claras representam a curvatura. Quanto maior a haste, mais rápido o traço muda de direção.

No **canto circular**, a reta encontra o arco a **26 px** da quina. Nesse ponto, a direção do traço se mantém, mas a curvatura muda de uma vez.

No **canto contínuo**, com 60% de suavização, a curva começa mais cedo, a **39,1 px** da quina. A curvatura aumenta aos poucos e diminui de novo até chegar à outra reta.

## A referência da Apple

No iPhone, compare o canto de um ícone com o de uma notificação e o da própria tela. A semelhança entre essas curvas é intencional. A [Apple explica](https://developer.apple.com/design/human-interface-guidelines/app-icons/) que, no iOS, no iPadOS e no macOS, o sistema aplica uma máscara ao ícone quadrado para harmonizar seu contorno com a interface e a borda do aparelho.

O [SwiftUI distingue cantos circulares e contínuos](https://developer.apple.com/documentation/swiftui/roundedcornerstyle). Essa é a referência para o estudo. A malha e as curvas do Canto Contínuo têm construção própria. As [referências de design](https://developer.apple.com/design/) e as [diretrizes de cor](https://developer.apple.com/design/human-interface-guidelines/color/) orientam a hierarquia, o contraste e a consistência da apresentação, não a reprodução de uma máscara da Apple. Os **60%** são uma escolha deste exemplo. Para entregar um ícone nessas plataformas, mantenha a base quadrada e deixe o recorte para o sistema.

## De volta ao tamanho de uso

![Dois pares de ícone e botão Novo esboço em escala menor. À esquerda, cantos circulares. À direita, cantos contínuos.](Aplicacao.svg)

Agora olhe para o conjunto. Em qual dos pares o ícone e o botão parecem pertencer à mesma interface?

Num botão, o arco circular pode repetir a geometria do símbolo ao lado. Numa marca, vale experimentar suavizar só o encontro de duas hastes e preservar as pontas que dão personalidade ao desenho. Compare as versões no tamanho em que a peça vai aparecer.

Às vezes, o melhor sinal de que o ajuste funcionou é que você voltou a olhar para a pena.

## Experimente sem instalar

1. [Baixe o ZIP](https://github.com/edgar8luz/canto-continuo-affinity/releases/download/v0.2.2/Canto-Continuo-0.2.2.zip), descompacte e abra `Comece-aqui.html` no navegador. A demonstração funciona offline.
2. No **Ícone**, deixe o raio em **26 px** e clique em **Animar**. Pause a qualquer momento ou arraste o controle de suavização. **Ver original** mostra a base quadrada.
3. Abra **Letra E** e escolha **Por nó**. Clique nos pontos para incluir ou retirar cantos do ajuste. **Restaurar** recupera os valores iniciais do exemplo.
4. **Salvar SVG** exporta o desenho visível, sem os pontos de edição. Você pode abrir o arquivo no Affinity.

## Instalar no Affinity

**Beta 0.2.2** · A geometria é a mesma da 0.2.0, cuja prévia foi conferida no Affinity 3.3.4 para macOS com a letra E inteira e com dois nós selecionados. A edição em português permanece disponível; a edição em inglês está em [Canto-Continuo-EN.js](Canto-Continuo-EN.js); a edição em inglês foi conferida pelo autor no Affinity antes desta publicação.

1. No Mac, abra **Affinity → Configurações → Scripts** e habilite os scripts. Este projeto dispensa permissões de rede, arquivos, IA e geração dinâmica de código.
2. Em `Comece-aqui.html`, clique em **Copiar código**. Se preferir, copie o conteúdo completo de [Canto-Continuo.js](Canto-Continuo.js).
3. No Affinity, abra **Janela → Scripts → Editor de scripts**. Crie um script, cole o código e deixe **Executar como módulo** desativado (CommonJS).
4. Use **Salvar como** e dê o nome **Canto Contínuo**. Para executar, abra **Janela → Scripts → Biblioteca de scripts**.

O arquivo `.js` contém o código-fonte para o editor. A opção de importar da biblioteca usa o formato `.afscript`.

Para repetir o estudo do ícone no Affinity, escolha **Ícone → Ver original → Salvar SVG** na demonstração. Abra o SVG, selecione só o fundo azul e execute o script. Com a base em **100 × 100 px**, use **26 px** e compare **0%** e **60%**.

### Um exercício de ajuste óptico

Abra [Treino.svg](Treino.svg) no Affinity. Na letra E, observe o espaço em branco entre a haste de cima e a do meio.

1. Com a ferramenta **Mover**, selecione o E inteiro. Execute o script com **60%** de suavização. No teste no Mac, o raio foi de **14 pt**. Confira a unidade do documento antes de ajustar o valor. A prévia deve indicar **12 cantos em 1 forma**.
2. Cancele a prévia. Com a ferramenta **Nó**, selecione apenas os dois pontos internos à esquerda desse espaço em branco. Execute o script de novo. Confira se aparecem **Só nos nós selecionados** e **2 cantos em 1 forma**.
3. Mantenha o raio e alterne a suavização entre **0%** e **60%**. Observe como muda o espaço entre as hastes enquanto as pontas inclinadas do E continuam intactas.

Ao confirmar, o script tenta criar uma cópia editável e ocultar o original em **Camadas**. Para ajustar de novo, recomece pelo original. Os controles não ficam vinculados à cópia.

<details>
<summary>Outros exercícios e limites da beta</summary>

- No **retângulo**, aumente o raio e observe o valor aplicado quando falta espaço. Para ajustar nós individuais, converta uma cópia em curvas.
- Na **folha**, ative **Incluir encontros com curvas**. Nessas junções, o raio é uma referência local.

Use vetores simples ou retângulos sem raio. Converta uma cópia dos textos em curvas. Máscaras, efeitos, símbolos vinculados e múltiplos preenchimentos ficam fora do escopo da beta. A verificação de sobreposições é aproximada. Em contornos próximos ou curvas fechadas, revise a prévia e reduza o raio se necessário.

Antes de trabalhar em um projeto, confira a posição da cópia, o preenchimento e o resultado de **⌘ Z** no arquivo de treino.

[Configuração de scripts](https://www.affinity.studio/help/desktop-settings-scripting/) · [Editor de scripts](https://www.affinity.studio/pt_br/help/panels-script-editor-panel/) · [Biblioteca de scripts](https://www.affinity.studio/pt_br/help/panels-scripts-library-panel/)

</details>

<details>
<summary>Testes e contribuições</summary>

No [código-fonte da versão 0.2.2](https://github.com/edgar8luz/canto-continuo-affinity/archive/refs/tags/v0.2.2.zip), com Node.js 22 ou superior, execute `node --test cantos.test.js` na pasta do projeto. Os testes usam apenas módulos do Node. Verificam a geometria, a seleção de nós, as ilustrações, a animação e a correspondência entre os dois guias e o script. As ações da janela e a exportação dos exemplos são simuladas.

Para relatar um problema, abra uma [issue](https://github.com/edgar8luz/canto-continuo-affinity/issues) com as versões do Affinity e do macOS, a forma, os valores usados e o que aconteceu. Se puder, reproduza com `Treino.svg` ou com um desenho simples, sem material de clientes.

</details>

Projeto independente de [edgar8luz](https://github.com/edgar8luz). Distribuído sob a [licença MIT](LICENSE).
