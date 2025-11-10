export async function clasificarSentimiento(texto) {
    const t = (texto || "").toLowerCase();
    if (t.includes("gracias") || t.includes("bien") || t.includes("ayuda")) return "POSITIVO";
    if (t.includes("odio") || t.includes("malo") || t.includes("falso")) return "NEGATIVO";
    return "NEUTRO";
}
