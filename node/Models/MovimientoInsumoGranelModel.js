// import la conexion a la base de datos
import db from "../database/db.js";
// importar sequelize
import { DataTypes } from "sequelize";

const MovimientoInsumoGranelModel = db.define('movimientos_insumo_granel', {
    insumo_granel_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'insumos_granel',
            key: 'id'
        }
    },
    unidad_cartucho_id: { // El cartucho físico que se recargó
        type: DataTypes.INTEGER,
        allowNull: true, // Puede ser una recarga genérica no atada a un cartucho
        references: {
            model: 'cartuchos',
            key: 'id'
        }
    },
    impresora_id: {
        type: DataTypes.INTEGER,
        allowNull: true, // Se establece como true por si hay movimientos antiguos sin impresora asociada
        references: {
            model: 'impresoras',
            key: 'id'
        }
    },
    cantidad_usada: {
        type: DataTypes.DECIMAL(10, 3),
        allowNull: false
    },
    cantidad_cartuchos_recargados: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    fecha: {
        type: DataTypes.DATE,
        allowNull: false
    },
    tipo_movimiento: { // Ej: RECARGA, AJUSTE, DESECHO
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'movimientos_insumo_granel'
});

export default MovimientoInsumoGranelModel;
