import { useState } from "react";
import { crearDesastre } from "../api/api.js";
import { useNavigate } from "react-router-dom";

export default function DesastreForm() {
    const nav = useNavigate();
    const [f, setF] = useState({
        tipo_general: "NATURAL",
        subtipo: "TERREMOTO",
        titulo: "",
        descripcion: "",
        estado: "ACTIVO",
        fecha_inicio: new Date().toISOString(),
        pais: "", region: "", ciudad: "",
        ubicacion: { type: "Point", coordinates: [-90, 14] },
        afectados: { muertos: 0, heridos: 0, desplazados: 0 }
    });

    const submit = async (e) => {
        e.preventDefault();
        await crearDesastre(f);
        nav("/desastres");
    };

    return (
        <div className="page">
            <h1>Nuevo desastre</h1>
            <form onSubmit={submit} className="col">
                <label>Título <input value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} /></label>
                <label>Tipo
                    <select value={f.tipo_general} onChange={e => setF({ ...f, tipo_general: e.target.value })}>
                        <option>NATURAL</option><option>HUMANO</option>
                    </select>
                </label>
                <label>Subtipo
                    <select value={f.subtipo} onChange={e => setF({ ...f, subtipo: e.target.value })}>
                        <option>TERREMOTO</option><option>INUNDACION</option><option>INCENDIO</option>
                        <option>GUERRA</option><option>GENOCIDIO</option><option>DDHH</option><option>HAMBRUNA</option>
                    </select>
                </label>
                <label>Descripción
                    <textarea value={f.descripcion} onChange={e => setF({ ...f, descripcion: e.target.value })} />
                </label>
                <label>Coordenadas [lng,lat]
                    <input value={f.ubicacion.coordinates.join(",")}
                        onChange={e => setF({ ...f, ubicacion: { ...f.ubicacion, coordinates: e.target.value.split(",").map(n => Number(n.trim())) } })} />
                </label>
                <button>Guardar</button>
            </form>
        </div>
    );
}
