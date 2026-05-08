const contenu = document.getElementById("contenu");

const mode = localStorage.getItem("mode");

if(mode === "distance"){

    const transport = localStorage.getItem("transport");
    const distance = localStorage.getItem("distance");
    const co2 = localStorage.getItem("co2");

    contenu.innerHTML = `
        <p><strong>Transport choisi :</strong> ${transport}</p>

        <p><strong>Distance :</strong> ${distance} km</p>

        <p><strong>CO₂ :</strong> ${co2} kg</p>
    `;
}

else if(mode === "itineraire"){

    const depart = localStorage.getItem("depart");
    const arrivee = localStorage.getItem("arrivee");
    const transport = localStorage.getItem("transport");
    const co2 = localStorage.getItem("co2");

    contenu.innerHTML = `
        <p><strong>Transport choisi :</strong> ${transport}</p>

        <p><strong>ITINÉRAIRE :</strong><br>
        ${depart} - ${arrivee}</p>

        <p><strong>CO₂ :</strong> ${co2} kg</p>
    `;
}