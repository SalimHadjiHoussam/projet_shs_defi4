let distance = localStorage.getItem("distance");  // localStronage est une sorte de "mémoire" du navigateur, on peut y stocker des données
let frequence = localStorage.getItem("frequence");
let allerRetour = localStorage.getItem("allerRetour") === "true";

let dataTransport = [];

// charger transports 
function chargerTransport() {

    const xhr = new XMLHttpRequest();

    xhr.open("GET",
        "https://impactco2.fr/api/v1/transport?km=" + distance + "&displayAll=1&ignoreRadiativeForcing=0&occupencyRate=1&includeConstruction=0&language=fr"
    );

    xhr.onreadystatechange = function () {

        if (xhr.readyState === 4 && xhr.status === 200) {

            const rep = JSON.parse(xhr.responseText);
            dataTransport = rep.data;

            afficher();
        }
    };

    xhr.send();
}

chargerTransport();


// fonction automatique
function afficher() {

    if (!frequence) {
        alert("Retourne remplir les données !");
        return;
    }

    let labels = [];
    let valeurs = [];

    dataTransport.forEach(t => {

        let distanceFinale = distance;

        if (allerRetour) {
            distanceFinale *= 2;
        }

        let co2 = distanceFinale * t.value * frequence;

        labels.push(t.name);
        valeurs.push(co2.toFixed(2));
    });

    afficherGraphique(labels, valeurs);
}


// graphique
function afficherGraphique(labels, valeurs) {

    const ctx = document.getElementById('graphique');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'CO2 (kg / semaine)',
                data: valeurs
            }]
        }
    });
}