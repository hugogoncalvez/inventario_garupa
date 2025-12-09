// Importar el modelo InsumoGranelModel
import InsumoGranelModel from '../Models/InsumoGranelModel.js';
import MovimientoInsumoGranelModel from '../Models/MovimientoInsumoGranelModel.js';
import db from "../database/db.js";

// Métodos CRUD para Insumos a Granel

// Mostrar todos los insumos a granel
export const getInsumosGranel = async (req, res) => {
    try {
        const insumos = await InsumoGranelModel.findAll();
        res.json(insumos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mostrar un insumo a granel por ID
export const getInsumoGranelById = async (req, res) => {
    try {
        const insumo = await InsumoGranelModel.findByPk(req.params.id);
        if (insumo) {
            res.json(insumo);
        } else {
            res.status(404).json({ message: 'Insumo a granel no encontrado.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Crear un nuevo insumo a granel
export const createInsumoGranel = async (req, res) => {
    try {
        await InsumoGranelModel.create(req.body);
        res.json({ message: 'Insumo a granel creado correctamente.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Actualizar un insumo a granel
export const updateInsumoGranel = async (req, res) => {
    try {
        const [updated] = await InsumoGranelModel.update(req.body, {
            where: { id: req.params.id }
        });
        if (updated) {
            res.json({ message: 'Insumo a granel actualizado correctamente.' });
        } else {
            res.status(404).json({ message: 'Insumo a granel no encontrado.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Eliminar un insumo a granel
export const deleteInsumoGranel = async (req, res) => {
    // Import db for transaction
    const db = (await import('../database/db.js')).default;
    const t = await db.transaction();

    try {
        // Find the insumo granel to be deleted to get its stock info
        const insumo = await InsumoGranelModel.findByPk(req.params.id, { transaction: t });

        if (!insumo) {
            await t.rollback();
            return res.status(404).json({ message: "Insumo a granel no encontrado." });
        }

        // Create an audit log before deletion
        await MovimientoInsumoGranelModel.create({
            insumo_granel_id: insumo.id,
            cantidad_usada: -insumo.stock_actual, // Log the amount being removed from existence
            usuario_id: req.body.usuario_id, // Assume user_id is passed in body for audit
            fecha: new Date(),
            tipo_movimiento: 'ELIMINACION'
        }, { transaction: t });

        const deleted = await InsumoGranelModel.destroy({
            where: { id: req.params.id }
        }, { transaction: t });

        if (deleted) {
            await t.commit();
            res.json({ message: 'Insumo a granel eliminado correctamente (con auditoría).' });
        } else {
            await t.rollback();
            res.status(404).json({ message: 'Insumo a granel no encontrado.' });
        }
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: `Error al eliminar insumo a granel: ${error.message}` });
    }
};

export const createCompraInsumoGranel = async (req, res) => {
    const { insumo_granel_id, cantidad, usuario_id } = req.body;
    
    const t = await db.transaction();

    try {
        const insumo = await InsumoGranelModel.findByPk(insumo_granel_id, { transaction: t, lock: t.LOCK.UPDATE });

        if (!insumo) {
            await t.rollback();
            return res.status(404).json({ message: "El insumo a granel no existe." });
        }

        insumo.stock_actual += parseFloat(cantidad);
        await insumo.save({ transaction: t });

        await MovimientoInsumoGranelModel.create({
            insumo_granel_id,
            cantidad_usada: cantidad,
            usuario_id,
            fecha: new Date(),
            tipo_movimiento: 'COMPRA'
        }, { transaction: t });

        await t.commit();
        res.json({ message: "Compra de insumo a granel registrada correctamente." });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: `Error al registrar la compra de insumo a granel: ${error.message}` });
    }
};

export const ajustarStockInsumoGranel = async (req, res) => {
    const { insumo_granel_id, nueva_cantidad, usuario_id } = req.body;
    
    const t = await db.transaction();

    try {
        const insumo = await InsumoGranelModel.findByPk(insumo_granel_id, { transaction: t, lock: t.LOCK.UPDATE });

        if (!insumo) {
            await t.rollback();
            return res.status(404).json({ message: "El insumo a granel no existe." });
        }

        const cantidadDiferencia = parseFloat(nueva_cantidad) - parseFloat(insumo.stock_actual);

        insumo.stock_actual = parseFloat(nueva_cantidad);
        await insumo.save({ transaction: t });

        await MovimientoInsumoGranelModel.create({
            insumo_granel_id,
            cantidad_usada: cantidadDiferencia, // Store the difference for audit
            usuario_id,
            fecha: new Date(),
            tipo_movimiento: 'AJUSTE DE INVENTARIO'
        }, { transaction: t });

        await t.commit();
        res.json({ message: "Stock de insumo a granel ajustado correctamente." });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: `Error al ajustar el stock de insumo a granel: ${error.message}` });
    }
};
