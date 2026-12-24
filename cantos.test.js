// Execute com node --test cantos.test.js. Os testes não abrem o Affinity.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, file), 'utf8').replace(/\r\n/g, '\n');
const script = read('Canto-Continuo.js');
const guia = read('Comece-aqui.html');
function trecho(texto, inicio, fim) {
    const a = texto.indexOf(inicio);
    const b = texto.indexOf(fim, a + inicio.length);
    assert.ok(a >= 0 && b > a, 'Trecho ausente ' + inicio);
    return texto.slice(a, b).trim();
}

// Isola as funções da versão distribuída, sem carregar os módulos nativos.
const motor = trecho(script, 'function motorDeCantos()', 'const engine=motorDeCantos()');
const m = vm.runInNewContext(motor + '\nmotorDeCantos()', { Math });
const formas = trecho(guia, 'function desenhosDeTreino(', 'function vetorSVG(');
const [icone, letra, retangulo, folha] = vm.runInNewContext(formas + '\ndesenhosDeTreino(m)', { m });
function aplicar(forma, ids = null, raio = 14, suave = .6, curvas = false) {
    return m.solve([m.prepare(forma.raw, true, ids)], raio, suave, curvas);
}
function perto(p, q) {
    assert.ok(m.dist(p, q) < 1e-7, p + ' e ' + q);
}

test('17.574 perfis mantêm tangente e curvatura nas junções internas', () => {
    for (let graus = 2; graus <= 175; graus++) {
        const a = graus * Math.PI / 180;
        for (let s = 0; s <= 100; s++) {
            const perfil = m.profile(a, s / 100);
            assert.ok(perfil && perfil.trim > 0 && Number.isFinite(perfil.trim));
            const partes = perfil.parts;
            perto(m.tangent(partes[0], false), [1, 0]);
            perto(m.tangent(partes.at(-1), true), [Math.cos(a), Math.sin(a)]);
            for (let i = 1; i < partes.length; i++) {
                const anterior = partes[i-1], atual = partes[i];
                perto(anterior[3], atual[0]);
                perto(m.tangent(anterior, true), m.tangent(atual, false));
                assert.ok(Math.abs(m.curvature(anterior, true) - m.curvature(atual, false)) < 1e-7);
            }
        }
    }
});

test('as 4.095 seleções possíveis do E preservam os pontos não selecionados', () => {
    const pontos = letra.raw.map(c => c[0]);
    assert.equal(pontos.length, 12);
    for (let mascara = 1; mascara < (1 << pontos.length); mascara++) {
        const ids = new Set();
        for (let i = 0; i < pontos.length; i++) if (mascara & (1 << i)) ids.add(i);
        const ajuste = aplicar(letra, ids);
        assert.equal(ajuste.count, ids.size);
        const curvas = ajuste.paths[0].cubics;
        for (const [i, p] of pontos.entries()) {
            const preservado = curvas.some(c => m.dist(c[0], p) < 1e-7);
            assert.equal(preservado, !ids.has(i), 'seleção ' + mascara + ', nó ' + i);
        }
    }
});

test('retângulo com raio excessivo respeita a metade do lado menor', () => {
    const ajuste = aplicar(retangulo, null, 500, 0);
    assert.equal(ajuste.count, 4);
    assert.equal(ajuste.restricted, true);
    assert.ok(Math.abs(ajuste.actual - 85) < 1e-7);
});

test('raio zero, seleção vazia e pontos colineares não geram cópia', () => {
    assert.equal(aplicar(letra, null, 0).paths, null);
    assert.equal(aplicar(letra, new Set()).paths, null);
    const reto = m.prepare([m.line([0,0], [20,0]), m.line([20,0], [60,0])], false, null);
    assert.equal(m.solve([reto], 10, .6, false).paths, null);
});

test('a folha só muda quando o ajuste de curvas está ativo', () => {
    assert.equal(aplicar(folha).count, 0);
    const result = aplicar(folha, null, 14, .6, true);
    assert.equal(result.count, 2);
    assert.equal(result.paths[0].closed, true);
    const curvas = result.paths[0].cubics;
    perto(curvas[0][0], curvas.at(-1)[3]);
});

test('um caminho aberto conserva as duas pontas', () => {
    const linhas = [m.line([0,0], [50,0]), m.line([50,0], [50,100])];
    const t = m.solve([m.prepare(linhas, false, null)], 12, .6, false);
    assert.equal(t.count, 1);
    assert.equal(t.paths[0].closed, false);
    perto(t.paths[0].cubics[0][0], [0,0]);
    perto(t.paths[0].cubics.at(-1)[3], [50,100]);
});

