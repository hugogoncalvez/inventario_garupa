// import la conexion a la base de datos
import db from "../database/db.js";
// importar sequelize
import { DataTypes } from "sequelize";

const MovimientoTintaModel = db.define('movimientos_tinta', {
    cartucho_id: { type: DataTypes.INTEGER },
    impresora_id: { type: DataTypes.INTEGER },
    fecha: { type: DataTypes.DATE },
    tipo_movimiento: { type: DataTypes.ENUM('ENTREGA A ÁREA', 'COMPRA', 'AJUSTE DE INVENTARIO') },
    cantidad: { type: DataTypes.INTEGER },
    usuario_id: { type: DataTypes.INTEGER }
});

export default MovimientoTintaModel;
