// ==========================
// CONFIG SUPABASE
// ==========================
const SUPABASE_URL = "https://ighfojpmyedyirrvaand.supabase.co";
const SUPABASE_KEY = "sb_publishable_duELnzx9cVKhQn5xaqx5Zw_D2nTcqKE";

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================
// ESTADO DO APLICATIVO
// ==========================
let step = 0;

const respostas = {
    nota_produto: null,
    nota_atendimento: null,
    nps: null,
    comentario: ""
};

// ==========================
// ATUALIZAÇÃO DA BARRA
// ==========================
function atualizarProgresso() {
    const progresso = (step / 4) * 100;
    const bar = document.getElementById("progress-bar");
    if (bar) bar.style.width = progresso + "%";
}

// ==========================
// RENDERIZAÇÃO DA INTERFACE
// ==========================
function render() {
    const pergunta = document.getElementById("pergunta");
    const respostasDiv = document.getElementById("respostas");
    const container = document.querySelector(".container");

    // 1. Reinicia a animação de "reveal" para cada nova pergunta
    container.classList.remove("pergunta-animada");
    void container.offsetWidth; // Força o reflow do navegador
    container.classList.add("pergunta-animada");

    respostasDiv.innerHTML = "";
    atualizarProgresso();

    // PASSO 0 e 1: Estrelas (Produto e Atendimento)
    if (step === 0 || step === 1) {
        pergunta.innerText = step === 0 ? "Como você avalia o produto?" : "Como foi o atendimento?";
        
        const campo = step === 0 ? 'nota_produto' : 'nota_atendimento';
        const starContainer = document.createElement("div");
        starContainer.style.display = "flex";
        starContainer.style.justifyContent = "center";
        starContainer.style.gap = "10px";

        for (let i = 1; i <= 5; i++) {
            starContainer.innerHTML += `
                <button class="star-btn" onclick="responder('${campo}', ${i})">
                    ⭐
                </button>`;
        }
        respostasDiv.appendChild(starContainer);
    }

    // PASSO 2: NPS (Nota de 0 a 10)
    else if (step === 2) {
        pergunta.innerText = "De 0 a 10, você nos indicaria?";
        
        const npsGrid = document.createElement("div");
        npsGrid.className = "nps-grid";

        for (let i = 0; i <= 10; i++) {
            npsGrid.innerHTML += `
                <button onclick="responder('nps', ${i})">${i}</button>`;
        }
        respostasDiv.appendChild(npsGrid);
    }

    // PASSO 3: Comentário Final
    else if (step === 3) {
        pergunta.innerText = "Quer deixar um comentário?";
        respostasDiv.innerHTML = `
            <textarea id="comentario" rows="4" placeholder="Sua opinião é muito importante..."></textarea>
            <button class="btn-enviar" onclick="enviar()">Enviar Feedback</button>
        `;
    }

    // PASSO 4: Sucesso e Confetes
    else if (step === 4) {
        // Dispara a chuva de confetes nas cores da marca (Verde e Branco)
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#6aa884', '#ffffff', '#2d3e1d']
        });

        pergunta.innerText = "Valeu demais!";
        respostasDiv.innerHTML = `
            <div class="thankyou">
                <span style="font-size: 50px;">🍢</span><br><br>
                Feedback enviado com sucesso!<br>
                O <strong>Armazém Vargas</strong> agradece e espera você de volta em breve. 💚
            </div>
        `;
    }
}

// ==========================
// LÓGICA DE RESPOSTAS
// ==========================
function responder(campo, valor) {
    respostas[campo] = valor;
    step++;
    render();
}

// ==========================
// INTEGRAÇÃO SUPABASE
// ==========================
async function enviar() {
    const comentarioInput = document.getElementById("comentario");
    respostas.comentario = comentarioInput ? comentarioInput.value : "";

    console.log("Enviando:", respostas);

    try {
        // Assume que o supabaseClient foi inicializado corretamente no HTML
        const { data, error } = await supabaseClient
            .from("feedbacks")
            .insert([respostas]);

        if (error) {
            alert("Erro ao enviar: " + error.message);
            console.error("Erro Supabase:", error);
            return;
        }

        step++;
        render();

    } catch (err) {
        console.error("Erro inesperado:", err);
        alert("Erro de conexão com o banco de dados.");
    }
}

// INICIALIZAÇÃO
render();