// importar los Modelos
import MovimientoTintaModel from '../Models/MovimientoTintaModel.js';
import MovimientoInsumoGranelModel from '../Models/MovimientoInsumoGranelModel.js';
import CartuchoModel from '../Models/CartuchoModel.js';
import InsumoGranelModel from '../Models/InsumoGranelModel.js';
import UserModel from '../Models/UserModel.js';
import { Sequelize } from 'sequelize';

export const getReporteCompras = async (req, res) => {
    const { desde, hasta } = req.query;

    try {
        const fechaDesde = new Date(desde);
        const fechaHasta = new Date(hasta);

        // --- Compras de Cartuchos ---
        const comprasCartuchos = await MovimientoTintaModel.findAll({
            where: {
                tipo_movimiento: 'COMPRA',
                fecha: { [Sequelize.Op.between]: [fechaDesde, fechaHasta] }
            },
            include: [
                { model: CartuchoModel, as: 'cartucho', attributes: ['modelo', 'tipo'] },
                { model: UserModel, as: 'usuario', attributes: ['nombre', 'apellido'] }
            ],
            order: [['fecha', 'DESC']],
            raw: true
        });

        // --- Compras de Insumos a Granel ---
        const comprasInsumoGranel = await MovimientoInsumoGranelModel.findAll({
            where: {
                tipo_movimiento: 'COMPRA',
                fecha: { [Sequelize.Op.between]: [fechaDesde, fechaHasta] }
            },
            include: [
                { model: InsumoGranelModel, as: 'insumo_granel', attributes: ['nombre', 'unidad_medida'] },
                { model: UserModel, as: 'usuario', attributes: ['nombre', 'apellido'] }
            ],
            order: [['fecha', 'DESC']],
            raw: true
        });

        // --- Formatear y Unir Resultados ---
        const unifiedReport = [];

        comprasCartuchos.forEach(item => {
            unifiedReport.push({
                fecha: item.fecha,
                producto: `${item['cartucho.modelo']} (${item['cartucho.tipo']})`,
                tipo: 'Cartucho',
                cantidad: item.cantidad,
                unidad: 'unidades',
                usuario: `${item['usuario.nombre']} ${item['usuario.apellido']}`
            });
        });

        comprasInsumoGranel.forEach(item => {
            unifiedReport.push({
                fecha: item.fecha,
                producto: item['insumo_granel.nombre'],
                tipo: 'Insumo a Granel',
                cantidad: item.cantidad_usada, // Recordar que aquí se guarda la cantidad comprada
                unidad: item['insumo_granel.unidad_medida'],
                usuario: `${item['usuario.nombre']} ${item['usuario.apellido']}`
            });
        });

        // Ordenar el reporte unificado por fecha
        unifiedReport.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        res.json(unifiedReport);

    } catch (error) {
        res.status(500).json({ message: `Error al generar el reporte de compras: ${error.message}` });
    }
};
