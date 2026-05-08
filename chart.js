let distance = Number(localStorage.getItem("distance"));
let nbJours = Number(localStorage.getItem("jours"));
let allerRetour = localStorage.getItem("allerRetour") === "true";

const ctx = document.getElementById("graphique");

// API transports
const xhr = new XMLHttpRequest();

xhr.open(
    "GET",
    `https://impactco2.fr/api/v1/transport?km=${distance}&displayAll=1&language=fr`
);

xhr.onreadystatechange = function () {

    if (xhr.readyState === 4 && xhr.status === 200) {

        const rep = JSON.parse(xhr.responseText);

        let labels = [];
        let valeurs = [];

        rep.data.forEach(transport => {

            let dist = distance;

            if (allerRetour) {
                dist = dist * 2;
            }

            let co2 = dist * transport.value * nbJours;

            labels.push(transport.name);
            valeurs.push(co2);
        });

        new Chart(ctx, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "CO₂ (kg / période)",
                    data: valeurs
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true
                    }
                }
            }
        });
    }
};

xhr.send();