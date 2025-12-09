import { muniLogo, infoLogo } from './logo';
import pdfMake from 'pdfmake/build/pdfmake';
import 'pdfmake/build/vfs_fonts';

const ReporteRecargasGranelPdf = (reporteData, fechaDesde, fechaHasta) => {

    const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const formatFecha = (dateString) => {
        // Corregir el problema de la fecha por un día
        const date = new Date(dateString.replace(/-/g, '/'));
        return `${date.getDate()} de ${meses[date.getMonth()]} del ${date.getFullYear()}`;
    };

    // Construir el contenido del documento dinámicamente
    const content = [
        {
            text: `Periodo del reporte: ${formatFecha(fechaDesde)} al ${formatFecha(fechaHasta)}\n\n`,
            fontSize: 12,
            alignment: 'center',
        },
    ];

    reporteData.forEach(areaData => {
        // Añadir encabezado para cada área
        content.push({
            text: `${areaData.area} (Total Cartuchos: ${areaData.totalCartuchos} / Total Insumo: ${areaData.totalInsumo.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${areaData.unidadMedida || ''})`,
            fontSize: 16,
            bold: true,
            margin: [0, 15, 0, 5],
            decoration: 'underline',
            alignment: 'left'
        });

        // Añadir tabla de detalles para los insumos del área
        content.push({
            style: 'tableExample',
            table: {
                headerRows: 1,
                widths: ['*', 'auto', 'auto', 'auto', 'auto', 'auto'],
                body: [
                    [
                        { text: 'Impresora', style: 'tableHeader' },
                        { text: 'Cartucho', style: 'tableHeader' },
                        { text: 'Insumo Granel', style: 'tableHeader' },
                        { text: 'Nº Cart.', style: 'tableHeader' },
                        { text: 'Cant. Insumo', style: 'tableHeader' },
                        { text: 'Usuario', style: 'tableHeader' }
                    ],
                    ...areaData.items.sort((a, b) => b.cartuchos - a.cartuchos).map(item => [
                        `${item.impresoraModelo} (${item.impresoraMarca})`,
                        `${item.cartuchoModelo} (${item.cartuchoColor})`,
                        `${item.insumoGranelNombre}`,
                        { text: item.cartuchos, alignment: 'center' },
                        { text: item.insumo.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), alignment: 'center' },
                        `${item.usuarioNombre} ${item.usuarioApellido}`
                    ])
                ]
            },
            layout: 'lightHorizontalLines'
        });
    });


    const docDefinition = {
        pageMargins: [40, 120, 40, 55],
        header: {
            table: {
                widths: ['25%', '*', '25%'],
                heights: [100, 100, 100],
                body: [
                    [
                        { image: muniLogo, width: 60, height: 70, alignment: 'center', margin: [0, 10, 0, 0], border: [false, false, false, true] },
                        { text: 'Reporte de Recargas de Insumos a Granel por Área', fontSize: 18, bold: true, alignment: 'center', margin: [0, 30, 0, 0], border: [false, false, false, true] },
                        { image: infoLogo, width: 60, height: 70, alignment: 'center', margin: [0, 10, 0, 0], border: [false, false, false, true] }
                    ]
                ]
            },
            margin: [0, 0, 0, 0]
        },
        footer: function (currentPage, pageCount) {
            return { text: `Página ${currentPage.toString()} de ${pageCount}`, alignment: 'center', margin: [0, 30, 0, 0] };
        },
        content: content, // Usar el contenido generado dinámicamente
        styles: {
            tableHeader: {
                bold: true,
                fontSize: 13,
                color: 'black',
                alignment: 'center',
                fillColor: '#EEEEEE'
            },
            tableExample: {
                margin: [0, 5, 0, 15]
            }
        }
    };

    pdfMake.createPdf(docDefinition).open();
};

export default ReporteRecargasGranelPdf;
