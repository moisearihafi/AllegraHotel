import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateReceipt = (item) => {
    console.log('Generating receipt for item:', item);
    try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const itemType = item.type || (item.items ? 'ORDER' : 'BOOKING');

        console.log('Item type identified:', itemType);

        // Logo and Header
        try {
            // Increased size to 40x40
            doc.addImage('/images/logo.jpeg', 'JPEG', (pageWidth / 2) - 20, 10, 40, 40);
        } catch (e) {
            console.warn('Could not load logo image:', e);
        }

        doc.setFontSize(22);
        doc.setTextColor(212, 175, 55); // Gold color
        doc.text('Allegra Hotel', pageWidth / 2, 58, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('Premium Accommodation & Dining', pageWidth / 2, 64, { align: 'center' });
        doc.text('123 Luxury Ave, Kigali, Rwanda', pageWidth / 2, 70, { align: 'center' });
        doc.text('Tel: 0791955446', pageWidth / 2, 76, { align: 'center' });

        // Divider
        doc.setDrawColor(200);
        doc.line(20, 82, pageWidth - 20, 82);

        // Info
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont('helvetica', 'bold');
        doc.text(`Receipt ID: #${item.id || 'N/A'}`, 20, 92);
        
        doc.setFont('helvetica', 'normal');
        doc.text(`Date: ${new Date(item.createdAt || item.orderDate || item.date || Date.now()).toLocaleString()}`, 20, 99);
        doc.text(`Guest: ${item.customerName || item.userEmail || 'Walk-in Guest'}`, 20, 106);
        doc.text(`Email: ${item.userEmail || 'N/A'}`, 20, 113);
        doc.text(`Status: ${item.status || item.paymentStatus || 'N/A'}`, pageWidth - 20, 92, { align: 'right' });
        doc.text(`Type: ${itemType}`, pageWidth - 20, 99, { align: 'right' });

        // Items Table
        let tableData = [];
        let tableHead = [];

        if (itemType === 'ORDER') {
            tableHead = [['Item', 'Qty', 'Unit Price', 'Total']];
            tableData = (item.items || []).map(i => [
                i.itemName || i.name || 'Unknown Item',
                i.quantity || 1,
                `${(i.price || 0).toLocaleString()} RWF`,
                `${((i.price || 0) * (i.quantity || 1)).toLocaleString()} RWF`
            ]);
        } else {
            tableHead = [['Item Name', 'Qty', 'Price', 'Total']];
            tableData = [[
                `Room: ${item.roomName || 'N/A'} (${item.checkInDate || '—'} to ${item.checkOutDate || '—'})`,
                '1',
                `${(item.totalPrice || item.amount || 0).toLocaleString()} RWF`,
                `${(item.totalPrice || item.amount || 0).toLocaleString()} RWF`
            ]];
        }

        console.log('Table data prepared:', tableData);

        autoTable(doc, {
            startY: 120,
            head: tableHead,
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [212, 175, 55], textColor: 255 },
            styles: { fontSize: 10 },
        });

        // Total
        const finalY = (doc.lastAutoTable?.finalY || 130) + 10;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL AMOUNT: ${(item.totalAmount || item.totalPrice || item.amount || 0).toLocaleString()} RWF`, pageWidth - 20, finalY, { align: 'right' });

        // Momo Pay Instruction
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.text(`Momo Pay : *182*8*1*891522#`, pageWidth / 2, finalY + 15, { align: 'center' });

        // Footer
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(50);
        doc.text('THANK YOU !!!', pageWidth / 2, finalY + 25, { align: 'center' });

        // Developer Branding
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(150);
        doc.text('Developed by TeqRwanda Company', pageWidth / 2, finalY + 35, { align: 'center' });

        console.log('Saving PDF...');
        doc.save(`Receipt_${itemType}_${item.id || Date.now()}.pdf`);
        console.log('PDF saved successfully.');
    } catch (error) {
        console.error('Error generating receipt:', error);
        alert('Failed to generate receipt. Please check the console for details.');
    }
};