test('recusa números inválidos e traçados desconectados', () => {
    assert.throws(() => aplicar(letra, null, NaN), /raio/);
    assert.throws(() => aplicar(letra, null, -1), /raio/);
    assert.throws(() => aplicar(letra, null, 14, 1.01), /suavização/);
    assert.throws(() => m.prepare([], true, null), /vazio/);
    assert.throws(() => m.prepare([m.line([0,0], [10,0]), m.line([5,0], [5,15])], false, null), /desconectado/);
});

test('uma seleção parcial não reconhecida nunca ativa o ajuste da forma inteira', () => {
    const selecionar = vm.runInNewContext(
        trecho(script, 'function selectionOf(', 'function readAnchors(') + '\nselectionOf',
        { SubSelectionType: { CurveNode: 'node', CurveEdge: 'edge' } }
    );
    const item = (node, edge, total = 1) => ({
        subSelectionCount: total,
        getSubSelectionOfType: tipo => tipo === 'node' ? node : edge
    });
    assert.equal(selecionar(item(null, null, 0)).length, 0);
    assert.throws(() => selecionar(item({ isEmpty: true }, null)), /parcial/);
    assert.throws(() => selecionar(item(null, { isEmpty: false })), /segmento/);
    assert.throws(() => selecionar(item({ itemCount: 1, getItem: () => ({ nodeID: -1 }) })), /nós/);
    const valido = { curveID: 0, nodeID: 3 };
    assert.equal(selecionar(item({ itemCount: 1, getItem: () => valido }))[0], valido);
});

