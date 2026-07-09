document.addEventListener('DOMContentLoaded', function () {



    document.getElementById('profile-response').innerHTML = '';
    load_profile();
    const searchInput = document.getElementById('search-profile');
    const responseUser = document.getElementById('profile-response');

    searchInput.addEventListener('change', function () {
        const username = searchInput.value.trim();
        if (username) {
            const response = load_profile(username);
            response.then(data => {
                document.getElementById('profile-response').innerHTML = 'loading ...';
                setTimeout(() => {
                    if (data.message === 'Not Found') {
                        // document.getElementById('profile-response').innerHTML = 'User not found';
                        Swal.fire({
                            title: 'Error!',
                            text: 'User not found!',
                            icon: 'error',
                            confirmButtonText: 'Accept'
                        })
                        return;
                    }
                    create_element_response(data.avatar_url, data.login, data.bio);
                }, 1500);
            }).catch(error => {
                console.error('Error fetching user data:', error);
            });
        }

    })
    responseUser.addEventListener('click', function () {
        const username = searchInput.value.trim();
        if (username) {
            const response = load_profile(username);
            response.then(data => {

                setTimeout(() => {
                    document.getElementById('img-profile').src = data.avatar_url;
                    document.getElementById('followers').innerText = data.followers;
                    document.getElementById('following').innerText = data.following;
                    document.getElementById('location').innerText = data.location || 'No location available';
                    create_user_repos(data.login, data.bio, 4);

                    responseUser.innerHTML = '';
                }, 1000);
            }).catch(error => {
                console.error('Error fetching user data:', error);
            });
        }
    })

})



async function load_profile(username = 'github') {
    // Fetch user data from GitHub API
    const response = await fetch(`https://api.github.com/users/${username}`)
    const data = await response.json();
    console.log(data)
    return data;
}
async function load_repos(username) {
    // Fetch user repositories from GitHub API
    const response = await fetch(`https://api.github.com/users/${username}/repos`)
    const data = await response.json();
    console.log(data)
    return data
}
function create_element_response(image, username, bio) {
    const profileResponse = document.getElementById('profile-response');

    profileResponse.innerHTML = `
      <div class="profile-response">
        <img id="user-response-img" src="${image}" alt="response img" class="img">
        <div class="response-content">
          <a href="#" id="user-response-link" style="text-decoration: none; color: #CDD5E0;">
            <span id="user-response">${username}</span>
          </a>
          
          <span id="user-bio">${bio || 'No bio available'}</span>
        </div>
      </div>
      `
}

function obtenerDiasTranscurridos(fecha1, fecha2) {
    // Convierte ambas fechas a milisegundos
    const milisegundos1 = new Date(fecha1).getTime();
    const milisegundos2 = new Date(fecha2).getTime();

    // Calcula la diferencia absoluta y la pasa a días
    const diferenciaMs = Math.abs(milisegundos2 - milisegundos1);
    const milisegundosPorDia = 1000 * 60 * 60 * 24;

    return Math.floor(diferenciaMs / milisegundosPorDia);
}
function create_user_repos(username, bio, repos) {
    const userInfo = document.getElementById('user-info');
    const data = load_repos(username)
    const repositories = ""
    userInfo.innerHTML = `

          <span id="user-response">${username}</span>
          <span id="user-bio">${bio || 'No bio available'}</span>

      `

    data.then(data => {
        let resp;
        if (repos > 0) {
            resp = data.slice(0, repos)
        } else {
            resp = data
        }
        const repoView = document.createElement('div');
        repoView.textContent = 'View all repositories';
        repoView.addEventListener('click', () => { create_user_repos(username, bio, 0 ) })
        repoView.style.cursor = 'pointer';
        repoView.classList.add('text-center', 'mt-3', 'text-decoration-underline', 'all-repos');
        const reposGrid = document.querySelector('.repos-grid');
        reposGrid.innerHTML = '';
        resp.forEach(repo => {
            const repoElement = document.createElement('div');

            repoElement.classList.add('repo');
            repoElement.addEventListener('click', () => {
                window.open(repo.html_url, '_blank');
            });
            repoElement.classList.add('repo');
            repoElement.innerHTML = `
            <h4>${repo.name}</h4>
            <p>${repo.description || 'No description available'}</p>
            <div class="repos-info">
              <span>
                <img src="./resources/Chield_alt.svg" alt="shield">
                ${repo.license ? repo.license.name : 'No license'}
              </span>
              <span>
                <img src="./resources/Nesting.svg" alt="forks">
                ${repo.forks_count}
              </span>
              <span>
                <img src="./resources/Star.svg" alt="stars">
                ${repo.stargazers_count}
              </span>
              <span>
                Updated ${obtenerDiasTranscurridos(repo.updated_at, new Date())} days ago
              </span>
            </div>
          `;
            reposGrid.appendChild(repoElement);

        });

       if (repos>0) reposGrid.appendChild(repoView);
    })
}