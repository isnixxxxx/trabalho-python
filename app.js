

const form = document.getElementById('chatgpt-form');
const textarea = document.getElementById('document-text');
const messagesDiv = document.getElementById('chatgpt-messages');

function addMessage(text, sender = 'user') {
    const msg = document.createElement('div');
    msg.className = 'chatgpt-message' + (sender === 'user' ? ' user' : '');
    msg.textContent = text;
    messagesDiv.appendChild(msg);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}



// Perguntas personalizadas
const perguntas = [
    '👋 Olá! Eu sou seu assistente de nutrição virtual.\n\nPosso te ajudar com dicas personalizadas, sugestões de refeições saudáveis, e te acompanhar nos seus objetivos.\n\nVamos começar? 😊',
    'Para personalizar suas dicas, posso te fazer algumas perguntas rápidas?',
    '📍 Qual é o seu nome?',
    '📆 Qual sua idade?',
    '⚖️ Qual seu peso atual?',
    '📏 Qual sua altura?',
    'Qual seu principal objetivo no momento?\n1️⃣ Emagrecer\n2️⃣ Ganhar massa muscular\n3️⃣ Melhorar minha alimentação\n4️⃣ Controlar uma condição de saúde\n5️⃣ Outro',
    // Se resposta for "4" (condição de saúde), pergunta extra
    '🩺 Pode me dizer qual condição de saúde você quer controlar? (ex: diabetes, colesterol, gastrite...)',
    '☕ Você costuma tomar café da manhã? O que geralmente come?',
    '🥗 Costuma incluir frutas e vegetais no seu dia a dia?',
    '🚰 Quantos copos de água você bebe por dia, em média?',
    '🏃‍♀️ Você faz atividade física?\n( ) Sim, frequentemente\n( ) Às vezes\n( ) Não',
    '⏱️ Você tem horários regulares para comer?',
    'Tem alguma preferência alimentar?\n( ) Vegetariano\n( ) Vegano\n( ) Onívoro\n( ) Outro',
    'Tem alguma restrição alimentar?\n( ) Lactose\n( ) Glúten\n( ) Açúcar\n( ) Nenhuma\n( ) Outra',
    'Tem algum alimento que você evita ou não gosta?'
];

let etapa = 0;
let respostas = [];
let condicaoSaudePerguntada = false;

window.addEventListener('DOMContentLoaded', () => {
    addMessage(perguntas[etapa], 'bot');
});

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const text = textarea.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    respostas.push(text);
    textarea.value = '';

    // Lógica condicional para condição de saúde
    if (etapa === 6 && (text === '4' || text.toLowerCase().includes('condição'))) {
        etapa++;
        condicaoSaudePerguntada = true;
        setTimeout(() => {
            addMessage(perguntas[etapa], 'bot');
        }, 600);
        return;
    }

    // Pula pergunta de condição de saúde se não for o caso
    if (etapa === 7 && !condicaoSaudePerguntada) {
        etapa++;
    }

    etapa++;
    if (etapa < perguntas.length) {
        setTimeout(() => {
            addMessage(perguntas[etapa], 'bot');
        }, 600);
        return;
    }

    // Mensagem de carregando
    addMessage('Pensando...', 'bot');

    // Monta texto para o backend
    const textoFinal = respostas.map((r, i) => `${perguntas[i+2] ? perguntas[i+2] : 'Resposta'}: ${r}`).join('\n');

    try {
        const response = await fetch('http://localhost:3000/alimentacao', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textoFinal })
        });
        const data = await response.json();
        messagesDiv.lastChild.remove();
        let reply = '';
        if (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0].text) {
            reply = data.candidates[0].content.parts[0].text;
        } else if (data.error) {
            reply = data.error;
        } else {
            reply = 'Erro ao gerar resposta.';
        }
        addMessage(reply, 'bot');
    } catch (error) {
        messagesDiv.lastChild.remove();
        addMessage('Ocorreu um erro. Tente novamente mais tarde.', 'bot');
    }
});
