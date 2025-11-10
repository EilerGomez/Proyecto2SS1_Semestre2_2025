export function buildFiltro(req) {
    const { q, estado, from, to, bbox, center, radius, pais, region, ciudad } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;
    if (pais) filtro.pais = pais;
    if (region) filtro.region = region;
    if (ciudad) filtro.ciudad = ciudad;

    if (from || to) {
        filtro.fecha_inicio = {};
        if (from) filtro.fecha_inicio.$gte = new Date(from);
        if (to) filtro.fecha_inicio.$lte = new Date(to);
    }
    if (bbox) {
        const [minLng, minLat, maxLng, maxLat] = bbox.split(",").map(Number);
        filtro.ubicacion = { $geoWithin: { $box: [[minLng, minLat], [maxLng, maxLat]] } };
    } else if (center && radius) {
        const [lng, lat] = center.split(",").map(Number);
        filtro.ubicacion = { $near: { $geometry: { type: "Point", coordinates: [lng, lat] }, $maxDistance: Number(radius) } };
    }
    if (q) filtro.$text = { $search: q }; // define text index si quieres búsquedas
    return filtro;
}
