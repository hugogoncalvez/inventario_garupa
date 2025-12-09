// import la conexion a la base de datos
import db from "../database/db.js";
// importar sequelize
import { DataTypes } from "sequelize";

const InsumoGranelModel = db.define('insumos_granel', {
    nombre: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    sku: { 
        type: DataTypes.STRING 
    },
    unidad_medida: { 
        type: DataTypes.ENUM('kg', 'g', 'l', 'ml'), 
        allowNull: false 
    },
    stock_actual: { 
        type: DataTypes.DECIMAL(10, 3), 
        allowNull: false, 
        defaultValue: 0.0 
    },
    stock_minimo: { 
        type: DataTypes.DECIMAL(10, 3), 
        allowNull: false, 
        defaultValue: 0.0 
    }
}, {
    tableName: 'insumos_granel'
});

export default InsumoGranelModel;
