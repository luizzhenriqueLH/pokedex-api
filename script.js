// Seleciona os elementos do HTML (DOM) que vamos manipular
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const statusMessage = document.getElementById('status-message');
const pokemonCard = document.getElementById('pokemon-card');

const pokemonNumber = document.getElementById('pokemon-number');
const pokemonName = document.getElementById('pokemon-name');
const pokemonImage = document.getElementById('pokemon-image');
const pokemonTypes = document.getElementById('pokemon-types');
const pokemonHeight = document.getElementById('pokemon-height');
const pokemonWeight = document.getElementById('pokemon-weight');

const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

// Variável de controle para saber qual Pokémon está sendo exibido agora
let currentPokemonId = 1;

// Dicionário de cores para deixar as etiquetas de tipo mais bonitas
const typeColors = {
    fire: '#f08030',
    water: '#6890f0',
    grass: '#78c850',
    electric: '#f8d030',
    ice: '#98d8d8',
    fighting: '#c03028',
    poison: '#a040a0',
    ground: '#e0c068',
    flying: '#a890f0',
    psychic: '#f85888',
    bug: '#a8b820',
    rock: '#b8a038',
    ghost: '#705898',
    dragon: '#7038f8',
    dark: '#705848',
    steel: '#b8b8d0',
    fairy: '#ee99ac',
    normal: '#a8a878'
};

/**
 * Função assíncrona que busca os dados de um Pokémon na PokéAPI
 * @param {string|number} query - Nome ou ID do Pokémon
 */
async function fetchPokemon(query) {
    // Limpa espaços extras e converte para minúsculas (a API exige minúsculas)
    const formattedQuery = String(query).trim().toLowerCase();

    if (!formattedQuery) return;

    // Mostra aviso de carregamento
    statusMessage.textContent = 'Buscando Pokémon...';
    pokemonCard.classList.add('hidden');

    try {
        // Faz a requisição HTTP para a PokéAPI
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${formattedQuery}`);

        // Se a resposta não for OK (ex: erro 404 - não encontrado), dispara um erro
        if (!response.ok) {
            throw new Error('Pokémon não encontrado!');
        }

        // Converte o corpo da resposta de texto JSON para um objeto JavaScript
        const data = await response.json();

        // Chama a função para preencher a tela com os dados recebidos
        renderPokemon(data);
        statusMessage.textContent = '';

    } catch (error) {
        // Caso ocorra erro de rede ou Pokémon não exista, avisa o usuário
        statusMessage.textContent = error.message || 'Erro ao buscar dados da API.';
        pokemonCard.classList.add('hidden');
    }
}

/**
 * Atualiza o HTML com as informações do Pokémon retornado pela API
 * @param {Object} data - Objeto JSON retornado pela PokéAPI
 */
function renderPokemon(data) {
    // Atualiza o ID atual para que os botões Anterior/Próximo funcionem corretamente
    currentPokemonId = data.id;

    // Formata o número com 3 dígitos (ex: 1 vira #001, 25 vira #025)
    pokemonNumber.textContent = `#${String(data.id).padStart(3, '0')}`;
    pokemonName.textContent = data.name;

    // Tenta pegar a imagem oficial de alta qualidade; se não existir, usa o sprite padrão
    const officialArtwork = data.sprites.other['official-artwork'].front_default;
    pokemonImage.src = officialArtwork || data.sprites.front_default || '';
    pokemonImage.alt = `Imagem do Pokémon ${data.name}`;

    // Limpa os tipos anteriores e cria novas etiquetas (badges) para cada tipo
    pokemonTypes.innerHTML = '';
    data.types.forEach((item) => {
        const typeName = item.type.name;
        const badge = document.createElement('span');
        badge.classList.add('type-badge');
        badge.textContent = typeName;
        badge.style.backgroundColor = typeColors[typeName] || '#6c757d';
        pokemonTypes.appendChild(badge);
    });

    // A API retorna altura em decímetros e peso em hectogramas, por isso dividimos por 10
    pokemonHeight.textContent = `${(data.height / 10).toFixed(1)} m`;
    pokemonWeight.textContent = `${(data.weight / 10).toFixed(1)} kg`;

    // Desabilita o botão "Anterior" se já estiver no primeiro Pokémon (#1)
    prevBtn.disabled = currentPokemonId <= 1;

    // Torna o cartão visível na tela
    pokemonCard.classList.remove('hidden');
}

// Evento quando o usuário envia o formulário de busca (clique ou Enter)
searchForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Evita que a página recarregue ao enviar o formulário
    fetchPokemon(searchInput.value);
    searchInput.value = '';
});

// Eventos dos botões de navegação
prevBtn.addEventListener('click', () => {
    if (currentPokemonId > 1) {
        fetchPokemon(currentPokemonId - 1);
    }
});

nextBtn.addEventListener('click', () => {
    fetchPokemon(currentPokemonId + 1);
});

// Carrega o Pokémon #1 (Bulbasaur) automaticamente ao abrir a página
fetchPokemon(currentPokemonId);