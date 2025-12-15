// importar los Modelos
import CartuchoModel from '../Models/CartuchoModel.js';
import ImpresoraModel from '../Models/ImpresoraModel.js';
import MovimientoTintaModel from '../Models/MovimientoTintaModel.js';
import AreaModel from '../Models/AreaModel.js';
import InsumoGranelModel from '../Models/InsumoGranelModel.js';
import MovimientoInsumoGranelModel from '../Models/MovimientoInsumoGranelModel.js';
import UserModel from '../Models/UserModel.js'; // Importar UserModel
import { Sequelize } from 'sequelize';

// --- Métodos para el CRUD de Cartuchos ---

// Mostrar todos los cartuchos
export const getCartuchos = async (req, res) => {
    try {
        const options = {};
        if (req.query.includeInsumoGranel === 'true') {
            options.include = [{
                model: InsumoGranelModel,
                as: 'insumo_granel',
                attributes: ['nombre', 'unidad_medida'],
                required: false // LEFT JOIN
            }];
        }
        const cartuchos = await CartuchoModel.findAll(options);
        res.json(cartuchos);
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Mostrar un cartucho
export const getUnCartucho = async (req, res) => {
    try {
        const cartucho = await CartuchoModel.findOne({
            where: { id: req.params.id }
        });
        res.json(cartucho);
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Crear un cartucho
export const createCartucho = async (req, res) => {
    try {
        // Si el SKU es una cadena vacía, conviértelo a null para evitar errores de restricción única
        if (req.body.sku === '') {
            req.body.sku = null;
        }

        await CartuchoModel.create(req.body);
        res.json({ "message": 'Cartucho creado correctamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Actualizar un cartucho
export const updateCartucho = async (req, res) => {
    try {
        const {
            modelo,
            sku,
            color,
            tipo,
            stock_minimo_unidades,
            es_recargable,
            insumo_granel_id
        } = req.body;

        const dataToUpdate = {
            modelo,
            sku: sku === '' ? null : sku, // Manejar SKU vacío como en create
            color,
            tipo,
            stock_minimo_unidades,
            es_recargable,
            insumo_granel_id: es_recargable ? insumo_granel_id : null
        };

        await CartuchoModel.update(dataToUpdate, {
            where: { id: req.params.id }
        });
        res.json({ "message": 'Cartucho actualizado correctamente' });
    } catch (error) {
        res.json({ message: error.message });
    }
};



// Eliminar un cartucho
export const deleteCartucho = async (req, res) => {
    // Import db for transaction
    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        // Find the cartridge to be deleted to get its stock info
        const cartucho = await CartuchoModel.findByPk(req.params.id, { transaction: t });

        if (!cartucho) {
            await t.rollback();
            return res.status(404).json({ message: "Cartucho no encontrado." });
        }

        // Create an audit log before deletion
        await MovimientoTintaModel.create({
            cartucho_id: cartucho.id,
            cantidad: -cartucho.stock_unidades, // Log the amount being removed from existence
            usuario_id: req.body.usuario_id, // Assume user_id is passed in body for audit
            fecha: new Date(),
            tipo_movimiento: 'ELIMINACION'
        }, { transaction: t });

        await CartuchoModel.destroy({
            where: { id: req.params.id }
        }, { transaction: t });

        await t.commit();
        res.json({ message: 'Cartucho eliminado correctamente (con auditoría).' });
    } catch (error) {
        await t.rollback();
        res.json({ message: `Error al eliminar el cartucho: ${error.message}` });
    }
};

// --- Métodos para el CRUD de Impresoras ---

// Mostrar todas las impresoras con su área
export const getImpresoras = async (req, res) => {
    try {
        const impresoras = await ImpresoraModel.findAll({
            include: [{
                model: AreaModel,
                as: 'area',
                attributes: ['area'] // Solo traer el nombre del área
            }]
        });
        res.json(impresoras);
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Mostrar una impresora
export const getUnaImpresora = async (req, res) => {
    try {
        const impresora = await ImpresoraModel.findOne({
            where: { id: req.params.id },
            include: [{
                model: AreaModel,
                as: 'area',
                attributes: ['area']
            }]
        });
        res.json(impresora);
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Crear una impresora
export const createImpresora = async (req, res) => {
    try {
        await ImpresoraModel.create(req.body);
        res.json({ "message": 'Impresora creada correctamente' });
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Actualizar una impresora
export const updateImpresora = async (req, res) => {
    try {
        await ImpresoraModel.update(req.body, {
            where: { id: req.params.id }
        });
        res.json({ "message": 'Impresora actualizada correctamente' });
    } catch (error) {
        res.json({ message: error.message });
    }
};

// Eliminar una impresora
export const deleteImpresora = async (req, res) => {
    try {
        await ImpresoraModel.destroy({
            where: { id: req.params.id }
        });
        res.json({ message: 'Impresora eliminada correctamente' });
    } catch (error) {
        res.json({ message: error.message });
    }
};

// --- Métodos para Movimientos y Reportes ---

// Crear un movimiento de entrega a área (múltiples insumos)
export const createEntrega = async (req, res) => {
    // La impresora_id ahora viene dentro de cada item, la quitamos del destructuring principal.
    const { usuario_id, items } = req.body;

    // Validar que el array de items exista y no esté vacío
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "La lista de items es inválida o está vacía." });
    }
    
    // Importar la instancia de la base de datos para la transacción
    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        for (const item of items) {
            // Obtener cartucho_id, cantidad, y AHORA la impresora_id de cada item.
            const { cartucho_id, cantidad, impresora_id } = item;
            const cant = parseInt(cantidad);

            if (!cartucho_id || !cantidad || cant <= 0 || !impresora_id) {
                // Si un item es inválido, se podría saltar o fallar. Fallar es más seguro.
                throw new Error(`Item inválido en la lista: ${JSON.stringify(item)}`);
            }

            // 1. Buscar el cartucho y bloquearlo para la actualización
            const cartucho = await CartuchoModel.findByPk(cartucho_id, { transaction: t, lock: t.LOCK.UPDATE });

            if (!cartucho) {
                throw new Error(`El cartucho con ID ${cartucho_id} no existe.`);
            }

            // 2. Si no es recargable, verificar si hay stock suficiente y disminuirlo.
            if (!cartucho.es_recargable) {
                if (cartucho.stock_unidades < cant) {
                    throw new Error(`No hay stock suficiente para ${cartucho.modelo}. Stock actual: ${cartucho.stock_unidades}, Necesita: ${cant}`);
                }
                // 3. Disminuir el stock
                cartucho.stock_unidades -= cant;
                await cartucho.save({ transaction: t });
            }
            // Si es recargable, no se descuenta el stock de la unidad, solo se registra el movimiento.

            // 4. Crear el registro en el historial de movimientos
            await MovimientoTintaModel.create({
                cartucho_id,
                impresora_id, // Usar la impresora_id del item actual del bucle
                cantidad: cant,
                usuario_id,
                fecha: new Date(),
                tipo_movimiento: 'ENTREGA A ÁREA'
            }, { transaction: t });
        }

        // 5. Si todo fue bien, confirmar la transacción
        await t.commit();
        res.json({ message: "Entrega registrada correctamente." });

    } catch (error) {
        // Si algo falla, revertir la transacción
        await t.rollback();
        // Usar error.message para dar un feedback más específico al frontend
        res.status(500).json({ message: error.message || "Error desconocido al registrar la entrega." });
    }
};

// Crear un movimiento de compra
export const createCompra = async (req, res) => {
    const { cartucho_id, cantidad, usuario_id } = req.body;
    
    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        const cartucho = await CartuchoModel.findByPk(cartucho_id, { transaction: t, lock: t.LOCK.UPDATE });

        if (!cartucho) {
            await t.rollback();
            return res.status(404).json({ message: "El cartucho no existe." });
        }

        cartucho.stock_unidades += cantidad;
        await cartucho.save({ transaction: t });

        await MovimientoTintaModel.create({
            cartucho_id,
            cantidad,
            usuario_id,
            fecha: new Date(),
            tipo_movimiento: 'COMPRA'
        }, { transaction: t });

        await t.commit();
        res.json({ message: "Compra registrada correctamente." });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: `Error al registrar la compra: ${error.message}` });
    }
};

// Crear un movimiento de recarga
export const createRecarga = async (req, res) => {
    // Nuevos campos del frontend: cantidad_cartuchos y cantidad_insumo
    const { 
        insumo_granel_id, 
        unidad_cartucho_id, 
        cantidad_cartuchos, // Número de cartuchos recargados
        cantidad_insumo,    // Cantidad de insumo a granel utilizado
        usuario_id, 
        impresora_id 
    } = req.body;
    
    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        // --- Validaciones ---
        if (!impresora_id) {
            throw new Error("La impresora de destino es obligatoria para la recarga.");
        }
        if (!insumo_granel_id || !unidad_cartucho_id) {
            throw new Error("El insumo a granel y el cartucho a recargar son obligatorios.");
        }
        if (cantidad_cartuchos <= 0 || cantidad_insumo <= 0) {
            throw new Error("Las cantidades deben ser mayores a cero.");
        }

        // --- Actualizar stock de Insumo a Granel (descontar) ---
        const insumoGranel = await InsumoGranelModel.findByPk(insumo_granel_id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!insumoGranel) {
            throw new Error("El insumo a granel no existe.");
        }
        if (insumoGranel.stock_actual < cantidad_insumo) {
            throw new Error(`No hay stock suficiente de material a granel. Stock actual: ${insumoGranel.stock_actual}`);
        }
        insumoGranel.stock_actual -= cantidad_insumo;
        await insumoGranel.save({ transaction: t });

        // --- Actualizar stock de Cartucho (incrementar) ---
        const cartucho = await CartuchoModel.findByPk(unidad_cartucho_id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!cartucho) {
            throw new Error("El cartucho a recargar no existe.");
        }
        if (!cartucho.es_recargable) {
            throw new Error("El cartucho seleccionado no es recargable.");
        }
        cartucho.stock_unidades += cantidad_cartuchos;
        await cartucho.save({ transaction: t });


        // --- Registrar el Movimiento ---
        await MovimientoInsumoGranelModel.create({
            insumo_granel_id,
            unidad_cartucho_id,
            cantidad_usada: cantidad_insumo, // Guardamos la cantidad de insumo en 'cantidad_usada'
            cantidad_cartuchos_recargados: cantidad_cartuchos, // Guardamos el número de cartuchos en la nueva columna
            usuario_id,
            impresora_id,
            fecha: new Date(),
            tipo_movimiento: 'RECARGA'
        }, { transaction: t });

        await t.commit();
        res.json({ message: "Recarga registrada correctamente." });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message || 'Error al registrar la recarga.' });
    }
};

export const ajustarStockUnidades = async (req, res) => {
    const { cartucho_id, nueva_cantidad, usuario_id } = req.body;

    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        const cartucho = await CartuchoModel.findByPk(cartucho_id, { transaction: t, lock: t.LOCK.UPDATE });

        if (!cartucho) {
            await t.rollback();
            return res.status(404).json({ message: "El insumo no existe." });
        }

        const cantidadDiferencia = parseInt(nueva_cantidad) - cartucho.stock_unidades;

        cartucho.stock_unidades = parseInt(nueva_cantidad);
        await cartucho.save({ transaction: t });

        await MovimientoTintaModel.create({
            cartucho_id,
            cantidad: cantidadDiferencia, // Store the difference for audit
            usuario_id,
            fecha: new Date(),
            tipo_movimiento: 'AJUSTE DE INVENTARIO'
        }, { transaction: t });

        await t.commit();
        res.json({ message: "Stock de unidades ajustado correctamente." });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: `Error al ajustar el stock de unidades: ${error.message}` });
    }
};

