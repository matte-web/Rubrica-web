//------ Stato e riferimento agli elementi -------
let contatti = [];
const CHIAVE_CONTATTI = 'rubrica-contatti';

//Si cercano una volta sola con gli stessi selettori del CSS
const elenco= document.querySelector('#elenco');
const stato= document.querySelector('#stato');
const cerca= document.querySelector('#cerca');
const modulo= document.querySelector('#modulo');
const bottoneTema= document.querySelector('#tema');

//------ Caricare dati da un'API (fetch + async/await) -------
async function caricaContatti() {
    // Se esiste già una rubrica salvata, usa quella: la richiesta API
    // iniziale non deve sovrascrivere i contatti aggiunti dall'utente.
    const salvati = localStorage.getItem(CHIAVE_CONTATTI);
    if (salvati !== null) {
        try {
            contatti = JSON.parse(salvati);
            if (!Array.isArray(contatti)) throw new Error('formato non valido');
            mostra();
            return;
        } catch (errore) {
            localStorage.removeItem(CHIAVE_CONTATTI);
        }
    }

    try{
        const risposta= await fetch('https://jsonplaceholder.typicode.com/users'); // API pubblica di prova
        if (!risposta.ok) throw new Error('errore' + risposta.status);  //404, 505, ecc...
        const dati= await risposta.json();      //da JSON a oggetti

        // map: traforma ogni utente dell'API nel formato che serve a noi
        contatti = dati.map(u =>({nome: u.name, email: u.email, citta: u.address.city}));
        localStorage.setItem(CHIAVE_CONTATTI, JSON.stringify(contatti));
        mostra();
    } catch (errore){
        //un messaggio di errore dice cosa è successo e cosa fare
        stato.textContent= 'impossibile caricare i contatti (' + errore.message + '). Controlla la tua connesione e ricarica la pagina.';
    }
} 

//------- Disegnare la lista (DOM) -------
function creaCard(c){
    const card= document.createElement('article');
    card.className = 'card';

    const titolo= document.createElement('h3');
    titolo.textContent= c.nome;  //textContent e NON innerHTML: il testo non viene main interpretato come HTML, quindi nientr attacchi XSS
    const email= document.createElement('p');
    email.textContent= c.email;
    const citta= document.createElement('p');
    citta.textContent= c.citta;

    card.append(titolo, email, citta);
    return card;
}

function mostra() {
    const testo= cerca.value.trim().toLowerCase();

    //filter: tiene solo i contatti che contengono il testo cercato
    const  filtrati= contatti.filter(c => c.nome.toLowerCase().includes(testo) || c.citta.toLowerCase().includes(testo));

    elenco.replaceChildren();  //svuota la lista
    filtrati.forEach(c => elenco.append(creaCard(c))); //ricrea le card

    stato.textContent = filtrati.length === 0
    ? 'nessun contatto corrisponde alla ricerca.' 
    : filtrati.length + ' di ' + contatti.length + ' contatti';
}

//----- 3. Eventi ------
cerca.addEventListener('input', mostra); //per ogni lettera digitata

modulo.addEventListener('submit', (evento) => {
    evento.preventDefault();        // blocca il comportamento standard (ricaricare le pagine )
    const dati = new FormData(modulo);   //legge tutti i campi tramite il loro attributo name

    contatti.unshift({      //unishitf: aggiunge in cima all'array
        nome: dati.get('nome').trim(),
        email: dati.get('email').trim(),
        citta: dati.get('citta').trim()
    });
    localStorage.setItem(CHIAVE_CONTATTI, JSON.stringify(contatti));
    modulo.reset();     //svuota il modulo
    cerca.value = '';   // azzera la ricerca per far vedere il nuovo contatto
    mostra();
    document.querySelector('#contatti').scrollIntoView();
});

//------ 4. Tema scuro (classlist + LocalStorage) --------
function impostaTema(scuro){
    document.body.classList.toggle('scuro', scuro);     //aggiunge o toglie la classe CSS
    bottoneTema.textContent = scuro ? 'Tema chiaro' : 'Tema scuro';
    localStorage.setItem('tema', scuro ? 'scuro': 'chiaro'); //il browser ricorda la scelta
}
bottoneTema.addEventListener('click', () =>{
    impostaTema(!document.body.classList.contains('scuro'));
});

//-------- Avvio -------
impostaTema(localStorage.getItem('tema') === 'scuro');
caricaContatti();
