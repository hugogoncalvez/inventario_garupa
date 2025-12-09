// import la conexion a la base de datos
import db from "../database/db.js";

// importar sequelize
import { DataTypes } from "sequelize";

const CartuchoModel = db.define('cartuchos', {
    modelo: { type: DataTypes.STRING },
    sku: { type: DataTypes.STRING },
    color: { type: DataTypes.STRING },
    tipo: { type: DataTypes.ENUM('Toner', 'Tinta', 'Drum') },
    es_recargable: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
    insumo_granel_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'insumos_granel',
            key: 'id'
        }
    },
    stock_unidades: { type: DataTypes.INTEGER },
    stock_minimo_unidades: { type: DataTypes.INTEGER }
});

export default CartuchoModel;