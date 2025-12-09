// Importar todos los modelos
import AreaModel from '../Models/AreaModel.js';
import UserModel from '../Models/UserModel.js';
import CartuchoModel from '../Models/CartuchoModel.js';
import ImpresoraModel from '../Models/ImpresoraModel.js';
import MovimientoTintaModel from '../Models/MovimientoTintaModel.js';
import InsumoGranelModel from '../Models/InsumoGranelModel.js';
import MovimientoInsumoGranelModel from '../Models/MovimientoInsumoGranelModel.js';

// --- Definir Asociaciones ---

// 1. Area <-> Impresora (Uno a Muchos)
// Un Área puede tener muchas Impresoras.
AreaModel.hasMany(ImpresoraModel, { foreignKey: 'area_id', as: 'impresoras' });
// Una Impresora pertenece a un Área.
ImpresoraModel.belongsTo(AreaModel, { foreignKey: 'area_id', as: 'area' });


// 2. Cartucho <-> MovimientoTinta (Uno a Muchos)
// Un Cartucho puede estar en muchos Movimientos.
CartuchoModel.hasMany(MovimientoTintaModel, { foreignKey: 'cartucho_id', as: 'movimientos' });
// Un Movimiento pertenece a un Cartucho.
MovimientoTintaModel.belongsTo(CartuchoModel, { foreignKey: 'cartucho_id', as: 'cartucho' });


// 3. Impresora <-> MovimientoTinta (Uno a Muchos)
// Una Impresora puede tener muchos Movimientos.
ImpresoraModel.hasMany(MovimientoTintaModel, { foreignKey: 'impresora_id', as: 'movimientos' });
// Un Movimiento está asociado a una Impresora.
MovimientoTintaModel.belongsTo(ImpresoraModel, { foreignKey: 'impresora_id', as: 'impresora' });


// 4. Usuario <-> MovimientoTinta (Uno a Muchos)
// Un Usuario puede registrar muchos Movimientos.
UserModel.hasMany(MovimientoTintaModel, { foreignKey: 'usuario_id', as: 'movimientos_tinta' });
// Un Movimiento es registrado por un Usuario.
MovimientoTintaModel.belongsTo(UserModel, { foreignKey: 'usuario_id', as: 'usuario' });


// 5. InsumoGranel <-> Cartucho (Uno a Muchos)
// Un insumo a granel puede ser usado por muchas unidades de cartuchos recargables.
InsumoGranelModel.hasMany(CartuchoModel, { foreignKey: 'insumo_granel_id', as: 'unidades_cartucho' });
// Una unidad de cartucho recargable usa un tipo de insumo a granel.
CartuchoModel.belongsTo(InsumoGranelModel, { foreignKey: 'insumo_granel_id', as: 'insumo_granel' });


// 6. Asociaciones para Movimientos de Insumo a Granel
InsumoGranelModel.hasMany(MovimientoInsumoGranelModel, { foreignKey: 'insumo_granel_id', as: 'movimientos' });
MovimientoInsumoGranelModel.belongsTo(InsumoGranelModel, { foreignKey: 'insumo_granel_id', as: 'insumo_granel' });

CartuchoModel.hasMany(MovimientoInsumoGranelModel, { foreignKey: 'unidad_cartucho_id', as: 'recargas' });
MovimientoInsumoGranelModel.belongsTo(CartuchoModel, { foreignKey: 'unidad_cartucho_id', as: 'unidad_cartucho' });

UserModel.hasMany(MovimientoInsumoGranelModel, { foreignKey: 'usuario_id', as: 'movimientos_granel' });
MovimientoInsumoGranelModel.belongsTo(UserModel, { foreignKey: 'usuario_id', as: 'usuario' });

// Asociación para Impresora con MovimientoInsumoGranel (para recargas)
ImpresoraModel.hasMany(MovimientoInsumoGranelModel, { foreignKey: 'impresora_id', as: 'movimientos_granel_recarga' });
MovimientoInsumoGranelModel.belongsTo(ImpresoraModel, { foreignKey: 'impresora_id', as: 'impresora' });


console.log('Asociaciones de Sequelize definidas correctamente.');
