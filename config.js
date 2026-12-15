import api from './api.js';

export const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${api}`,
  },
};

export const endpoints = {
  trending: `${BASE_URL}/trending/movie/week?language=en-US`,
  popular: `${BASE_URL}/movie/popular?language=en-US&page=1`,
  upcoming: `${BASE_URL}/movie/upcoming?language=en-US&page=1`,
  search: (query) =>
    `${BASE_URL}/search/movie?query=${encodeURIComponent(query)}&language=en-US&page=1`,
  movieDetails: (id) => `${BASE_URL}/movie/${id}?language=en-US`,
};

export const posterUrl = (path, size = 'w500') =>
  path ? `${IMAGE_BASE_URL}/${size}${path}` : '';

export async function fetchJson(url) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.status}`);
  }
  return response.json();
}

function mapMovie(movie) {
  return {
    id: movie.id,
    title: movie.title || 'Untitled',
    poster: posterUrl(movie.poster_path),
    releaseDate: movie.release_date || '',
    rating: typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : 'N/A',
  };
}

export async function fetchTrending(limit = 12) {
  const data = await fetchJson(endpoints.trending);
  const results = Array.isArray(data.results) ? data.results.slice(0, limit) : [];
  return results.map(mapMovie);
}

export async function fetchPopular(limit = 12) {
  const data = await fetchJson(endpoints.popular);
  const results = Array.isArray(data.results) ? data.results.slice(0, limit) : [];
  return results.map(mapMovie);
}

export async function fetchComingSoon(limit = 12) {
  const data = await fetchJson(endpoints.upcoming);
  const results = Array.isArray(data.results) ? data.results.slice(0, limit) : [];
  return results.map(mapMovie);
}

export async function searchMovies(query) {
  const text = String(query || '').trim();
  if (!text) return [];
  const data = await fetchJson(endpoints.search(text));
  const results = Array.isArray(data.results) ? data.results : [];
  return results.map(mapMovie);
}

export async function fetchMovieDetail(id) {
  const movie = await fetchJson(endpoints.movieDetails(id));
  return {
    id: movie.id,
    title: movie.title || 'Untitled',
    overview: movie.overview || 'No description available.',
    poster: posterUrl(movie.poster_path),
    backdrop: posterUrl(movie.backdrop_path, 'w780'),
    releaseDate: movie.release_date || 'TBA',
    runtime: typeof movie.runtime === 'number' && movie.runtime > 0 ? `${movie.runtime} min` : 'Unknown',
    rating: typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : 'N/A',
    genres: Array.isArray(movie.genres) ? movie.genres.map((g) => g.name) : [],
  };
}
