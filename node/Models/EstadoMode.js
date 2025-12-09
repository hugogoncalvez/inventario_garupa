// import la conexion a la base de datos

import db from "../database/db.js";

// importar sequelize

import { DataTypes } from "sequelize";


const EstadoModel = db.define('estados',{
    estado:{type: DataTypes.STRING}
})

export default EstadoModel;