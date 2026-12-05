import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PREGUNTAS_INICIALES = [
  { categoria: "Historia y cultura", enunciado: "¿Qué civilización construyó las pirámides de Guiza?", opciones: ["Romana", "Egipcia", "Griega", "Maya"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué país comenzó el Renacimiento?", opciones: ["Francia", "España", "Italia", "Alemania"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién escribió Don Quijote de la Mancha?", opciones: ["Federico García Lorca", "Miguel de Cervantes", "Lope de Vega", "Pablo Neruda"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué año se declaró la independencia argentina?", opciones: ["1810", "1812", "1816", "1820"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué muro cayó en 1989 y simbolizó un cambio en Europa?", opciones: ["Muro de Adriano", "Gran Muralla", "Muro de Berlín", "Muro de las Lamentaciones"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién pintó la Mona Lisa?", opciones: ["Vincent van Gogh", "Leonardo da Vinci", "Pablo Picasso", "Claude Monet"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué civilización surgieron los Juegos Olímpicos antiguos?", opciones: ["Griega", "Persa", "Egipcia", "Fenicia"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién fue el primer ser humano en pisar la Luna?", opciones: ["Yuri Gagarin", "Buzz Aldrin", "Neil Armstrong", "John Glenn"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Cuál era la lengua principal de la antigua Roma?", opciones: ["Griego", "Latín", "Hebreo", "Árabe"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién escribió Romeo y Julieta?", opciones: ["William Shakespeare", "Charles Dickens", "Oscar Wilde", "Jane Austen"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué movimiento artístico se asocia con Salvador Dalí?", opciones: ["Impresionismo", "Cubismo", "Surrealismo", "Barroco"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué acontecimiento inició la Revolución francesa en 1789?", opciones: ["La toma de la Bastilla", "La caída de Roma", "La batalla de Waterloo", "La firma de la Carta Magna"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién compuso la Novena Sinfonía?", opciones: ["Mozart", "Beethoven", "Bach", "Chopin"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Cuál de estas obras pertenece a Gabriel García Márquez?", opciones: ["Ficciones", "Rayuela", "Cien años de soledad", "Martín Fierro"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué órgano bombea la sangre por el cuerpo?", opciones: ["Pulmón", "Hígado", "Corazón", "Riñón"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué gas absorben principalmente las plantas durante la fotosíntesis?", opciones: ["Oxígeno", "Dióxido de carbono", "Nitrógeno", "Hidrógeno"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el planeta más cercano al Sol?", opciones: ["Venus", "Tierra", "Marte", "Mercurio"], respuestaCorrecta: 3, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es la fórmula química del agua?", opciones: ["CO2", "H2O", "O2", "NaCl"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué fuerza nos mantiene sobre la superficie terrestre?", opciones: ["Magnetismo", "Fricción", "Gravedad", "Electricidad"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el animal terrestre más grande en la actualidad?", opciones: ["Rinoceronte blanco", "Jirafa", "Elefante africano", "Hipopótamo"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué parte de la célula contiene la mayor parte del ADN?", opciones: ["Núcleo", "Membrana", "Citoplasma", "Ribosoma"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿A qué temperatura hierve el agua al nivel del mar?", opciones: ["50 °C", "90 °C", "100 °C", "120 °C"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué vitamina puede producir el cuerpo con ayuda de la luz solar?", opciones: ["Vitamina A", "Vitamina C", "Vitamina D", "Vitamina B12"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cómo se llama el cambio de estado de líquido a gas?", opciones: ["Condensación", "Solidificación", "Evaporación", "Fusión"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué tipo de animal es una rana?", opciones: ["Reptil", "Anfibio", "Mamífero", "Pez"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es la estrella más cercana a la Tierra?", opciones: ["Sirio", "Próxima Centauri", "El Sol", "Betelgeuse"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué molécula transporta gran parte del oxígeno en la sangre?", opciones: ["Insulina", "Hemoglobina", "Colágeno", "Queratina"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué capa de la atmósfera contiene la mayor parte del ozono atmosférico?", opciones: ["Troposfera", "Estratosfera", "Mesosfera", "Exosfera"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Australia?", opciones: ["Sídney", "Canberra", "Melbourne", "Perth"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es el océano más grande del planeta?", opciones: ["Atlántico", "Índico", "Ártico", "Pacífico"], respuestaCorrecta: 3, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿En qué continente se encuentra Egipto?", opciones: ["Asia", "África", "Europa", "América"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Japón?", opciones: ["Kioto", "Osaka", "Tokio", "Hiroshima"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué cordillera recorre gran parte del oeste de América del Sur?", opciones: ["Los Alpes", "Los Andes", "El Himalaya", "Los Urales"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es el país más extenso del mundo por superficie?", opciones: ["Canadá", "China", "Estados Unidos", "Rusia"], respuestaCorrecta: 3, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué río atraviesa la ciudad de París?", opciones: ["Támesis", "Sena", "Danubio", "Rin"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Uruguay?", opciones: ["Asunción", "Santiago", "Montevideo", "La Paz"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿En qué continente se encuentra el desierto del Sahara?", opciones: ["África", "Asia", "Oceanía", "América del Sur"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué línea imaginaria divide la Tierra en hemisferios norte y sur?", opciones: ["Meridiano de Greenwich", "Trópico de Cáncer", "Ecuador", "Círculo polar ártico"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Canadá?", opciones: ["Toronto", "Vancouver", "Montreal", "Ottawa"], respuestaCorrecta: 3, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué país europeo tiene forma aproximada de bota?", opciones: ["Grecia", "Italia", "Portugal", "Noruega"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿En qué país se encuentra Machu Picchu?", opciones: ["Bolivia", "México", "Perú", "Ecuador"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la montaña más alta del mundo sobre el nivel del mar?", opciones: ["Aconcagua", "Kilimanjaro", "Everest", "Mont Blanc"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué estrecho separa España de Marruecos?", opciones: ["Estrecho de Bering", "Estrecho de Gibraltar", "Canal de la Mancha", "Estrecho de Magallanes"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué significa la sigla IP en una red informática?", opciones: ["Internet Program", "Internal Process", "Internet Protocol", "Integrated Platform"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué lenguaje se utiliza principalmente para estructurar el contenido de una página web?", opciones: ["HTML", "SQL", "Python", "Bash"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Para qué se utiliza SQL principalmente?", opciones: ["Editar imágenes", "Consultar y administrar datos en bases de datos", "Diseñar redes físicas", "Comprimir archivos"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué estructura de programación permite ejecutar un bloque según una condición?", opciones: ["if", "import", "return", "print"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué representa una clave primaria en una tabla de base de datos?", opciones: ["Un campo que identifica cada registro de forma única", "La contraseña del usuario", "Una copia de la tabla", "Un campo que siempre guarda texto"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Cuál de estos lenguajes se ejecuta habitualmente en el navegador para agregar interactividad web?", opciones: ["JavaScript", "SQL", "C", "R"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué método HTTP se utiliza normalmente para solicitar la lectura de un recurso?", opciones: ["DELETE", "GET", "PATCH", "TRACE"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué es una variable en programación?", opciones: ["Una instrucción que siempre se repite", "Un espacio identificado para almacenar un valor", "Un tipo de conexión de red", "Un error de sintaxis"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué significa que una dirección IP sea privada?", opciones: ["Que solo puede tener letras", "Que se usa dentro de una red privada y no se enruta directamente por Internet", "Que nunca puede cambiar", "Que pertenece siempre a un servidor web"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué instrucción SQL permite recuperar datos de una tabla?", opciones: ["SELECT", "INSERT", "UPDATE", "DROP"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué es un algoritmo?", opciones: ["Un dispositivo físico", "Una secuencia de pasos para resolver un problema", "Un lenguaje exclusivo de bases de datos", "Un sistema operativo"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué propiedad de CSS controla el espacio interior de un elemento?", opciones: ["margin", "padding", "border", "display"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué función cumple una clave foránea en una base de datos relacional?", opciones: ["Relaciona registros con una clave de otra tabla", "Ordena automáticamente todos los datos", "Encripta cada columna", "Elimina las tablas duplicadas"], respuestaCorrecta: 0, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué tipo de dato representa true o false?", opciones: ["String", "Boolean", "Array", "Float"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué servicio traduce nombres de dominio, como ejemplo.com, a direcciones IP?", opciones: ["FTP", "DNS", "HTML", "CSS"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué año comenzó la Segunda Guerra Mundial?", opciones: ["1935", "1939", "1941", "1945"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién pintó La noche estrellada?", opciones: ["Pablo Picasso", "Salvador Dalí", "Vincent van Gogh", "Rembrandt"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué civilización antigua habitó principalmente en la península de Yucatán?", opciones: ["Inca", "Maya", "Asiria", "Etrusca"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién escribió la novela distópica 1984?", opciones: ["Aldous Huxley", "Ray Bradbury", "George Orwell", "Ernest Hemingway"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué ciudad argentina se izó por primera vez la bandera nacional en 1812?", opciones: ["Buenos Aires", "Córdoba", "Rosario", "Tucumán"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué imperio construyó el Coliseo?", opciones: ["Imperio otomano", "Imperio romano", "Imperio bizantino", "Imperio macedonio"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿A qué poeta griego se le atribuye La Odisea?", opciones: ["Sófocles", "Platón", "Homero", "Virgilio"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Qué invento desarrolló Johannes Gutenberg en el siglo XV?", opciones: ["La máquina de vapor", "La imprenta de tipos móviles", "El telégrafo", "La brújula"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿En qué región del mundo nació el tango como expresión musical y danza?", opciones: ["Caribe", "Río de la Plata", "Andalucía", "Península ibérica"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Historia y cultura", enunciado: "¿Quién fue la primera mujer en recibir un Premio Nobel?", opciones: ["Rosalind Franklin", "Ada Lovelace", "Marie Curie", "Simone de Beauvoir"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el elemento químico representado por el símbolo Au?", opciones: ["Plata", "Aluminio", "Oro", "Argón"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué planeta del sistema solar destaca por su extenso sistema de anillos?", opciones: ["Júpiter", "Saturno", "Urano", "Neptuno"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuántos huesos tiene aproximadamente el cuerpo humano adulto?", opciones: ["156", "206", "256", "306"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el animal terrestre más veloz del mundo?", opciones: ["León", "Antílope", "Guepardo", "Caballo"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué instrumento se utiliza para medir la presión atmosférica?", opciones: ["Termómetro", "Barómetro", "Higrómetro", "Anemómetro"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué partícula subatómica posee carga eléctrica negativa?", opciones: ["Protón", "Neutrón", "Electrón", "Positrón"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el animal más grande que existe en la Tierra?", opciones: ["Elefante asiático", "Ballena azul", "Tiburón ballena", "Orca"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Qué órgano del cuerpo humano produce la insulina?", opciones: ["Hígado", "Páncreas", "Bazo", "Estómago"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cuál es el gas más abundante en la atmósfera terrestre?", opciones: ["Oxígeno", "Dióxido de carbono", "Nitrógeno", "Argón"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Ciencia y naturaleza", enunciado: "¿Cómo se llama el proceso por el cual las orugas se transforman en mariposas?", opciones: ["Polinización", "Metamorfosis", "Hibernación", "Fisión"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es el río más largo y caudaloso de América del Sur?", opciones: ["Río Paraná", "Río Orinoco", "Río Amazonas", "Río Magdalena"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Brasil?", opciones: ["Río de Janeiro", "São Paulo", "Brasilia", "Salvador"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué océano separa América de Europa y África?", opciones: ["Océano Índico", "Océano Atlántico", "Océano Pacífico", "Océano Antártico"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿En qué país se encuentra la ciudad de Estambul?", opciones: ["Grecia", "Turquía", "Bulgaria", "Egipto"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la provincia más extensa de la República Argentina?", opciones: ["Córdoba", "Santa Cruz", "Buenos Aires", "Mendoza"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué canal artificial conecta los océanos Atlántico y Pacífico en América Central?", opciones: ["Canal de Suez", "Canal de Panamá", "Canal de la Mancha", "Canal de Corinto"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Cuál es la capital de Alemania?", opciones: ["Múnich", "Hamburgo", "Fráncfort", "Berlín"], respuestaCorrecta: 3, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿En qué continente se encuentra Nueva Zelanda?", opciones: ["Asia", "Oceanía", "Europa", "América"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué país tiene la mayor población del mundo en la actualidad?", opciones: ["Estados Unidos", "Indonesia", "India", "Brasil"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Geografía", enunciado: "¿Qué cadena montañosa sirve de límite natural entre Europa y Asia en Rusia?", opciones: ["Los Pirineos", "Los Cárpatos", "Los Montes Urales", "Los Apeninos"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué comando de Git envía los commits locales a un repositorio remoto?", opciones: ["git pull", "git push", "git clone", "git status"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué significan las siglas CSS?", opciones: ["Computer Style Sheets", "Cascading Style Sheets", "Creative System Syntax", "Code Style Structure"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué estructura de datos sigue el principio LIFO (último en entrar, primero en salir)?", opciones: ["Cola (Queue)", "Pila (Stack)", "Lista enlazada", "Árbol binario"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué código de estado HTTP indica que un recurso fue creado correctamente?", opciones: ["200", "201", "400", "404"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Para qué se utiliza principalmente el formato JSON en aplicaciones web?", opciones: ["Compilar código binario", "Intercambiar datos estructurados en formato de texto", "Gestionar particiones de disco", "Encriptar contraseñas"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué puerto utiliza por defecto el protocolo HTTPS?", opciones: ["21", "80", "443", "8080"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué operador lógico en JavaScript devuelve true solo si ambas condiciones son verdaderas?", opciones: ["||", "!", "&&", "??"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué es una API REST?", opciones: ["Un sistema operativo para servidores", "Una interfaz que permite comunicar sistemas mediante peticiones HTTP", "Un editor de código fuente", "Un tipo de memoria RAM"], respuestaCorrecta: 1, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué palabra clave en JavaScript declara una variable cuyo valor no puede ser reasignado?", opciones: ["var", "let", "const", "static"], respuestaCorrecta: 2, puntaje: 10 },
  { categoria: "Informática y programación", enunciado: "¿Qué herramienta es el estándar actual para el control de versiones de código fuente?", opciones: ["Docker", "Git", "Nginx", "Webpack"], respuestaCorrecta: 1, puntaje: 10 },
];

async function main() {
  const adminPassword = await bcrypt.hash('Admin1234!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@desafiomental.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@desafiomental.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Limpiar preguntas anteriores para cargar exactamente el banco original
  await prisma.gameQuestion.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();

  for (const p of PREGUNTAS_INICIALES) {
    await prisma.question.create({
      data: {
        statement: p.enunciado,
        category: p.categoria,
        points: p.puntaje,
        options: {
          create: p.opciones.map((texto, idx) => ({
            text: texto,
            isCorrect: idx === p.respuestaCorrecta,
          })),
        },
      },
    });
  }

  console.log(`Seed completado: usuario admin y ${PREGUNTAS_INICIALES.length} preguntas cargadas.`);
}

main()
  .catch((e) => {
    console.error('Error ejecutando seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });