import { useEffect, useState } from "react";
import { listarDesastres } from "../api/api.js";
import { Link } from "react-router-dom";

export default function DesastresLista() {
    const [items, setItems] = useState([]);

    useEffect(() => {
        (async () => {
            const { data } = await listarDesastres({ limit: 20 });
            setItems(data.data || data);
        })();
    }, []);

    return (
        <div className="page">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Desastres</h1>
                <Link to="/desastres/nuevo">Nuevo</Link>
            </div>
            <ul>
                {items.map(d => (
                    <li key={d._id}>
                        <b>{d.titulo}</b> — {d.tipo_general} / {d.subtipo} · {d.estado}
                    </li>
                ))}
            </ul>
        </div>
    );
}
