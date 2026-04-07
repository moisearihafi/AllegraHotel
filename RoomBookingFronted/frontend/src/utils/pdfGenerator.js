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

export const generateTransactionsReport = (transactions, context = 'System Activity', summary = null) => {
    console.log('Generating transactions report:', context, transactions.length, 'records');
    try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const dateStr = new Date().toLocaleString();

        // Logo and Header
        try {
            doc.addImage('/images/logo.jpeg', 'JPEG', (pageWidth / 2) - 15, 10, 30, 30);
        } catch (e) {
            console.warn('Could not load logo image for report:', e);
        }

        doc.setFontSize(22);
        doc.setTextColor(212, 175, 55); // Gold color
        doc.text('Allegra Hotel', pageWidth / 2, 45, { align: 'center' });
        
        doc.setFontSize(16);
        doc.setTextColor(60);
        doc.text(`${context} Report`, pageWidth / 2, 55, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(120);
        doc.text(`Generated on: ${dateStr}`, 20, 65);
        doc.text(`Total Records: ${transactions.length}`, pageWidth - 20, 65, { align: 'right' });

        // Divider
        doc.setDrawColor(200);
        doc.line(20, 68, pageWidth - 20, 68);

        let currentY = 75;

        // Optional Financial Summary
        if (summary) {
            doc.setFontSize(14);
            doc.setTextColor(212, 175, 55);
            doc.text('Financial Summary', 20, currentY);
            
            autoTable(doc, {
                startY: currentY + 5,
                head: [['Metric', 'Amount (RWF)']],
                body: Object.entries(summary).map(([key, value]) => [
                    key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                    `${(value || 0).toLocaleString()} RWF`
                ]),
                theme: 'grid',
                headStyles: { fillColor: [60, 60, 60], textColor: 255 },
                styles: { fontSize: 10 },
                margin: { left: 20, right: 20 }
            });
            currentY = (doc.lastAutoTable?.finalY || currentY) + 15;
        }

        // Transactions Table Header
        doc.setFontSize(14);
        doc.setTextColor(212, 175, 55);
        doc.text('Transaction Details', 20, currentY);

        const tableHead = [['Date & Time', 'Type', 'ID', 'Guest', 'Details', 'Amount', 'Status']];
        const tableData = transactions.map(t => [
            new Date(t.date || t.createdAt).toLocaleDateString() + ' ' + new Date(t.date || t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            t.type || 'N/A',
            `#${t.id}`,
            t.customerName || t.name || t.userEmail || 'Guest',
            t.type === 'BOOKING' 
                ? (t.roomName || `Room ${t.roomId}`)
                : (t.items || []).map(i => `${i.itemName || i.name} (x${i.quantity || 1})`).join(', ') || 'Order Items',
            `${(t.amount || t.totalAmount || t.totalPrice || 0).toLocaleString()} RWF`,
            t.status || t.paymentStatus || 'PENDING'
        ]);

        autoTable(doc, {
            startY: currentY + 5,
            head: tableHead,
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [212, 175, 55], textColor: 255 },
            styles: { fontSize: 8 },
            columnStyles: {
                0: { cellWidth: 30 },
                1: { cellWidth: 15 },
                2: { cellWidth: 15 },
                3: { cellWidth: 30 },
                4: { cellWidth: 'auto' },
                5: { cellWidth: 25 },
                6: { cellWidth: 20 }
            }
        });

        // Summary Total (Only if no financial summary was provided)
        if (!summary) {
            const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || t.totalAmount || t.totalPrice || 0), 0);
            const finalY = (doc.lastAutoTable?.finalY || 100) + 15;

            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0);
            doc.text(`TOTAL REVENUE: ${totalRevenue.toLocaleString()} RWF`, pageWidth - 20, finalY, { align: 'right' });
        }

        // Footer
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'italic');
            doc.setTextColor(150);
            doc.text('Developed by TeqRwanda Company', pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
            doc.text(`Page ${i} of ${pageCount}`, pageWidth - 20, doc.internal.pageSize.getHeight() - 10, { align: 'right' });
        }

        console.log('Saving Report PDF...');
        doc.save(`${context.replace(/\s+/g, '_')}_Report_${Date.now()}.pdf`);
        console.log('Report PDF saved successfully.');
    } catch (error) {
        console.error('Error generating transactions report:', error);
        alert('Failed to generate report. Please check the console for details.');
    }
};
