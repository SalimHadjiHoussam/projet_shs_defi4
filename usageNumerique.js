const ajout = document.querySelector("#ajout");
const liste = document.querySelector("#liste");
const btnCalcul = document.querySelector("#calcul");
const resultat = document.querySelector("#resultat");
const reset = document.querySelector("#reset");

let usages = [];
let selectionsUtilisees = [];
let ajouterChamp;
let cpt = 0;
let total = 0;


const xhr = new XMLHttpRequest();

xhr.open("get", "https://impactco2.fr/api/v1/thematiques/ecv/10?detail=0&language=fr");

xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
        const rep = JSON.parse(xhr.responseText);
        usages = rep.data;

        ajouterChamp = function() {
            if (cpt < usages.length) {
                const selection = document.createElement("select");
                const optionDefaut = document.createElement("option");
                optionDefaut.textContent = "Sélectionner un usage";
                optionDefaut.value = "";

                selection.appendChild(optionDefaut);

                for (const item of usages) {
                    const option = document.createElement("option");

                    option.textContent = item.name;
                    option.value = item.slug;

                    selection.appendChild(option);
                }

                const input = document.createElement("input");

                input.type = "number";
                input.placeholder = "temps / nb fois / Go";

                const br = document.createElement("br");

                liste.appendChild(selection);
                liste.appendChild(input);
                liste.appendChild(br);

                cpt++;
            } else {
                alert("Maximum d'ajout atteint !");
            }
        }

        // Premier champ
        ajouterChamp();

        // Bouton ajouter
        ajout.addEventListener("click", function () {
           ajouterChamp();
        });
    }
};

xhr.send();

// CALCUL
btnCalcul.addEventListener("click", function () {
    const selections = liste.querySelectorAll("select");
    const inputs = liste.querySelectorAll("input");

    
    for (let i = 0; i < selections.length; i++) {

        const selectedSlug = selections[i].value;
        const nb = Number(inputs[i].value);

        if (selectedSlug === "" || isNaN(nb)) {
            alert("Veuillez remplir tous les champs");
            return;
        }

        if (nb <= 0) {
            alert("Veuillez saisir un nombre entier positif");
            return;
        }

        // doublon détecté : on bloque TOUT le calcul
        if (selectionsUtilisees.includes(selectedSlug)) {
            alert("Vous avez sélectionné deux fois le même usage");
            return;
        }

        selectionsUtilisees.push(selectedSlug);

        for (const item of usages) {

            if (item.slug === selectedSlug) {

                const CO2 = nb * item.ecv;
                total += CO2;

                const p = document.createElement("p");

                p.textContent =
                    `${item.name} : ${nb} x ${item.ecv} = ${CO2.toFixed(3)} kg CO₂`;

                resultat.appendChild(p);
            }
        }
    }

    const totalP = document.createElement("h2");

    totalP.textContent = `Impact total : ${total.toFixed(3)} kg CO₂`;

    resultat.appendChild(totalP);
});

reset.addEventListener("click", function () {
    // vide les champs ajoutés
    liste.innerHTML = "";

    // vide le résultat
    resultat.innerHTML = "";

    // reset des variables
    selectionsUtilisees = [];

    total = 0;

    cpt = 0;

    ajouterChamp();
});
