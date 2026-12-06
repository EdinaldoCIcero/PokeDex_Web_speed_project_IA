const lens = document.getElementById('camera-lens');
const pokeIdEl = document.getElementById('poke-id');
const pokeNameEl = document.getElementById('poke-name');
const pokeImgEl = document.getElementById('poke-img');
const pokeTypesEl = document.getElementById('poke-types');
const pokeDescEl = document.getElementById('poke-desc');
const btnRandom = document.getElementById('btn-random');
const btnCry = document.getElementById('btn-cry');

let currentCryUrl = null;
const MAX_POKEMON = 1025; // Total atual da Pokédex Nacional

// Tradução e cores oficiais dos tipos
const TYPE_TRANSLATIONS = {
  normal:   { label: 'Normal',    color: '#A8A77A' },
  fire:     { label: 'Fogo',      color: '#EE8130' },
  water:    { label: 'Água',      color: '#6390F0' },
  electric: { label: 'Elétrico',  color: '#F7D02C' },
  grass:    { label: 'Planta',    color: '#7AC74C' },
  ice:      { label: 'Gelo',      color: '#96D9D6' },
  fighting: { label: 'Lutador',   color: '#C22E28' },
  poison:   { label: 'Venenoso',  color: '#A33EA1' },
  ground:   { label: 'Terrestre', color: '#E2BF65' },
  flying:   { label: 'Voador',    color: '#A98FF3' },
  psychic:  { label: 'Psíquico',  color: '#F95587' },
  bug:      { label: 'Inseto',    color: '#A6B91A' },
  rock:     { label: 'Pedra',     color: '#B6A136' },
  ghost:    { label: 'Fantasma',  color: '#735797' },
  dragon:   { label: 'Dragão',    color: '#6F35FC' },
  dark:     { label: 'Sombrio',   color: '#705746' },
  steel:    { label: 'Aço',       color: '#B7B7CE' },
  fairy:    { label: 'Fada',      color: '#D685AD' }
};

// Traduz a descrição de inglês para PT-BR usando API pública gratuita
async function translateToPtBr(englishText) {
  try {
    const cleanText = englishText.replace(/[\n\f\r]+/g, ' ').trim();
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=en|pt-BR`;
    const res = await fetch(url);
    const data = await res.json();
    if (data?.responseData?.translatedText) {
      return data.responseData.translatedText;
    }
    return cleanText;
  } catch {
    return englishText;
  }
}

async function fetchRandomPokemon() {
  const randomId = Math.floor(Math.random() * MAX_POKEMON) + 1;

  // Animação de escaneamento
  lens.classList.add('scanning');
  pokeImgEl.classList.add('loading');
  pokeDescEl.textContent = 'Escaneando Pokémon...';
  btnRandom.disabled = true;

  try {
    // Busca dados principais + dados da espécie (onde fica a descrição) em paralelo
    const [pokeRes, speciesRes] = await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${randomId}`)
    ]);

    const pokeData = await pokeRes.json();
    const speciesData = await speciesRes.json();

    // Número e Nome
    pokeIdEl.textContent = `#${String(pokeData.id).padStart(3, '0')}`;
    pokeNameEl.textContent = pokeData.name.replace(/-/g, ' ').toUpperCase();

    // Imagem (prioriza arte oficial em alta definição)
    const artwork =
      pokeData.sprites.other['official-artwork'].front_default ||
      pokeData.sprites.front_default;

    pokeImgEl.src = artwork;
    pokeImgEl.onload = () => pokeImgEl.classList.remove('loading');

    // Grito (Cry) do Pokémon
    currentCryUrl = pokeData.cries?.latest || pokeData.cries?.legacy || null;

    // Tipos em PT-BR
    pokeTypesEl.innerHTML = '';
    pokeData.types.forEach(({ type }) => {
      const info = TYPE_TRANSLATIONS[type.name] || { label: type.name, color: '#777' };
      const badge = document.createElement('span');
      badge.className = 'type-badge';
      badge.style.backgroundColor = info.color;
      badge.textContent = info.label;
      pokeTypesEl.appendChild(badge);
    });

    // Pega descrição em inglês e traduz para PT-BR
    const entry = speciesData.flavor_text_entries.find(
      (item) => item.language.name === 'en'
    );

    if (entry) {
      const translatedDesc = await translateToPtBr(entry.flavor_text);
      pokeDescEl.textContent = translatedDesc;
    } else {
      pokeDescEl.textContent = 'Nenhuma descrição registrada para este Pokémon.';
    }
  } catch (error) {
    pokeDescEl.textContent = 'Erro de conexão com a PokéAPI. Tente novamente!';
  } finally {
    lens.classList.remove('scanning');
    btnRandom.disabled = false;
  }
}

// Tocar o som do Pokémon atual
btnCry.addEventListener('click', () => {
  if (!currentCryUrl) return;
  const audio = new Audio(currentCryUrl);
  audio.volume = 0.5;
  audio.play().catch(() => {});
});

// Botão de sortear
btnRandom.addEventListener('click', fetchRandomPokemon);

// Carrega o primeiro Pokémon ao abrir a página
fetchRandomPokemon();