const apiKey = "AIzaSyBIUBfq5F4LgBqFWCQ2ANBI_Dh4e6fcV6s";

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        console.log(JSON.stringify(data.models.map(m => m.name), null, 2));
    } catch (err) {
        console.error("Error listing models:", err);
    }
}

listModels();
