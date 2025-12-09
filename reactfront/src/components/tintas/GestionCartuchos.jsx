import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from 'react';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box'; // Importar Box
import IconButton from '@mui/material/IconButton';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import EditIcon from '@mui/icons-material/Edit';
import Button from '@mui/material/Button';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SendIcon from '@mui/icons-material/Send'; // Icono para entrega
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'; // Icono para compra
import RecyclingIcon from '@mui/icons-material/Recycling'; // Icono para recarga
import TablePagination from '@mui/material/TablePagination';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import LastPageIcon from '@mui/icons-material/LastPage';
import InventoryIcon from '@mui/icons-material/Inventory'; // For stock adjustment
import Swal from 'sweetalert2'; // For input dialogs
import Tooltip from '@mui/material/Tooltip'; // Import Tooltip

import ModalRegistrarEntrega from './ModalRegistrarEntrega';
import ModalRegistrarCompra from './ModalRegistrarCompra';
import ModalRegistrarRecarga from './ModalRegistrarRecarga';
import useAuth from '../../hooks/useAuth'; // Import useAuth

// Estilos de la tabla (copiados de ShowInventario.js para consistencia)
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: '#4F4F4F',
        color: theme.palette.common.white,
        fontSize: 18,
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 14,
        borderRight: '1px solid #E0E0E0',
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
}));

