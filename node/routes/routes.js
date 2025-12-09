import express from "express";
import {
    createInv, deleteInv, getInventarios, getUnInv, updateInv, createUsu, loginUsu,
    createArea, createTipo, deleteArea, deletetipo, getAreas, getEstado, getTipos, getUnArea,
    getUnTipo, updateArea, updateTipo,
    getOrdenes, getUnaOrden, createOrden, updateOrden, deleteOrden,
    getNextInvNumber
} from "../controllers/Controller.js";
import {
    getCartuchos, getUnCartucho, createCartucho, updateCartucho, deleteCartucho,
    getImpresoras, getUnaImpresora, createImpresora, updateImpresora, deleteImpresora,
    createEntrega,
    createCompra,
    createRecarga,
    getConsumoPorArea,
    ajustarStockUnidades,
    getReporteRecargasGranel // Nueva función para el reporte de recargas
 } from '../controllers/TintaController.js'
import {
    getInsumosGranel,
    getInsumoGranelById,
    createInsumoGranel,
    updateInsumoGranel,
    deleteInsumoGranel,
    createCompraInsumoGranel,
    ajustarStockInsumoGranel
} from '../controllers/InsumoGranelController.js'
import { getReporteCompras } from '../controllers/ReportesController.js';



const router = express.Router();

// --- Rutas para Módulo de Tintas ---
router.get('/tintas/cartuchos', getCartuchos);
router.get('/tintas/cartuchos/:id', getUnCartucho);
router.post('/tintas/cartuchos', createCartucho);
router.put('/tintas/cartuchos/:id', updateCartucho);
router.delete('/tintas/cartuchos/:id', deleteCartucho);

router.get('/tintas/impresoras', getImpresoras);
router.get('/tintas/impresoras/:id', getUnaImpresora);
router.post('/tintas/impresoras', createImpresora);
router.put('/tintas/impresoras/:id', updateImpresora);
router.delete('/tintas/impresoras/:id', deleteImpresora);

router.post('/tintas/movimientos/entrega', createEntrega);
router.post('/tintas/movimientos/compra', createCompra);
router.post('/tintas/movimientos/recarga', createRecarga);
router.post('/tintas/movimientos/ajuste', ajustarStockUnidades);

// Rutas para reportes
router.get('/tintas/reportes/consumo-por-area', getConsumoPorArea);
router.get('/tintas/reportes/recargas-granel', getReporteRecargasGranel); // Nueva ruta para reporte de recargas
router.get('/reportes/compras', getReporteCompras);

// Rutas CRUD para Insumos a Granel
router.get('/insumos-granel', getInsumosGranel);
router.get('/insumos-granel/:id', getInsumoGranelById);
router.post('/insumos-granel', createInsumoGranel);
router.put('/insumos-granel/:id', updateInsumoGranel);
router.delete('/insumos-granel/:id', deleteInsumoGranel);
router.post('/insumos-granel/movimientos/compra', createCompraInsumoGranel);
router.post('/insumos-granel/movimientos/ajuste', ajustarStockInsumoGranel);


router.get('/inventario', getInventarios)
router.get('/inventario/next', getNextInvNumber)
router.get('/inventario/:id', getUnInv)
router.post('/inventario/create', createInv)
router.put('/inventario/:id', updateInv)
router.delete('/inventario/:id', deleteInv)

router.get('/areas', getAreas)
router.get('/areas/:id', getUnArea)
router.post('/areas/create', createArea)
router.put('/areas/:id', updateArea)
router.delete('/areas/:id', deleteArea)

router.get('/estado', getEstado)

router.get('/tipos', getTipos)
router.get('/tipos/:id', getUnTipo)
router.post('/tipos/create', createTipo)
router.put('/tipos/:id', updateTipo)
router.delete('/tipos/:id', deletetipo)

router.get('/ordenes', getOrdenes)
router.get('/ordenes/:id', getUnaOrden)
router.post('/ordenes', createOrden)
router.put('/ordenes/:id', updateOrden)
router.delete('/ordenes/:id', deleteOrden)


router.post('/register', createUsu)
router.get('/login/:usuario', loginUsu)

export default router