import React, { useState, useEffect, useRef } from "react";

const API_KEY = "727c6a97";

function App() {
  const [query, setQuery] = useState("Ironman");
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Debounce Input
   const debounceTimeout = useRef(null);
  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      fetchMovies(value);
    }, 500);
    //fetchMovies(value)
  };

  // Fetch movie list
  const fetchMovies = async (searchTerm) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${searchTerm}`
      );
      const data = await res.json();
      if (data.Response === "True") {
        setMovies(data.Search);
        setError("");
      } else {
        setMovies([]);
        setError(data.Error);
      }
    } catch (err) {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Fetch details for modal
  const fetchMovieDetails = async (id) => {
    const res = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`
    );
    const data = await res.json();
    setSelectedMovie(data);
  };

  useEffect(() => {
    fetchMovies(query);
  }, []);

  return (
    <div className="container">
      <h1>🎬 Movie Search App</h1>
      <input
        type="text"
        placeholder="Search movies here..."
        value={query}
        onChange={handleSearch}
      />

      {loading && <p className="loading">Loading...</p>}
      {error && <p className="error">{error}</p>}

      <div className="movie-grid">
        {movies.map((movie) => (
          <div
            key={movie.imdbID}
            className="movie-card"
            onClick={() => fetchMovieDetails(movie.imdbID)}
          >
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/300x450?text=No+Image"
              }
              alt={movie.Title}
            />
            <h3>{movie.Title}</h3>
            <p>{movie.Year}</p>
          </div>
        ))}
      </div>

      {selectedMovie && (
        <div className="modal" onClick={() => setSelectedMovie(null)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={
                selectedMovie.Poster !== "N/A"
                  ? selectedMovie.Poster
                  : "https://via.placeholder.com/300x450?text=No+Image"
              }
              alt={selectedMovie.Title}
            />
            <div className="modal-info">
              <h2>{selectedMovie.Title}</h2>
              <p>
                <strong>Year:</strong> {selectedMovie.Year}
              </p>
              <p>
                <strong>Genre:</strong> {selectedMovie.Genre}
              </p>
              <p>
                <strong>IMDB Rating:</strong> {selectedMovie.imdbRating}
              </p>
              <p>{selectedMovie.Plot}</p>
              <button onClick={() => setSelectedMovie(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
