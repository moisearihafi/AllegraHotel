export const printThermalReceipt = (item) => {
    const itemType = item.type || (item.items ? 'ORDER' : 'BOOKING');
    const items = item.items || [];
    const total = item.totalAmount || item.totalPrice || item.amount || 0;
    const dateStr = new Date(item.createdAt || item.orderDate || item.date || Date.now()).toISOString().split('T')[0];
    const timeStr = new Date(item.createdAt || item.orderDate || item.date || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    
    // Constructing the HTML table rows
    let tableRows = '';
    if (itemType === 'ORDER') {
        tableRows = items.map(i => `
            <tr>
                <td style="padding: 2px 0;">${i.itemName || i.name || 'Product'}</td>
                <td style="text-align: center; padding: 2px 0;">${i.quantity || 1}</td>
                <td style="text-align: right; padding: 2px 0;">${((i.price || 0) * (i.quantity || 1)).toLocaleString()}</td>
            </tr>
        `).join('');
    } else {
        const roomDisp = item.roomName || (item.roomNumber ? `Room ${item.roomNumber}` : `Room #${item.roomId || 'N/A'}`);
        tableRows = `
            <tr>
                <td>${roomDisp}</td>
                <td style="text-align: center;">1</td>
                <td style="text-align: right;">${total.toLocaleString()}</td>
            </tr>
        `;
    }

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Thermal Receipt</title>
            <style>
                body {
                    font-family: 'Courier New', Courier, monospace;
                    width: 300px;
                    margin: 0;
                    padding: 10px;
                    font-size: 14px;
                    line-height: 1.2;
                }
                .text-center { text-align: center; }
                .header { margin-bottom: 10px; }
                .hospitality-name { font-weight: bold; font-size: 18px; display: block; }
                .order-type { font-weight: bold; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0; margin: 10px 0; font-size: 16px; }
                .kitchen-label { font-weight: bold; margin-bottom: 5px; }
                .meta { margin-bottom: 10px; font-size: 12px; }
                .meta-row { display: flex; justify-content: space-between; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; }
                th { border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 5px 0; text-align: left; }
                td { padding: 5px 0; vertical-align: top; }
                .total-section { border-top: 1px solid #000; padding-top: 5px; margin-top: 5px; font-weight: bold; font-size: 16px; display: flex; justify-content: space-between; }
                .footer { margin-top: 20px; font-size: 12px; }
                .print-btn {
                    background: #2d5a27;
                    color: white;
                    border: none;
                    padding: 5px 15px;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-bottom: 10px;
                    display: block;
                    width: 100%;
                    font-weight: bold;
                }
                @media print {
                    .print-btn { display: none; }
                    body { width: 100%; padding: 0; margin: 0; }
                }
            </style>
        </head>
        <body>
            <button class="print-btn" onclick="window.print()">PRINT</button>
            <div class="header text-center">
                <span class="hospitality-name">Allegra Hotel</span>
                <div>Kigali, Rwanda</div>
                <div class="order-type">${itemType === 'ORDER' ? 'KITCHEN ORDER' : 'BOOKING RECEIPT'}</div>
                <div class="kitchen-label">${itemType === 'ORDER' ? 'Kitchen' : 'Rooms'}</div>
            </div>
            
            <div class="meta">
                <div class="meta-row">
                    <span>Date: ${dateStr}</span>
                    <span>Time: ${timeStr}</span>
                </div>
                <div class="meta-row" style="margin-top: 5px;">
                    <span>Guest: ${item.customerName || item.userEmail || 'Guest'}</span>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th style="text-align: center;">QTY</th>
                        <th style="text-align: right;">Price</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>

            <div class="total-section">
                <span>ORDERS TOTAL:</span>
                <span>${total.toLocaleString()} RWF</span>
            </div>

            <div class="footer text-center">
                <p><strong>Momo Pay : *182*8*1*891522#</strong></p>
                <p style="font-size: 16px; font-weight: bold; margin-top: 15px;">THANK YOU !!!</p>
                <p style="font-size: 10px; font-style: italic; color: #555; margin-top: 20px;">Developed by TeqRwanda Company</p>
            </div>
        </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
};