const edicoes = [
    ['pt-BR', 'README.md', 'README.en.md', 'Comece-aqui.html', 'Comparacao.svg', 'Detalhe.svg', 'Suavizacao.gif'],
    ['en', 'README.en.md', 'README.md', 'Start-here.html', 'Comparison.svg', 'Detail.svg', 'Smoothing.gif']
];
for (const [idioma, pagina, outra, guiaNome, capa, zoom, gif] of edicoes) {
    const guia = read(guiaNome);
    test(idioma + ' · o guia copia o script completo e usa a mesma geometria', () => {
        const encoded = guia.match(/<textarea id="code"[^>]*>([\s\S]*?)<\/textarea>/)[1];
        const decode = encoded.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
        assert.equal(decode, idioma === "en" ? read("Canto-Continuo-EN.js") : script);
        const demo = guia.split('<script>')[1].split('</script>')[0];
        assert.equal(trecho(demo, 'function motorDeCantos()', 'function desenhosDeTreino('), motor);
        new vm.Script(demo);
        new vm.Script(script);
    });

    test(idioma + ' · a ilustração do ícone usa os contornos do script e as medidas do detalhe', () => {
        const desenho = read(capa);
        const detalhe = read(zoom);
        const ponto = p => p.map(x => Number(x.toFixed(5))).join(' ');
        for (const s of [0, .6]) {
            const resultado = aplicar(icone, null, 26, s);
            assert.equal(resultado.count, 4);
            assert.equal(resultado.actual, 26);
            const curvas = resultado.paths[0].cubics;
            const d = 'M' + ponto(curvas[0][0]) + curvas.map(c => m.straight(c)
                ? 'L' + ponto(c[3]) : 'C' + c.slice(1).map(ponto).join(' ')).join('') + 'Z';
            assert.ok(desenho.includes('d="' + d + '" fill="#0060F4"'));
            const distancia = 100 - curvas[0][3][0];
            const medida = distancia.toLocaleString(idioma, { maximumFractionDigits: 1 });
            assert.ok(detalhe.includes('>' + medida + ' px</text>'));
        }
    });

    // Verifica as ações da página em uma simulação mínima de DOM e de download.
    test(idioma + ' · a demonstração compara, restaura e exporta os quatro exemplos em SVG', async () => {
        let arquivo, nome, proximo = null;
        const janela = {
            addEventListener() {},
            requestAnimationFrame(fn) { assert.equal(proximo, null); proximo = fn; return 1; },
            cancelAnimationFrame() { proximo = null; }
        };
        const quadro = agora => {
            const fn = proximo;
            proximo = null;
            assert.equal(typeof fn, 'function');
            fn(agora);
        };
        const elemento = () => ({
            attrs: {}, children: [], style: {},
            setAttribute(k, v) { this.attrs[k] = v; },
            getAttribute(k) { return this.attrs[k]; },
            appendChild(e) { this.children.push(e); },
            replaceChildren() { this.children.length = 0; },
            click() { nome = this.download; },
            remove() {}
        });
        const campos = Object.fromEntries([...guia.matchAll(/ id="([^"]+)"/g)].map(x => [x[1], elemento()]));
        const exemplos = [...guia.matchAll(/<button data-fig="(\d+)"/g)].map(() => elemento());
        assert.equal(exemplos.length, 4);
        campos.pena.innerHTML = guia.match(/<g id="pena">(.*?)<\/g><path id="original"/)[1];
        campos.r.value = '14';
        campos.s.value = '60';
        campos.plot.clientWidth = 460;
        campos.plot.clientHeight = 284;
        const document = {
            getElementById: id => campos[id], querySelectorAll: () => exemplos,
            createElement: elemento, body: elemento()
        };
        const URL = { createObjectURL(blob) { arquivo = blob; return 'blob:teste'; }, revokeObjectURL() {} };
        vm.runInNewContext(guia.split('<script>')[1].split('</script>')[0], {
            document, Blob, URL, Math, setTimeout: f => f(), window: janela
        });
        const forma = () => campos.mark.getAttribute('d');
        assert.equal(campos.r.value, '26');
        assert.equal(campos.points.hidden, true);
        const suave = forma();
        campos.arc.onclick();
        const circular = forma();
        assert.notEqual(suave, circular);
        assert.equal(campos.r.value, '26');
        assert.equal(campos.s.value, '0');
        campos.smooth.onclick();
        assert.equal(campos.s.value, '60');
        assert.equal(forma(), suave);
        assert.equal(proximo, null);
        campos.play.onclick();
        assert.equal(forma(), circular);
        quadro(0); quadro(2000);
        assert.equal(campos.s.value, '30');
        const meio = forma();
        assert.notEqual(meio, circular);
        assert.notEqual(meio, suave);
        campos.play.onclick();
        assert.equal(proximo, null);
        campos.play.onclick();
        quadro(5000);
        assert.equal(forma(), meio);
        quadro(6650);
        assert.equal(campos.r.value, '26');
        assert.equal(forma(), suave);
        assert.equal(proximo, null);
        campos.play.onclick(); quadro(7000); quadro(9000);
        campos.save.onclick();
        assert.equal(proximo, null);
        assert.ok((await arquivo.text()).includes('d="' + meio + '"'));
        campos.play.onclick();
        campos.s.value = '37'; campos.s.oninput();
        assert.equal(proximo, null);
        assert.equal(campos.s.value, '37');
        campos.play.onclick(); exemplos[1].onclick();
        assert.equal(proximo, null);
        exemplos[0].onclick(); campos.reset.onclick();
        campos.some.onclick();
        assert.equal(campos.points.hidden, false);
        campos.reset.onclick();
        assert.equal(campos.points.hidden, true);
        for (const [i, qtd] of [4, 12, 4, 2].entries()) {
            exemplos[i].onclick();
            assert.equal(campos.points.children.length, qtd);
            const inicial = forma();
            const original = campos.original.getAttribute('d');
            assert.notEqual(inicial, original);
            campos.compare.onclick();
            assert.equal(forma(), original);
            assert.equal(campos.points.hidden, true);
            campos.save.onclick();
            assert.ok(nome.endsWith('-original.svg'));
            assert.ok((await arquivo.text()).includes('d="' + original + '"'));
            campos.compare.onclick();
            assert.equal(forma(), inicial);
            campos.all.onclick();
            assert.ok(campos.hint.textContent.startsWith(qtd + (idioma === 'en' ? ' of ' : ' de ') + qtd));
            campos.points.children[0].onclick();
            assert.ok(campos.hint.textContent.startsWith((qtd - 1) + (idioma === 'en' ? ' of ' : ' de ') + qtd));
            campos.r.value = '0';
            campos.r.oninput();
            assert.equal(forma(), original);
            campos.reset.onclick();
            assert.equal(forma(), inicial);
            campos.save.onclick();
            const texto = await arquivo.text();
            assert.equal(arquivo.type, 'image/svg+xml;charset=utf-8');
            assert.equal((texto.match(/<path /g) || []).length, i === 0 ? 3 : 1);
            assert.equal(texto.includes(campos.pena.innerHTML), i === 0);
            assert.equal(campos.pena.style.display, i === 0 ? '' : 'none');
            assert.ok(texto.includes('d="' + inicial + '"'));
            assert.doesNotMatch(texto, /NaN|Infinity|stroke|<script|<button/);
        }
    });

    test(idioma + ' · a apresentação aponta para a versão e os recursos corretos', () => {
        const versao = script.match(/const version='([^']+)'/)[1];
        assert.ok(guia.includes('Beta ' + versao));
        const texto = read(pagina);
        for (const link of [outra, capa, zoom, gif, guiaNome, '/releases/tag/v' + versao,
                           '/releases/download/v' + versao + '/Canto-Continuo-' + versao + '.zip']) {
            assert.ok(texto.includes(link), link);
        }
        const bytes = readFileSync(join(__dirname, gif));
        assert.equal(bytes.toString('ascii', 0, 6), 'GIF89a');
        assert.ok(bytes.includes('NETSCAPE2.0'));
        assert.equal(bytes.at(-1), 0x3b);
    });
}

