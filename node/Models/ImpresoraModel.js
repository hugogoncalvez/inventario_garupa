// import la conexion a la base de datos
import db from "../database/db.js";
// importar sequelize
import { DataTypes } from "sequelize";

const ImpresoraModel = db.define('impresoras', {
    modelo: { type: DataTypes.STRING },
    marca: { type: DataTypes.STRING },
    area_id: { type: DataTypes.INTEGER }
});

export default ImpresoraModel;
