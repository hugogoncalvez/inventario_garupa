// importar el Modelo
import InvModel from "../Models/InvModel.js";
import UserModel from "../Models/UserModel.js";
import AreaModel from '../Models/AreaModel.js';
import EstadoModel from '../Models/EstadoMode.js';
import TipoModel from '../Models/TipoMode.js';
import OrdenServicioModel from "../Models/OrdenServicioModel.js";


// metodos para el CRUD

// INVENTARIO

// mostrar todos

export const getInventarios = async (req, res) => {
    try {
        const blogs = await InvModel.findAll({
            order: [
                ['id', 'DESC']
            ]
        })
        res.json(blogs)
    } catch (error) {
        res.json({ message: error.message })
    }
}

// mostrar un registro

export const getUnInv = async (req, res) => {
  
    try {
        const blog = await InvModel.findAll({
            where: {
                id: req.params.id
            }
        })
        res.json(blog[0])
    } catch (error) {
        res.json({ message: error.message })
    }
}

// crear un registro

export const createInv = async (req, res) => {
    try {
        await InvModel.create(req.body)
        res.json({ "message": 'Registro creado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// actualizar un registro

export const updateInv = async (req, res) => {
    try {
        await InvModel.update(req.body, {
            where: { id: req.params.id }
        })
        res.json({ "message": 'Registro actualizado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// eliminar un registro

export const deleteInv = async (req, res) => {
    try {
        await InvModel.destroy({
            where: { id: req.params.id }
        })
        res.json({ message: 'Registro eliminado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// Obtener el siguiente numero de inventario
export const getNextInvNumber = async (req, res) => {
    try {
        const lastInv = await InvModel.findOne({
            order: [
                ['id', 'DESC']
            ]
        });

        if (!lastInv || !lastInv.num_inventario) {
            // If no items or the field is empty, start with I3235 as per user
            res.json({ nextInvNumber: 'I3235' });
            return;
        }

        const lastNumber = parseInt(lastInv.num_inventario.substring(1));
        const nextNumber = lastNumber + 1;
        const nextInvNumber = 'I' + nextNumber;
        
        res.json({ nextInvNumber });

    } catch (error) {
        res.json({ message: error.message });
    }
};

//  AREA 

// mostrar todos 

export const getAreas = async (req, res) => {
    try {
        const blogs = await AreaModel.findAll()
        res.json(blogs)
    } catch (error) {
        res.json({ message: error.message })
    }
}

// mostrar un registro

export const getUnArea = async (req, res) => {
    
    try {
        const blog = await AreaModel.findAll({
            where: {
                id: req.params.id
            }
        })
        res.json(blog[0])
    } catch (error) {
        res.json({ message: error.message })
    }
}

// crear un registro

export const createArea = async (req, res) => {
    try {
        await AreaModel.create(req.body)
        res.json({ "message": 'Registro creado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// actualizar un registro

export const updateArea = async (req, res) => {
    try {
        await AreaModel.update(req.body, {
            where: { id: req.params.id }
        })
        res.json({ "message": 'Registro actualizado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// eliminar un registro

export const deleteArea = async (req, res) => {
    try {
        await AreaModel.destroy({
            where: { id: req.params.id }
        })
        res.json({ message: 'Registro eliminado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}


// ESTADO

// mostrar todos 

export const getEstado = async (req, res) => {
    try {
        const blogs = await EstadoModel.findAll()
        res.json(blogs)
    } catch (error) {
        res.json({ message: error.message })
    }
}

//  TIPO

// mostrar todos 

export const getTipos = async (req, res) => {
    try {
        const blogs = await TipoModel.findAll()
        res.json(blogs)
    } catch (error) {
        res.json({ message: error.message })
    }
}

// mostrar un registro

export const getUnTipo = async (req, res) => {
    
    try {
        const blog = await TipoModel.findAll({
            where: {
                id: req.params.id
            }
        })
        res.json(blog[0])
    } catch (error) {
        res.json({ message: error.message })
    }
}

// crear un registro

export const createTipo = async (req, res) => {
    try {
        await TipoModel.create(req.body)
        res.json({ "message": 'Registro creado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// actualizar un registro

export const updateTipo = async (req, res) => {
    try {
        await TipoModel.update(req.body, {
            where: { id: req.params.id }
        })
        res.json({ "message": 'Registro actualizado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// eliminar un registro

export const deletetipo = async (req, res) => {
    try {
        await TipoModel.destroy({
            where: { id: req.params.id }
        })
        res.json({ message: 'Registro eliminado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}


//  USUARIO
// crear usuario

export const createUsu = async (req, res) => {
    try {

        await UserModel.create(req.body)
        res.json({ "msg": "Usuario creado correctamente", "msgError": "" })

    } catch (err) {

        const errObj = {};
        err.errors.map((e) => {
            errObj['msgError'] = e.message;
            errObj['value'] = e.value;
        })

        res.json({
            "msgError": errObj.msgError,
            "value": errObj.value
        })
    }
}

// login de usuario

export const loginUsu = async (req, res) => {
    
    try {
        const login = await UserModel.findAll({
            where: {
                usuario: req.params.usuario,
            }
        });
       
        if (login.length === 0) {
            
            res.json({ ...login, "msgError": "No existe el usuario, debe darse de alta" })
        } else {
           
            res.json({ ...login, "msgError": "" })
        }
        

    } catch (error) {

    }
}

// ORDEN DE SERVICIO

// mostrar todos

export const getOrdenes = async (req, res) => {
    try {
        const ordenes = await OrdenServicioModel.findAll()
        res.json(ordenes)
    } catch (error) {
        res.json({ message: error.message })
    }
}

// mostrar un registro

export const getUnaOrden = async (req, res) => {
  
    try {
        const orden = await OrdenServicioModel.findAll({
            where: {
                id: req.params.id
            }
        })
        res.json(orden[0])
    } catch (error) {
        res.json({ message: error.message })
    }
}

// crear un registro

export const createOrden = async (req, res) => {
    try {
        await OrdenServicioModel.create(req.body)
        res.json({ "message": 'Registro creado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// actualizar un registro

export const updateOrden = async (req, res) => {
    try {
        await OrdenServicioModel.update(req.body, {
            where: { id: req.params.id }
        })
        res.json({ "message": 'Registro actualizado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}

// eliminar un registro

export const deleteOrden = async (req, res) => {
    try {
        await OrdenServicioModel.destroy({
            where: { id: req.params.id }
        })
        res.json({ message: 'Registro eliminado correctamente' })
    } catch (error) {
        res.json({ message: error.message })
    }
}