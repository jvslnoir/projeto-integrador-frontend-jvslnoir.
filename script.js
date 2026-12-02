/*
PLANEJAMENTO
Tema: catálogo Modern Club.
Entrada: lista de produtos, busca, filtro de marca e formulário.
Processamento: classificar por faixa de preço, filtrar e resumir os produtos.
Saída: cards no DOM, resumo acessível e mensagem de cadastro.
*/
"use strict";

const produtos = [
    { id: 1, nome: "Shorts Sundek", marca: "Sundek", categoria: "Praia", preco: 540, imagem: "ItensHTML/item%203.jpeg", descricao: "Peça de praia com estilo descontraído." },
    { id: 2, nome: "Tênis Off-White", marca: "Off-White", categoria: "Calçados", preco: 1000, imagem: "ItensHTML/item%204.jpeg", descricao: "Calçado de visual contemporâneo." },
    { id: 3, nome: "Camisa Hugo Boss", marca: "Hugo Boss", categoria: "Camisas", preco: 450, imagem: "ItensHTML/item%202.png", descricao: "Camisa elegante e versátil." },
    { id: 4, nome: "Camisa Armani", marca: "Armani", categoria: "Camisas", preco: 400, imagem: "ItensHTML/item%201.png", descricao: "Peça clássica de estilo sofisticado." },
    { id: 5, nome: "Polo Armani", marca: "Armani", categoria: "Camisas", preco: 380, imagem: "ItensHTML/item%201.png", descricao: "Opção casual para compor o visual." }
];

const lista = document.querySelector("#lista-produtos");
const campoBusca = document.querySelector("#busca-produto");
const filtroMarca = document.querySelector("#filtro-marca");
const resumo = document.querySelector("#resumo-produtos");
const botaoTodos = document.querySelector("#mostrar-todos");
const menuBotao = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu-principal");
const form = document.querySelector("#form-novidades");
const mensagemForm = document.querySelector("#mensagem-form");
const favoritos = new Set();

function classificarPreco(preco) {
    if (preco < 400) {
        return "Acessível";
    } else if (preco <= 600) {
        return "Intermediário";
    } else {
        return "Premium";
    }
}