// Reporte de consumo por área
export const getConsumoPorArea = async (req, res) => {
    const { desde, hasta } = req.query;

    try {
        const consumo = await MovimientoTintaModel.findAll({
            attributes: [
                [Sequelize.fn('SUM', Sequelize.col('movimientos_tinta.cantidad')), 'total_consumido']
            ],
            include: [
                {
                    model: ImpresoraModel,
                    as: 'impresora',
                    attributes: [],
                    required: true,
                    include: [{
                        model: AreaModel,
                        as: 'area',
                        attributes: ['area'],
                        required: true
                    }]
                },
                {
                    model: CartuchoModel,
                    as: 'cartucho',
                    attributes: ['modelo', 'color', 'tipo'],
                    required: true
                }
            ],
            where: {
                tipo_movimiento: 'ENTREGA A ÁREA',
                fecha: {
                    [Sequelize.Op.between]: [new Date(desde), new Date(hasta)]
                }
            },
            group: [
                'impresora.area.id',
                'impresora.area.area',
                'cartucho.id',
                'cartucho.modelo',
                'cartucho.color',
                'cartucho.tipo'
            ],
            order: [
                [Sequelize.col('impresora.area.area'), 'ASC'],
                [Sequelize.col('total_consumido'), 'DESC']
            ],
            raw: true
        });

        res.json(consumo);

    } catch (error) {
        res.status(500).json({ message: `Error al generar el reporte: ${error.message}` });
    }
};

