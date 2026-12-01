// CONSTANTES //

const formulario = document.getElementById("form-buscar");
const inputPkmn = document.getElementById("input-pokemon");
const btnBuscar = document.getElementById("btn-buscar");
const estadoApi = document.getElementById("estado-api");
const cajaPokemon = document.getElementById("visor-pokemon");
const estadoCaptura = document.getElementById("estado-captura");
const gridEquipo = document.getElementById("grid-equipo");
const contador = document.getElementById("contador-equipo");
const btnLiberar = document.getElementById("btn-vaciar");
const chips = document.querySelectorAll(".chip");
const body = document.body;

// ESTADO //

const STORAGE_KEY = "vikedex";

let equipo = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let pokemonActual = null;

// BUSCAR POKÉMON //

async function buscarPokemon(nombre) {
  estadoApi.className = "banner-estado";
  estadoApi.textContent = `Buscando a ${nombre}`;
  cajaPokemon.innerHTML = "";
  btnBuscar.disabled = true;
  try {
    const url = `https://pokeapi.co/api/v2/pokemon/${nombre.toLowerCase()}`;
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("No existe ningún Pokémon con ese nombre");
      } else {
        throw new Error(`Error del servidor: ${response.status}`);
      }
    }
    const data = await response.json();
    const pokemonLimpio = {
      id: data.id,
      nombre: data.name,
      imagen:
        data.sprites.other["official-artwork"].front_default ||
        data.sprites.front_default,
      tipos: data.types.map((item) => item.type.name),
      hp: data.stats[0].base_stat,
      altura: data.height,
      peso: data.weight,
    };
    pintarTarjeta(pokemonLimpio);
    estadoApi.textContent = `¡${pokemonLimpio.nombre} encontrado!`;
    estadoApi.classList.add("exito");
  } catch (error) {
    estadoApi.textContent = error.message;
    estadoApi.classList.add("error");
  } finally {
    btnBuscar.disabled = false;
  }
}

function pintarTarjeta(pokemon) {
  pokemonActual = pokemon;
  cajaPokemon.innerHTML = `
  <article class="card-pokemon-destacado">
    <img src="${pokemon.imagen}" alt="En la imagen se ve el pokemon que se ha buscado" />
    <div class="info-pokemon">
      <span class="numero-poke">#${String(pokemon.id).padStart(3, "0")}</span>
      <h3 class="nombre-poke">${pokemon.nombre}</h3>
      <div class="tipos">
        ${pokemon.tipos.map((t) => `<span class="badge-tipo">${t}</span>`).join("")}
      </div>
      <div class="stats-fila">
        <span><strong>HP:</strong> ${pokemon.hp}</span>
        <span><strong>Altura:</strong> ${pokemon.altura / 10} m</span>
        <span><strong>Peso:</strong> ${pokemon.peso / 10} kg</span>
      </div>
      <button type="button" id="btn-lanzar-pokeball" class="btn btn-capturar">
        Lanzar Pokéball
      </button>
    </div>
  </article>
`;
}

// EVENTOS //

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const nombrePkmn = inputPkmn.value.trim();
  if (nombrePkmn) {
    buscarPokemon(nombrePkmn);
  }
});
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    buscarPokemon(chip.dataset.nombre);
  });
});

function guardarYPintarEquipo() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(equipo));
  contador.textContent = equipo.length;
  if (equipo.length === 0) {
    gridEquipo.innerHTML = `<p class="subtitulo">Aún no has capturado ningún Pokémon... Espabila</p>`;
    return;
  }

  gridEquipo.innerHTML = equipo
    .map(
      (poke) =>
        `<div class="card-equipo">
      <img src="${poke.imagen}" alt="Imágen del pokémon buscado" />
      <h4>${poke.nombre}</h4>
      <button type="button" class="btn-soltar" data-id="${poke.id}">Soltar</button>
    </div>
  `,
    )
    .join("");
}

guardarYPintarEquipo();

// CAPTURAR //

function lanzarPokeball(pokemon) {
  return new Promise((resolve, reject) => {
    if (equipo.some((poke) => poke.id === pokemon.id)) {
      reject(new Error("¡Ya tienes a este Pokémon!"));
      return;
    } else if (equipo.length >= 6) {
      reject(new Error("¡Tu equipo ya está completo!"));
      return;
    }
    setTimeout(() => {
      const huboSuerte = Math.random() < 0.5;
      if (huboSuerte === true) {
        resolve(`¡Has capturado a ${pokemon.nombre}!`);
      } else {
        reject(new Error(`¡El ${pokemon.nombre} se te ha escapado!`));
      }
    }, 1200);
  });
}

async function intentarCapturar() {
  if (!pokemonActual) return;
  const btnCapturar = document.getElementById("btn-lanzar-pokeball");
  btnCapturar.disabled = true;
  estadoCaptura.className = "banner-estado";
  estadoCaptura.textContent = `Lanzando Pokéball a ${pokemonActual.nombre}`;
  try {
    const mensajeOk = await lanzarPokeball(pokemonActual);
    equipo = [...equipo, pokemonActual];
    guardarYPintarEquipo();
    estadoCaptura.textContent = mensajeOk;
    estadoCaptura.classList.add("exito");
  } catch (error) {
    estadoCaptura.textContent = error.message;
    estadoCaptura.classList.add("error");
  } finally {
    btnCapturar.disabled = false;
  }
}

cajaPokemon.addEventListener("click", (evento) => {
  if (evento.target.id === "btn-lanzar-pokeball") {
    intentarCapturar();
  }
});

gridEquipo.addEventListener("click", (evento) => {
  if (evento.target.classList.contains("btn-soltar")) {
    const id = Number(evento.target.dataset.id);
    equipo = equipo.filter((poke) => poke.id !== id);
    guardarYPintarEquipo();
  }
});

btnLiberar.addEventListener("click", () => {
  equipo = [];
  guardarYPintarEquipo();
});
