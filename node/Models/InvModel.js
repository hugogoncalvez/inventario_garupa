// import la conexion a la base de datos

import db from "../database/db.js";

// importar sequelize

import { DataTypes } from "sequelize";

const InventarioModel = db.define('inventarios', {
    num_inventario:{ type: DataTypes.STRING},
    num_pc:{ type: DataTypes.STRING},
    tipo:{ type: DataTypes.STRING},
    descripcion:{ type: DataTypes.STRING},
    marca:{ type: DataTypes.STRING},
    num_serie:{ type: DataTypes.STRING},
    observaciones:{ type: DataTypes.STRING},
    area:{ type: DataTypes.STRING},
    resp_area:{ type: DataTypes.STRING},
    estado:{ type: DataTypes.STRING},
    usuario:{ type: DataTypes.STRING},
})

export default InventarioModel;