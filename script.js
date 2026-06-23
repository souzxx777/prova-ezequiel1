let cartal = null;
let carta2 = null;
let bloqueado = false;
let paresEncontrados = 0;
const totalPares = 10;
let timer = null;
let tempoDecorrido = 0;
let nomeJogador = "";
let listaRankingGeral = [];

function formatarTempo(segundos) {
    let min = Math.floor(segundos / 60);
    let seg = segundos % 60;
    
    if (min < 10) {
        min = "0" + min;
    }
    if (seg < 10) {
        seg = "0" + seg;
    }
    return min + ":" + seg;
}

function mostrarToast(mensagem, tipo) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = "toast " + tipo;
    toast.textContent = mensagem;
    container.appendChild(toast);
    
    setTimeout(function() {
        toast.remove();
    }, 3000);
}

async function buscarPokemonsAleatorios(quantidade) {
    try {
        const ids = [];
        while (ids.length < quantidade) {
            let idAleatorio = Math.floor(Math.random() * 151) + 1;
            if (ids.indexOf(idAleatorio) === -1) {
                ids.push(idAleatorio);
            }
        }
        
        const pokemons = [];
        for (let i = 0; i < ids.length; i++) {
            const resp = await fetch("https://pokeapi.co/api/v2/pokemon/" + ids[i]);
            const dados = await resp.json();
            
            pokemons.push({
                id: dados.id,
                nome: dados.name,
                imagem: dados.sprites.other['official-artwork'].front_default,
                tipo: dados.types[0].type.name
            });
        }
        return pokemons;
    } catch (e) {
        return [];
    }
}

function renderizarCartas(pokemons) {
    const grid = document.getElementById("grid-cartas");
    grid.innerHTML = "";
    
    let listaDuplicada = [];
    for (let i = 0; i < pokemons.length; i++) {
        listaDuplicada.push(pokemons[i]);
        listaDuplicada.push(pokemons[i]);
    }
    
    listaDuplicada.sort(function() {
        return Math.random() - 0.5;
    });
    
    for (let i = 0; i < listaDuplicada.length; i++) {
        let poke = listaDuplicada[i];
        const card = document.createElement("div");
        card.className = "card";
        card.setAttribute("data-key", poke.id);
        
        let classeTipo = poke.tipo;
        if (classeTipo !== "fire" && classeTipo !== "water" && classeTipo !== "grass" && 
            classeTipo !== "psychic" && classeTipo !== "ghost" && classeTipo !== "electric" && 
            classeTipo !== "normal") {
            classeTipo = "outros";
        }

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-verso"></div>
                <div class="card-frente">
                    <img src="${poke.imagem}" alt="${poke.nome}">
                    <p>${poke.nome}</p>
                    <span class="badge-tipo ${classeTipo}">${poke.tipo}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    }
}

async function iniciarJogo() {
    const inputNome = document.getElementById("input-nome");
    nomeJogador = inputNome.value.trim();
    
    if (nomeJogador === "") {
        mostrarToast("Por favor, insira seu nome!", "error");
        return;
    }
    
    document.getElementById("tela-inicial").style.display = "none";
    document.getElementById("hud-nome").textContent = nomeJogador;
    
    timer = setInterval(function() {
        tempoDecorrido++;
        document.getElementById("hud-timer").textContent = formatarTempo(tempoDecorrido);
    }, 1000);
    
    const pokemons = await buscarPokemonsAleatorios(totalPares);
    renderizarCartas(pokemons);
    
    document.getElementById("grid-cartas").addEventListener("click", tratarCliqueCarta);
}

function tratarCliqueCarta(e) {
    const elementoClicado = e.target.closest(".card");
    if (!elementoClicado || bloqueado) return;
    if (elementoClicado.classList.contains("card-virada") || elementoClicado.classList.contains("card-acertada")) return;
    
    elementoClicado.classList.add("card-virada");
    
    if (cartal === null) {
        cartal = elementoClicado;
    } else {
        carta2 = elementoClicado;
        bloqueado = true;
        
        if (cartal.getAttribute("data-key") === carta2.getAttribute("data-key")) {
            cartal.classList.add("card-acertada");
            carta2.classList.add("card-acertada");
            paresEncontrados++;
            
            document.getElementById("hud-pares").textContent = paresEncontrados + " / " + totalPares;
            
            cartal = null;
            carta2 = null;
            bloqueado = false;
            
            verificarVitoria();
        } else {
            setTimeout(function() {
                cartal.classList.remove("card-virada");
                carta2.classList.remove("card-virada");
                cartal = null;
                carta2 = null;
                bloqueado = false;
            }, 1000);
        }
    }
}

function verificarVitoria() {
    if (paresEncontrados === totalPares) {
        clearInterval(timer);
        
        let pontuacao = 5000 - (tempoDecorrido * 10);
        if (pontuacao < 0) {
            pontuacao = 0;
        }
        
        encerrarJogo(nomeJogador, pontuacao, tempoDecorrido);
    }
}

function encerrarJogo(nome, pontuacao, tempo) {
    mostrarToast("Você venceu o jogo!", "success");
    
    document.getElementById("score-final").textContent = pontuacao + " pts";
    document.getElementById("tempo-final").textContent = "Tempo: " + formatarTempo(tempo);
    document.getElementById("tela-final").classList.remove("hidden");
    
    listaRankingGeral.push({
        nome_jogador: nome,
        pontuacao: pontuacao,
        tempo_segundos: tempo
    });
    

    listaRankingGeral.sort(function(a, b) {
        return b.pontuacao - a.pontuacao;
    });
    
    const tbody = document.querySelector("#tabela-ranking tbody");
    tbody.innerHTML = "";
    
    const medalhas = ["🥇", "🥈", "🥉"];
    
    for (let i = 0; i < listaRankingGeral.length; i++) {
        let r = listaRankingGeral[i];
        let destaque = "";
        
        if (r.nome_jogador === nomeJogador) {
            destaque = 'class="linha-destaque"';
        }
        
        let posicaoExibida = i + 1;
        if (i < 3) {
            posicaoExibida = medalhas[i];
        }
        
        tbody.innerHTML += `
            <tr ${destaque}>
                <td>${posicaoExibida}</td>
                <td>${r.nome_jogador}</td>
                <td>${r.pontuacao} pts</td>
                <td>${formatarTempo(r.tempo_segundos)}</td>
            </tr>`;
    }
}

function reiniciarJogo() {
    cartal = null;
    carta2 = null;
    bloqueado = false;
    paresEncontrados = 0;
    tempoDecorrido = 0;
    
    document.getElementById("hud-timer").textContent = "00:00";
    document.getElementById("hud-pares").textContent = "0 / 10";
    document.getElementById("grid-cartas").innerHTML = "";
    document.querySelector("#tabela-ranking tbody").innerHTML = "";
    document.getElementById("input-nome").value = "";
    
    document.getElementById("tela-final").classList.add("hidden");
    document.getElementById("tela-inicial").style.display = "flex";
}

document.getElementById("iniciarJogo").addEventListener("click", iniciarJogo);
document.getElementById("reiniciarJogo").addEventListener("click", reiniciarJogo);