// Componente personalizado para las acciones de paginación
function TablePaginationActions(props) {
    const { count, page, rowsPerPage, onPageChange } = props;

    const handleFirstPageButtonClick = (event) => {
        onPageChange(event, 0);
    };

    const handleBackButtonClick = (event) => {
        onPageChange(event, page - 1);
    };

    const handleNextButtonClick = (event) => {
        onPageChange(event, page + 1);
    };

    const handleLastPageButtonClick = (event) => {
        onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
    };

    return (
        <Box sx={{ flexShrink: 0, ml: 2.5 }}>
            <IconButton
                onClick={handleFirstPageButtonClick}
                disabled={page === 0}
                aria-label="first page"
            >
                <FirstPageIcon />
            </IconButton>
            <IconButton
                onClick={handleBackButtonClick}
                disabled={page === 0}
                aria-label="previous page"
            >
                <KeyboardArrowLeft />
            </IconButton>
            <IconButton
                onClick={handleNextButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="next page"
            >
                <KeyboardArrowRight />
            </IconButton>
            <IconButton
                onClick={handleLastPageButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="last page"
            >
                <LastPageIcon />
            </IconButton>
        </Box>
    );
}

const URI = `http://${window.location.hostname}:8000`;

const GestionCartuchos = () => {
    const [cartuchos, setCartuchos] = useState([]);
    const [openEntregaModal, setOpenEntregaModal] = useState(false);
    const [openCompraModal, setOpenCompraModal] = useState(false);
    const [openRecargaModal, setOpenRecargaModal] = useState(false);
    const navigate = useNavigate();
    const { auth } = useAuth(); // Destructure auth from useAuth()

    // --- Pagination State ---
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    useEffect(() => {
        getCartuchos();
    }, []);

    const getCartuchos = async () => {
        try {
            const res = await axios.get(`${URI}/tintas/cartuchos`, {
                params: {
                    includeInsumoGranel: 'true' // Pass the flag
                }
            });
            setCartuchos(res.data);
        } catch (error) {
            console.error("Error al obtener los cartuchos:", error);
        }
    };

    const deleteCartucho = async (id) => {
        try {
            await axios.delete(`${URI}/tintas/cartuchos/${id}`, { data: { usuario_id: auth.id } });
            getCartuchos();
        } catch (error) {
            console.error("Error al eliminar el cartucho:", error);
        }
    };

    // --- Pagination Handlers ---
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // TODO: Agregar diálogos de confirmación para eliminar
    const handleDelete = (id) => {
        // Por ahora, eliminación directa. Idealmente, usar un diálogo de confirmación.
        deleteCartucho(id);
    };

    const handleAdjustStockUnidades = async (cartucho) => {
        const { value: nuevaCantidad } = await Swal.fire({
            title: `Ajustar stock de ${cartucho.modelo} (${cartucho.color})`,
            input: 'number',
            inputValue: cartucho.stock_unidades,
            showCancelButton: true,
            confirmButtonText: 'Ajustar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                if (!value || parseInt(value) < 0) {
                    return 'Ingrese una cantidad válida y positiva';
                }
                if (isNaN(parseInt(value))) {
                    return 'El valor debe ser numérico';
                }
            }
        });

        if (nuevaCantidad !== undefined && nuevaCantidad !== null) { // Check if user didn't cancel
            try {
                await axios.post(`${URI}/tintas/movimientos/ajuste`, {
                    cartucho_id: cartucho.id,
                    nueva_cantidad: parseInt(nuevaCantidad),
                    usuario_id: auth.id 
                });
                Swal.fire('¡Ajustado!', 'El stock se ha ajustado correctamente.', 'success');
                getCartuchos();
            } catch (err) {
                console.error("Error al ajustar stock de unidades:", err.response ? err.response.data : err);
                Swal.fire('Error', err.response?.data?.message || 'Hubo un error al ajustar el stock de unidades.', 'error');
            }
        }
    };

    return (
        <>
            <Typography component="h1" variant="h5" sx={{ mt: 9, mb: 4 }}>
                Gestión de Insumos
            </Typography>
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4, justifyContent: 'center' }}>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate('/tintas/cartuchos/create')}
                    startIcon={<AddCircleOutlineIcon />}
                >
                    Agregar Insumo
                </Button>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => setOpenCompraModal(true)}
                    startIcon={<ShoppingCartIcon />}
                >
                    Registrar Compra
                </Button>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4, justifyContent: 'center' }}>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => setOpenEntregaModal(true)}
                    startIcon={<SendIcon />}
                >
                    Registrar Entrega
                </Button>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => setOpenRecargaModal(true)}
                    startIcon={<RecyclingIcon />}
                >
                    Registrar Recarga
                </Button>
            </Box>

            <ModalRegistrarEntrega
                open={openEntregaModal}
                onClose={() => setOpenEntregaModal(false)}
                onEntregaExitosa={getCartuchos} // Refresca la lista al cerrar el modal
            />
            <ModalRegistrarCompra
                open={openCompraModal}
                onClose={() => setOpenCompraModal(false)}
                onCompraExitosa={getCartuchos} // Refresca la lista al cerrar el modal
            />
            <ModalRegistrarRecarga
                open={openRecargaModal}
                onClose={() => setOpenRecargaModal(false)}
                onRecargaExitosa={getCartuchos} // Refresca la lista al cerrar el modal
            />

            <Paper>
                <TableContainer>
                    <Table sx={{ minWidth: 700 }} aria-label="customized table">
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align='center'>Modelo</StyledTableCell>
                                <StyledTableCell align='center'>SKU</StyledTableCell>
                                <StyledTableCell align='center'>Color</StyledTableCell>
                                <StyledTableCell align='center'>Tipo</StyledTableCell>
                                <StyledTableCell align='center'>Recargable</StyledTableCell>
                                <StyledTableCell align='center'>Stock Unidades</StyledTableCell>
                                <StyledTableCell align='center'>Stock Mínimo Unidades</StyledTableCell>
                                                                    <StyledTableCell align='center'>Acciones</StyledTableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {cartuchos.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((cartucho) => (
                                                                <StyledTableRow key={cartucho.id}>
                                                                    <StyledTableCell align='left'>{cartucho.modelo}</StyledTableCell>
                                                                    <StyledTableCell align='center'>{cartucho.sku}</StyledTableCell>
                                                                    <StyledTableCell align='center'>{cartucho.color}</StyledTableCell>
                                                                    <StyledTableCell align='center'>{cartucho.tipo}</StyledTableCell>
                                                                    <StyledTableCell align='center'>
                                                                        {cartucho.es_recargable ? 'Sí' : 'No'}
                                                                    </StyledTableCell>
                                                                    <StyledTableCell 
                                                                        align='center' 
                                                                        sx={{ 
                                                                            fontWeight: 'bold',
                                                                            color: cartucho.stock_unidades <= cartucho.stock_minimo_unidades ? 'red' : 'green' 
                                                                        }}
                                                                    >
                                                                        {cartucho.stock_unidades}
                                                                    </StyledTableCell>
                                                                    <StyledTableCell align='center'>{cartucho.stock_minimo_unidades}</StyledTableCell>
                                                                    <StyledTableCell align='center'>
                                                                        <Tooltip title="Editar">
                                                                            <IconButton 
                                                                                aria-label="edit" 
                                                                                onClick={() => navigate(`/tintas/cartuchos/edit/${cartucho.id}`)}
                                                                            >
                                                                                <EditIcon />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                        <Tooltip title="Eliminar">
                                                                            <IconButton 
                                                                                aria-label="delete" 
                                                                                onClick={() => handleDelete(cartucho.id)}
                                                                            >
                                                                                <DeleteForeverIcon />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                        <Tooltip title="Ajustar Stock">
                                                                            <IconButton 
                                                                                onClick={() => handleAdjustStockUnidades(cartucho)} // New button
                                                                                aria-label="ajustar stock"
                                                                            >
                                                                                <InventoryIcon />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    </StyledTableCell>
                                                                </StyledTableRow>
                                                            ))}
                                                        </TableBody>                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={cartuchos.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    ActionsComponent={TablePaginationActions}
                />
            </Paper>
        </>
    );
};

export default GestionCartuchos;
