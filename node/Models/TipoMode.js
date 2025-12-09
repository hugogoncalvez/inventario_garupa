// import la conexion a la base de datos

import db from "../database/db.js";

// importar sequelize

import { DataTypes } from "sequelize";


const TipoModel = db.define('tipos',{
    tipo:{type: DataTypes.STRING}
})


export default TipoModel;