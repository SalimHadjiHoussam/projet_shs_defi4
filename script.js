const valider = document.querySelector("#valider");
const selection = document.querySelector("#sect");
const resultat = document.querySelector("#resultat");
const p1 = document.createElement("p");
const p2 = document.createElement("p");
const checkbox = document.querySelector("#allerRetour");

const xhr = new XMLHttpRequest();
xhr.open("get", `https://impactco2.fr/api/v1/transport?km=10&displayAll=1&ignoreRadiativeForcing=0&occupencyRate=1&includeConstruction=0&language=fr`);
xhr.onreadystatechange = function ()
{ 
    if(xhr.readyState === 4 && xhr.status === 200)
    {
        const rep = JSON.parse(xhr.responseText);
        for(const i of rep.data)
        {
            const option = document.createElement("option");
            option.textContent = i.name;
            option.value = i.id; 
            selection.appendChild(option);
        }
    }
}
xhr.send();

valider.addEventListener("click", function () 
{
    const distance = Number(document.querySelector("#distance").value);
    if (!distance || distance <= 0) 
    {
        alert("Entrez une distance valide!");
        return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("get", `https://impactco2.fr/api/v1/transport?km=${distance}&displayAll=1&ignoreRadiativeForcing=0&occupencyRate=1&includeConstruction=0&language=fr`);

    xhr.onreadystatechange = function ()
    { 
        if(xhr.readyState === 4 && xhr.status === 200)
        {
            const rep = JSON.parse(xhr.responseText);
            const selectedId = selection.value;
            const nbJours = Number(document.querySelector("#jour").value);
            if (!nbJours|| nbJours <= 0) 
            {
                alert("Entrez un nombre de jour valide!");
                return;
            }

            for (const ids of rep.data) 
            {
                if(ids.id == selectedId){
                    let multiplier = 1;

                    if(checkbox.checked){
                        multiplier = 2;
                    }

                    // ✅ CO2 déclaré AVANT d'être utilisé dans localStorage
                    let CO2;
                    if(multiplier == 1){
                        CO2 = (multiplier * distance * ids.value).toFixed(3);
                        p1.textContent = `CO2 : ${distance} x ${ids.value} = ${CO2} kg de CO₂`;
                        p2.textContent = `CO2 : En semaine d'ecole : ${nbJours} x ${CO2} = ${nbJours*CO2} kg de CO₂`;
                    }else{
                        CO2 = (multiplier * distance * ids.value).toFixed(3);
                        p1.textContent = `CO2 : ${multiplier} x ${distance} x ${ids.value} = ${CO2} kg de CO₂`;
                        p2.textContent = `CO2 : En semaine d'ecole : ${nbJours} x ${CO2} = ${nbJours*CO2} kg de CO₂`;
                    }

                    // ✅ Tous les localStorage AVANT la redirection
                    localStorage.setItem("mode", "distance");
                    localStorage.setItem("transport", ids.name);
                    localStorage.setItem("distance", distance);
                    localStorage.setItem("co2", CO2);
                    localStorage.setItem("distance", distance);
                    localStorage.setItem("jours", nbJours);
                    localStorage.setItem("allerRetour", checkbox);

                    // ✅ Redirection en tout dernier
                    window.location.href = "resultat.html";
                }
            }
            resultat.appendChild(p1);
            resultat.appendChild(p2);
        }
    }
    xhr.send();
});