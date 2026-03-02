// Remplace TA_CLÉ_API par ta vraie clé TMDB
const API_KEY = 'TA_CLÉ_API';  
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/';

const moviesContainer = document.getElementById('movies');
const searchInput = document.getElementById('searchInput');

async function fetchMovies(endpoint) {
  try {
    const url = `${BASE_URL}${endpoint}&api_key=${API_KEY}&language=fr-FR`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur ${response.status}`);
    }

    const data = await response.json();
    showMovies(data.results || []);
  } catch (error) {
    moviesContainer.innerHTML = `
      <p style="grid-column: 1 / -1; text-align: center; color: #f85149; padding: 3rem 1rem;">
        ${error.message.includes('401') ? 'Clé API invalide ou manquante' : 'Impossible de charger les films'}<br>
        <small>${error.message}</small>
      </p>`;
  }
}

function showMovies(movies) {
  moviesContainer.innerHTML = '';

  if (!movies || movies.length === 0) {
    moviesContainer.innerHTML = `
      <p style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: #8b949e;">
        Aucun film trouvé 😔
      </p>`;
    return;
  }

  movies.forEach(movie => {
    const card = document.createElement('div');
    card.className = 'movie-card';

    const poster = movie.poster_path
      ? (() => {
          const path = movie.poster_path;
          const src = `${IMG_BASE}w500${path}`;
          const srcset = `${IMG_BASE}w300${path} 300w, ${IMG_BASE}w500${path} 500w, ${IMG_BASE}w780${path} 780w`;
          const sizes = `(max-width: 600px) 160px, (max-width: 900px) 200px, 220px`;
          return `<img src="${src}" srcset="${srcset}" sizes="${sizes}" alt="${movie.title || movie.name}" loading="lazy">`;
        })()
      : `<div class="no-poster"><img src="assets/no-poster.svg" alt="Pas d'affiche" class="no-poster-img" loading="lazy"></div>`;

    const year = movie.release_date 
      ? movie.release_date.split('-')[0] 
      : '—';

    const rating = movie.vote_average 
      ? movie.vote_average.toFixed(1) 
      : '?';

    card.innerHTML = `
      ${poster}
      <div class="movie-info">
        <h3>${movie.title || movie.name || 'Titre inconnu'}</h3>
        <p>${year}</p>
        <p class="vote">★ ${rating}</p>
      </div>
    `;

    // Petit aperçu au clic (tu peux remplacer par un beau modal plus tard)
    card.addEventListener('click', () => {
      const overview = movie.overview 
        ? movie.overview.substring(0, 280) + (movie.overview.length > 280 ? '...' : '')
        : 'Aucun synopsis disponible.';
      
      alert(`${movie.title}\n\n${overview}\n\nNote : ${rating}/10`);
    });

    moviesContainer.appendChild(card);
  });
}

// Films tendances au démarrage
fetchMovies('/trending/movie/week');

// Recherche avec debounce
let searchTimeout;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  
  searchTimeout = setTimeout(() => {
    const query = searchInput.value.trim();
    
    if (query.length < 2) {
      fetchMovies('/trending/movie/week');
      return;
    }
    
    fetchMovies(`/search/movie?query=${encodeURIComponent(query)}`);
  }, 450);
});