// Reporte de recargas de insumos a granel
export const getReporteRecargasGranel = async (req, res) => {
    const { desde, hasta } = req.query;

    try {
        const recargas = await MovimientoInsumoGranelModel.findAll({
            attributes: [
                [Sequelize.fn('SUM', Sequelize.col('movimientos_insumo_granel.cantidad_usada')), 'total_insumo_consumido'],
                [Sequelize.fn('SUM', Sequelize.col('movimientos_insumo_granel.cantidad_cartuchos_recargados')), 'total_cartuchos_recargados']
            ],
            include: [
                {
                    model: InsumoGranelModel,
                    as: 'insumo_granel',
                    attributes: ['nombre', 'unidad_medida'],
                    required: true
                },
                {
                    model: CartuchoModel,
                    as: 'unidad_cartucho',
                    attributes: ['modelo', 'color', 'tipo'],
                    required: true
                },
                {
                    model: ImpresoraModel,
                    as: 'impresora',
                    attributes: ['modelo', 'marca'],
                    required: true,
                    include: [{
                        model: AreaModel,
                        as: 'area',
                        attributes: ['area'],
                        required: true
                    }]
                },
                {
                    model: UserModel,
                    as: 'usuario',
                    attributes: ['nombre', 'apellido'],
                    required: true
                }
            ],
            where: {
                tipo_movimiento: 'RECARGA',
                fecha: {
                    [Sequelize.Op.between]: [new Date(desde), new Date(hasta)]
                }
            },
            group: [
                'impresora.area.id',
                'impresora.area.area',
                'impresora.id',
                'impresora.modelo',
                'impresora.marca',
                'unidad_cartucho.id',
                'unidad_cartucho.modelo',
                'unidad_cartucho.color',
                'unidad_cartucho.tipo',
                'insumo_granel.id',
                'insumo_granel.nombre',
                'insumo_granel.unidad_medida',
                'usuario.id',
                'usuario.nombre',
                'usuario.apellido'
            ],
            order: [
                [Sequelize.col('impresora.area.area'), 'ASC'],
                [Sequelize.col('impresora.modelo'), 'ASC'],
                [Sequelize.col('total_insumo_consumido'), 'DESC']
            ],
            raw: true
        });

        res.json(recargas);

    } catch (error) {
        res.status(500).json({ message: `Error al generar el reporte de recargas: ${error.message}` });
    }
};


