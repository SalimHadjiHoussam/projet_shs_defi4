let distanceGlobale = 0;
let dataTransport = [];

// charger les transports par défaut au démarrage
chargerTransport(10);

// recuperer la distance 
document.getElementById("arrive").addEventListener("change", itineraire_distance);


function itineraire_distance() {

    let depart = document.getElementById('depart').value;
    let arrivee = document.getElementById('arrive').value;

    if (!depart || !arrivee) {
        alert("Remplis les deux champs !");
        return;
    }

        // 1. coords départ
        getCoordonnees(depart, function (coordDepart) {

        // 2. coords arrivée
        getCoordonnees(arrivee, function (coordArrivee) {

            const xhr = new XMLHttpRequest();

            const url =
                "https://api.openrouteservice.org/v2/directions/driving-car?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImM4NzgxODY3MmU4OTQwNTk4Yjg3YzUyODY0NTM0MjE5IiwiaCI6Im11cm11cjY0In0="
                + "&start=" + coordDepart[0] + "," + coordDepart[1]  
                + "&end=" + coordArrivee[0] + "," + coordArrivee[1];

            xhr.open("GET", url);

            xhr.onreadystatechange = function () {

                if (xhr.readyState === 4 && xhr.status === 200) {

                    const data = JSON.parse(xhr.responseText);

                    // convertir la distance en km
                    distanceGlobale = data.features[0].properties.summary.distance / 1000;

                    document.getElementById('distance').innerHTML =
                        "Distance : " + distanceGlobale.toFixed(2) + " km";

                    // charger transports automatiquement
                    chargerTransport();
                }
            };

            xhr.send();
        });
    });
}


// convertir une adresse en coordonnées (latitude, longitude)
function getCoordonnees(adresse, callback) {

    const xhr = new XMLHttpRequest();

    xhr.open("GET",
        "https://api.openrouteservice.org/geocode/search?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImM4NzgxODY3MmU4OTQwNTk4Yjg3YzUyODY0NTM0MjE5IiwiaCI6Im11cm11cjY0In0=&text=" + adresse
    );

    xhr.onreadystatechange = function () {

        if (xhr.readyState === 4 && xhr.status === 200) {

            const data = JSON.parse(xhr.responseText);

            const coords = data.features[0].geometry.coordinates;

            callback(coords); // on retourne les coordonnées via le callback
        }
    };

    xhr.send();
}


// charger les transports (API CO2)
function chargerTransport(km) {

    const kmValue = km || distanceGlobale;

    const xhr = new XMLHttpRequest();

    xhr.open("GET",
        "https://impactco2.fr/api/v1/transport?km=" + kmValue + "&displayAll=1&ignoreRadiativeForcing=0&occupencyRate=1&includeConstruction=0&language=fr"
    );

    xhr.onreadystatechange = function () {

        if (xhr.readyState === 4 && xhr.status === 200) {

            const rep = JSON.parse(xhr.responseText);

            dataTransport = rep.data;

            const select = document.getElementById("transport");
            select.innerHTML = "";

            rep.data.forEach(t => {

                const option = document.createElement("option");

                option.textContent = t.name;
                option.value = t.id;

                select.appendChild(option);
            });
        }
    };

    xhr.send();
}

document.getElementById("calculCO2").addEventListener("click", function () {

    if (!distanceGlobale) {
        alert("Calcule d'abord la distance !");
        return;
    }

    const select = document.getElementById("transport");

    if (select.selectedIndex === -1) {
        alert("Choisis un transport !");
        return;
    }

    const selectedId = select.value;

    const transport = dataTransport.find(t => t.id == selectedId);

    if (!transport) {
        alert("Erreur transport !");
        return;
    }

    let distanceFinale = distanceGlobale;

    // aller / retour
    if (document.getElementById("allerRetour").checked) {
        distanceFinale *= 2;
    }

    let freq = document.getElementById("frequence").value;

    if (!freq || freq <= 0) {
        alert("Entre le nombre de trajets !");
        return;
    }

    // CO2 pour 1 trajet (aller ou aller-retour)
    const co2Jour = distanceFinale * transport.value;

    // CO2 pour la semaine
    const co2Semaine = co2Jour * freq;

    // ✅ Tous les localStorage AVANT la redirection
    localStorage.setItem("mode", "itineraire");
    localStorage.setItem("depart", document.getElementById("depart").value);
    localStorage.setItem("arrivee", document.getElementById("arrive").value);
    localStorage.setItem("transport", transport.name);
    localStorage.setItem("co2", co2Semaine.toFixed(2));
    localStorage.setItem("distance", distanceGlobale);
    localStorage.setItem("transportActuel", selectedId);
    localStorage.setItem("frequence", freq);
    localStorage.setItem("allerRetour", document.getElementById("allerRetour").checked);

    // ✅ Redirection en tout dernier
    window.location.href = "resultat.html";

});



// lien vers la comparaison 


//Autocomplétion d'adresse

function autocomplete(inputId, listeId) {
    const input = document.getElementById(inputId);
    const liste = document.getElementById(listeId);

    input.addEventListener("input", function () {
        const valeur = input.value.trim();

        if (valeur.length < 3) {
            liste.innerHTML = "";
            liste.style.display = "none";
            return;
        }

        const xhr = new XMLHttpRequest();
        xhr.open("GET",
            "https://api.openrouteservice.org/geocode/autocomplete?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImM4NzgxODY3MmU4OTQwNTk4Yjg3YzUyODY0NTM0MjE5IiwiaCI6Im11cm11cjY0In0=&text=" + encodeURIComponent(valeur) + "&lang=fr&boundary.country=FR"
        );

        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4 && xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                liste.innerHTML = "";

                if (data.features.length === 0) {
                    liste.style.display = "none";
                    return;
                }

                data.features.forEach(function (feature) {
                    const item = document.createElement("li");
                    item.textContent = feature.properties.label;
                    item.style.padding = "8px 12px";
                    item.style.cursor = "pointer";
                    item.style.borderBottom = "1px solid #eee";
                    item.addEventListener("mouseenter", function () {
                        item.style.background = "#e8f5e9";
                    });
                    item.addEventListener("mouseleave", function () {
                        item.style.background = "white";
                    });
                    item.addEventListener("click", function () {
                        input.value = feature.properties.label;
                        liste.innerHTML = "";
                        liste.style.display = "none";
                        // déclencher le calcul de distance si les deux champs sont remplis
                        if (document.getElementById("depart").value && document.getElementById("arrive").value) {
                            itineraire_distance();
                        }
                    });
                    liste.appendChild(item);
                });

                liste.style.display = "block";
            }
        };

        xhr.send();
    });

    // Fermer la liste si on clique ailleurs
    document.addEventListener("click", function (e) {
        if (e.target !== input) {
            liste.innerHTML = "";
            liste.style.display = "none";
        }
    });
}

autocomplete("depart", "liste-depart");
autocomplete("arrive", "liste-arrivee");