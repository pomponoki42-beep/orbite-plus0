// Sample games data
const gamesData = [
  { id: 1, name: 'Super Mario Bros', system: 'NES', region: 'JP', year: 1985, rating: 9.5 },
  { id: 2, name: 'The Legend of Zelda', system: 'NES', region: 'JP', year: 1986, rating: 9.3 },
  { id: 3, name: 'Sonic the Hedgehog', system: 'Genesis', region: 'JP', year: 1991, rating: 8.8 },
  { id: 4, name: 'Final Fantasy VII', system: 'PS1', region: 'JP', year: 1997, rating: 9.6 },
  { id: 5, name: 'Halo: Combat Evolved', system: 'Xbox', region: 'US', year: 2001, rating: 9.7 },
  { id: 6, name: 'The Legend of Zelda: Ocarina of Time', system: 'N64', region: 'JP', year: 1998, rating: 9.8 },
  { id: 7, name: 'Chrono Trigger', system: 'SNES', region: 'JP', year: 1995, rating: 9.4 },
  { id: 8, name: 'Metal Gear Solid', system: 'PS1', region: 'JP', year: 1998, rating: 9.2 },
  { id: 9, name: 'Street Fighter II', system: 'Arcade', region: 'JP', year: 1991, rating: 9.0 },
  { id: 10, name: 'Pac-Man', system: 'Arcade', region: 'US', year: 1980, rating: 8.5 }
];

// Leaderboard data (stored in localStorage)
let leaderboardData = JSON.parse(localStorage.getItem('leaderboard')) || [];

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
  populateFilterOptions();
  displayGames(gamesData);
  displayLeaderboard();
  populateGameSelect();
});

// Populate filter dropdowns
function populateFilterOptions() {
  const systems = [...new Set(gamesData.map(game => game.system))];
  const regions = [...new Set(gamesData.map(game => game.region))];

  const systemSelect = document.getElementById('systemFilter');
  const regionSelect = document.getElementById('regionFilter');

  systems.forEach(system => {
    const option = document.createElement('option');
    option.value = system;
    option.textContent = system;
    systemSelect.appendChild(option);
  });

  regions.forEach(region => {
    const option = document.createElement('option');
    option.value = region;
    option.textContent = region;
    regionSelect.appendChild(option);
  });
}

// Populate game select in leaderboard form
function populateGameSelect() {
  const gameSelect = document.getElementById('playerGame');
  gamesData.forEach(game => {
    const option = document.createElement('option');
    option.value = game.id;
    option.textContent = game.name;
    gameSelect.appendChild(option);
  });
}

// Display games
function displayGames(games) {
  const gamesList = document.getElementById('gamesList');
  const gamesLoading = document.getElementById('gamesLoading');

  gamesList.innerHTML = '';

  if (games.length === 0) {
    gamesList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #aaa;">Aucun jeu trouvé.</p>';
  } else {
    games.forEach(game => {
      const gameCard = document.createElement('div');
      gameCard.className = 'game-card';
      gameCard.innerHTML = `
        <h3>${game.name}</h3>
        <p><strong>Système:</strong> ${game.system}</p>
        <p><strong>Région:</strong> ${game.region}</p>
        <p><strong>Année:</strong> ${game.year}</p>
        <p><strong>Note:</strong> ⭐ ${game.rating}/10</p>
      `;
      gamesList.appendChild(gameCard);
    });
  }

  gamesList.style.display = 'grid';
  gamesLoading.style.display = 'none';
}

// Filter games
function filterGames() {
  const system = document.getElementById('systemFilter').value;
  const region = document.getElementById('regionFilter').value;

  const filtered = gamesData.filter(game => {
    return (system === '' || game.system === system) &&
           (region === '' || game.region === region);
  });

  displayGames(filtered);
}

// Reset filters
function resetFilters() {
  document.getElementById('systemFilter').value = '';
  document.getElementById('regionFilter').value = '';
  displayGames(gamesData);
}

// Add player to leaderboard
function addPlayer() {
  const playerName = document.getElementById('playerName').value.trim();
  const playerGame = document.getElementById('playerGame').value;
  const playerKills = parseInt(document.getElementById('playerKills').value);
  const playerScore = parseInt(document.getElementById('playerScore').value);

  if (!playerName || !playerGame || isNaN(playerKills) || isNaN(playerScore)) {
    alert('Veuillez remplir tous les champs correctement.');
    return;
  }

  const game = gamesData.find(g => g.id == playerGame);
  const player = {
    id: Date.now(),
    name: playerName,
    game: game.name,
    kills: playerKills,
    score: playerScore,
    date: new Date().toLocaleDateString('fr-FR')
  };

  leaderboardData.push(player);
  leaderboardData.sort((a, b) => b.score - a.score);
  localStorage.setItem('leaderboard', JSON.stringify(leaderboardData));

  // Clear form
  document.getElementById('playerName').value = '';
  document.getElementById('playerGame').value = '';
  document.getElementById('playerKills').value = '';
  document.getElementById('playerScore').value = '';

  displayLeaderboard();
}

// Display leaderboard
function displayLeaderboard() {
  const leaderboardDiv = document.getElementById('leaderboard');

  if (leaderboardData.length === 0) {
    leaderboardDiv.innerHTML = '<p style="text-align: center; color: #aaa;">Aucun joueur enregistré pour l\'instant.</p>';
    return;
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Joueur</th>
          <th>Jeu</th>
          <th>Score</th>
          <th>Kills</th>
          <th>Date</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  leaderboardData.forEach((player, index) => {
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '����' : '⚪';
    html += `
      <tr>
        <td><span class="medal">${medal}</span>${index + 1}</td>
        <td>${player.name}</td>
        <td>${player.game}</td>
        <td>${player.score.toLocaleString('fr-FR')}</td>
        <td>${player.kills}</td>
        <td>${player.date}</td>
        <td><button class="delete-btn" onclick="deletePlayer(${player.id})">Supprimer</button></td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  leaderboardDiv.innerHTML = html;
}

// Delete player from leaderboard
function deletePlayer(id) {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce joueur ?')) {
    leaderboardData = leaderboardData.filter(player => player.id !== id);
    localStorage.setItem('leaderboard', JSON.stringify(leaderboardData));
    displayLeaderboard();
  }
}