function formatarPreco(valor) {
    const numero = Number(valor);
    return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function processarProdutos(termo, marca) {
    const termoNormalizado = termo.trim().toLowerCase();
    return produtos.filter((produto) => {
        const correspondeTexto = produto.nome.toLowerCase().includes(termoNormalizado) ||
            produto.marca.toLowerCase().includes(termoNormalizado);
        const correspondeMarca = marca === "todas" || produto.marca === marca;
        return correspondeTexto && correspondeMarca;
    });
}

function obterResumo(itens) {
    let total = 0;
    for (const produto of itens) {
        total += Number(produto.preco);
    }

    let indice = 0;
    let nomes = "";
    while (indice < itens.length) {
        nomes += (indice === 0 ? "" : ", ") + itens[indice].marca;
        indice++;
    }

    const media = itens.length ? total / itens.length : 0;
    const marcasUnicas = [...new Set(itens.map((produto) => produto.marca))];
    let tipoCatalogo;
    switch (marcasUnicas.length) {
        case 0: tipoCatalogo = "sem resultados"; break;
        case 1: tipoCatalogo = "uma marca"; break;
        default: tipoCatalogo = "múltiplas marcas";
    }

    // Variável local: existe apenas dentro desta função.
    const resumoLocal = `${itens.length} produto(s), ${tipoCatalogo}.`;
    return { total, media, nomes, texto: resumoLocal };
}

function renderizarProdutos(itens) {
    lista.replaceChildren();
    const fragmento = document.createDocumentFragment();

    // map prepara os dados formatados; filter e reduce são usados no processamento e resumo.
    const nomesFormatados = itens.map((produto) => produto.nome.toUpperCase());
    const produtosPremium = itens.filter((produto) => produto.preco > 600);
    const soma = itens.reduce((acumulador, produto) => acumulador + Number(produto.preco), 0);
    void nomesFormatados;
    void produtosPremium;
    void soma;

    itens.forEach((produto) => {
        const article = document.createElement("article");
        article.className = "produto";
        article.dataset.productId = String(produto.id);

        const img = document.createElement("img");
        img.src = produto.imagem;
        img.alt = `${produto.nome} da marca ${produto.marca}`;

        const titulo = document.createElement("h3");
        titulo.textContent = produto.nome;

        const descricao = document.createElement("p");
        descricao.textContent = produto.descricao;

        const marca = document.createElement("p");
        marca.textContent = `Marca: ${produto.marca} • ${produto.categoria}`;

        const preco = document.createElement("p");
        preco.className = "price";
        preco.textContent = formatarPreco(produto.preco);

        const classificacao = document.createElement("p");
        classificacao.textContent = `Faixa: ${classificarPreco(produto.preco)}`;

        const actions = document.createElement("div");
        actions.className = "product-actions";

        const botaoFavorito = document.createElement("button");
        botaoFavorito.type = "button";
        botaoFavorito.dataset.action = "favorite";
        botaoFavorito.setAttribute("aria-pressed", String(favoritos.has(produto.id)));
        botaoFavorito.textContent = favoritos.has(produto.id) ? "Favoritado" : "Favoritar";

        actions.append(botaoFavorito);
        article.append(img, titulo, descricao, marca, preco, classificacao, actions);
        fragmento.append(article);
    });

    lista.append(fragmento);
    const dados = obterResumo(itens);
    resumo.textContent = `${dados.texto} Valor somado: ${formatarPreco(dados.total)}. Média: ${formatarPreco(dados.media)}.`;
}

function atualizarCatalogo() {
    const resultado = processarProdutos(campoBusca.value, filtroMarca.value);
    renderizarProdutos(resultado);
}

campoBusca.addEventListener("input", atualizarCatalogo);
filtroMarca.addEventListener("change", atualizarCatalogo);

botaoTodos.addEventListener("click", () => {
    const mostrar = botaoTodos.getAttribute("aria-pressed") !== "true";
    botaoTodos.setAttribute("aria-pressed", String(mostrar));
    campoBusca.value = "";
    filtroMarca.value = "todas";
    atualizarCatalogo();
    botaoTodos.textContent = mostrar ? "Catálogo completo exibido" : "Mostrar todos os produtos";
});

// Delegação: o clique é tratado no elemento pai, inclusive para cards recriados depois.
lista.addEventListener("click", (evento) => {
    const botao = evento.target.closest('button[data-action="favorite"]');
    if (!botao) return;
    const card = botao.closest("[data-product-id]");
    const id = Number(card.dataset.productId);
    if (favoritos.has(id)) favoritos.delete(id);
    else favoritos.add(id);
    const marcado = favoritos.has(id);
    botao.setAttribute("aria-pressed", String(marcado));
    botao.textContent = marcado ? "Favoritado" : "Favoritar";
    resumo.textContent = `${favoritos.size} produto(s) favoritado(s).`;
});

menuBotao.addEventListener("click", () => {
    const aberto = menuBotao.getAttribute("aria-expanded") !== "true";
    menuBotao.setAttribute("aria-expanded", String(aberto));
    menu.classList.toggle("open", aberto);
});

menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) {
        menu.classList.remove("open");
        menuBotao.setAttribute("aria-expanded", "false");
    }
});

form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!form.reportValidity()) return;
    const nome = form.elements.nome.value.trim();
    const marca = form.elements.marca.value;
    const quantidade = Number(form.elements.quantidade.value);
    mensagemForm.textContent = `Obrigado, ${nome}! Seu interesse em ${quantidade} peça(s) da marca ${marca} foi registrado nesta demonstração.`;
    form.reset();
});

atualizarCatalogo();
