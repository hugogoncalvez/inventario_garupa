// import la conexion a la base de datos

import db from "../database/db.js";

// importar sequelize

import { DataTypes } from "sequelize";


const AreaModel = db.define('areas',{
    area:{ type: DataTypes.STRING},
    responsable:{type: DataTypes.STRING}
})

export default AreaModel;