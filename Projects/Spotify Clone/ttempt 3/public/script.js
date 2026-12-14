const playButtons = document.querySelectorAll('.play-button');
const audioPlayer = document.getElementById('audio-player');
const currentTitle = document.getElementById('current-title');
const currentArtist = document.getElementById('current-artist');
const search = document.getElementById('search');
const songRows = document.querySelectorAll('.song-row');
const noResults = document.getElementById('no-results');

playButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    audioPlayer.src = button.dataset.url;
    currentTitle.textContent = button.dataset.title;
    currentArtist.textContent = button.dataset.artist;
    audioPlayer.play().catch(function () {
      currentArtist.textContent = 'Could not play this file. Try another audio format.';
    });
  });
});

search.addEventListener('input', function () {
  const searchText = search.value.toLowerCase().trim();
  let visibleSongs = 0;
  songRows.forEach(function (row) {
    const title = row.dataset.title.toLowerCase();
    const artist = row.dataset.artist.toLowerCase();
    const matches = title.includes(searchText) || artist.includes(searchText);
    row.hidden = !matches;
    if (matches) visibleSongs++;
  });
  noResults.hidden = visibleSongs > 0 || searchText === '' || songRows.length === 0;
});