// Simula somente o ciclo da janela. Não substitui a validação no Affinity.
function testarJanela({ confirmar = true, falha = false, raio = 14, ingles = false } = {}) {
    const chamadas = [];
    const valores = [raio, 60];
    const labels = [];
    const grupo = {
        addUnitValueEditor: label => (labels.push(label), { value: valores.shift(), setPrecision() {} }),
        addStaticText: (_, label) => (labels.push(label), {})
    };
    const janela = {
        addColumn: () => ({ addGroup: () => grupo }),
        runModal: () => confirmar ? 'OK' : 'Cancelar'
    };
    const documento = {
        clearPreviews() { chamadas.push('limpar'); },
        executeCommand(op, previa) {
            assert.equal(op.previa, previa);
            chamadas.push(previa ? 'prévia' : 'aplicar');
            return !(previa && falha);
        }
    };
    const alvo = { straight: 4, paths: [m.prepare(retangulo.raw, true, null)] };
    const data = { targets: [alvo], skipped: 0, extent: 280, shortEdge: 170 };
    const mostrar = vm.runInNewContext(
        trecho(ingles ? read("Canto-Continuo-EN.js") : script, 'function compute(', 'function main(') + '\nshow',
        {
            engine: m, Dialog: { create: () => janela }, DialogResult: { Ok: 'OK' },
            UnitType: { Pixel: 'px', Number: 'num' }, enumValue: e => e,
            compound: (doc, ops, previa) => ({ previa }), amount: n => String(n),
            pt: String, version: 'teste', localizedError: e => String(e.message || e), console: { log() {} }
        }
    );
    let erro;
    try { mostrar(documento, data); } catch (e) { erro = e; }
    return { chamadas, erro, labels };
}

test('cancelar descarta a prévia sem aplicar comandos definitivos', () => {
    const { chamadas, erro } = testarJanela({ confirmar: false });
    assert.ifError(erro);
    assert.deepEqual(chamadas, ['limpar', 'prévia', 'limpar']);
});

test('confirmar gera uma aplicação definitiva depois de limpar a prévia', () => {
    const { chamadas, erro } = testarJanela();
    assert.ifError(erro);
    assert.deepEqual(chamadas, ['limpar', 'prévia', 'limpar', 'aplicar']);
});

test('uma falha de prévia ou um raio zerado impedem a aplicação', () => {
    const falhou = testarJanela({ falha: true });
    assert.match(falhou.erro.message, /prévia/);
    assert.equal(falhou.chamadas.at(-1), 'limpar');
    assert.ok(!falhou.chamadas.includes('aplicar'));
    const zerado = testarJanela({ raio: 0 });
    assert.ifError(zerado.erro);
    assert.deepEqual(zerado.chamadas, ['limpar', 'limpar']);
});

test('EN e PT possuem motor idêntico e código válido', () => {
    const en = read('Canto-Continuo-EN.js');
    assert.equal(trecho(en, 'function motorDeCantos()', 'const engine=motorDeCantos()'), motor);
    new vm.Script(en);
    assert.ok(en.includes(read('LICENSE')));
    assert.ok(script.includes(read('LICENSE')));
});
test('a edição EN usa os mesmos comandos e oferece rótulos em inglês', () => {
    const en = testarJanela({ ingles: true });
    assert.ifError(en.erro);
    assert.deepEqual(en.chamadas, testarJanela().chamadas);
    assert.deepEqual(en.labels, ['Radius', 'Smoothing (%)', 'Preview', 'The original will be hidden in the Layers panel.']);
    assert.deepEqual(testarJanela({ingles: true, confirmar: false}).chamadas, testarJanela({confirmar: false}).chamadas);
    const bad = testarJanela({ingles: true, falha: true});
    assert.match(bad.erro.message, /preview/i);
    assert.ok(!bad.chamadas.includes('aplicar'));
    assert.deepEqual(testarJanela({ingles: true, raio: 0}).chamadas, testarJanela({raio: 0}).chamadas);
});

test('os erros internos conhecidos do motor são apresentados em inglês', () => {
    const fn = vm.runInNewContext(trecho(read('Canto-Continuo-EN.js'), 'const localizedError=', 'const enumValue=') + '\nlocalizedError');
    assert.equal(fn(Error('Há um traçado vazio.')), 'An empty path was found.');
    assert.equal(fn(Error('O traçado tem um trecho desconectado.')), 'The path contains a disconnected segment.');
    assert.equal(fn(Error('Confira o raio e a suavização.')), 'Check the radius and smoothing.');
    assert.equal(fn(Error('Há coordenadas inválidas no traçado.')), 'The path contains invalid coordinates.');
});
