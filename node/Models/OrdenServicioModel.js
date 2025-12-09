import db from "../database/db.js";
import { DataTypes } from "sequelize";

const OrdenServicioModel = db.define('ordendeservicio', {
    id_equipo: { type: DataTypes.INTEGER },
    fecha_recepcion: { type: DataTypes.DATE },
    fecha_entrega: { type: DataTypes.DATE },
    problema_reportado: { type: DataTypes.STRING },
    trabajo_realizado: { type: DataTypes.STRING },
    tecnico_asignado: { type: DataTypes.STRING },
    estado: { type: DataTypes.STRING },
});

export default OrdenServicioModel;