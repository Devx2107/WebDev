// DOM manipulation here 

const songsUl = document.getElementById('songsUl');

function renderSongs(songs) {
  songsUl.innerHTML = '';                      // clear the old list first

  songs.forEach(song => {
    const li = document.createElement('li');   // make an empty <li>

    const title = document.createElement('span');
    title.textContent = song.name;             // textContent is safe, innerHTML isn't for user data

    const audio = document.createElement('audio');
    audio.src = song.url;
    audio.controls = true;                     // gives you play/pause for free

    li.appendChild(title);
    li.appendChild(audio);
    songsUl.appendChild(li);                   // nothing shows up until this line
  });
}

async function loadSongs() {
  const res = await fetch('/song/getallsongs');
  const songs = await res.json();
  renderSongs(songs);
}

loadSongs();