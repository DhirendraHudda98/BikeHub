import React from 'react';
import { Download, FileText, Printer } from 'lucide-react';

export default function PDFInvoice({ order }) {
  const generateInvoiceHTML = () => {
    const subtotal = order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
    const tax = subtotal * 0.08;
    const shipping = order.shippingCost || 0;
    const total = order.totalAmount || (subtotal + tax + shipping);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${order._id}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #333; line-height: 1.5; }
          .invoice { max-width: 800px; margin: 0 auto; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 40px; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; }
          .logo { font-size: 28px; font-weight: bold; color: #3b82f6; }
          .invoice-title { text-align: right; }
          .invoice-title h1 { font-size: 24px; color: #64748b; }
          .invoice-number { color: #94a3b8; font-size: 14px; }
          .info-section { display: flex; justify-content: space-between; margin-bottom: 40px; }
          .info-block h3 { font-size: 12px; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px; }
          .info-block p { font-size: 14px; color: #475569; }
          .info-block .name { font-weight: 600; color: #1e293b; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { background: #f1f5f9; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #64748b; }
          td { padding: 16px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
          .item-name { font-weight: 600; }
          .item-desc { color: #64748b; font-size: 12px; }
          .text-right { text-align: right; }
          .totals { margin-left: auto; width: 300px; }
          .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
          .totals-row.total { border-top: 2px solid #1e293b; font-size: 18px; font-weight: bold; margin-top: 8px; padding-top: 16px; }
          .footer { margin-top: 60px; text-align: center; color: #94a3b8; font-size: 12px; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
          .status-delivered { background: #dcfce7; color: #166534; }
          .status-shipped { background: #f3e8ff; color: #7e22ce; }
          .status-processing { background: #dbeafe; color: #1d4ed8; }
          .status-pending { background: #fef3c7; color: #92400e; }
          @media print {
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            .invoice { padding: 20px; }
          }
        </style>
      </head>
      <body>
        <div class="invoice">
          <div class="header">
            <div class="logo">🚴 BikeHub</div>
            <div class="invoice-title">
              <h1>INVOICE</h1>
              <p class="invoice-number">#${order._id?.slice(-8).toUpperCase()}</p>
              <p class="invoice-number">${new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div class="info-section">
            <div class="info-block">
              <h3>Bill To</h3>
              <p class="name">${order.shippingAddress?.fullName || order.user?.name || 'Customer'}</p>
              <p>${order.shippingAddress?.address || ''}</p>
              <p>${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} ${order.shippingAddress?.postalCode || ''}</p>
              <p>${order.shippingAddress?.country || ''}</p>
            </div>
            <div class="info-block" style="text-align: right;">
              <h3>Order Status</h3>
              <span class="status-badge status-${order.status}">${order.status?.toUpperCase()}</span>
              <h3 style="margin-top: 16px;">Payment Method</h3>
              <p>${order.paymentMethod || 'Credit Card'}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map(item => `
                <tr>
                  <td>
                    <div class="item-name">${item.bike?.name || item.name || 'Bike'}</div>
                    <div class="item-desc">${item.bike?.brand || item.brand || ''}</div>
                  </td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">₹${item.price?.toLocaleString('en-IN')}</td>
                  <td class="text-right">₹${(item.price * item.quantity)?.toLocaleString('en-IN')}</td>
                </tr>
              `).join('') || ''}
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-row">
              <span>Subtotal</span>
              <span>₹${subtotal?.toLocaleString('en-IN')}</span>
            </div>
            <div class="totals-row">
              <span>Tax (8%)</span>
              <span>₹${Math.round(tax)?.toLocaleString('en-IN')}</span>
            </div>
            <div class="totals-row">
              <span>Shipping</span>
              <span>${shipping === 0 ? 'Free' : '₹' + shipping?.toLocaleString('en-IN')}</span>
            </div>
            ${order.discount ? `
              <div class="totals-row" style="color: #16a34a;">
                <span>Discount</span>
                <span>-₹${order.discount?.toLocaleString('en-IN')}</span>
              </div>
            ` : ''}
            <div class="totals-row total">
              <span>Total</span>
              <span>₹${total?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for shopping with BikeHub!</p>
            <p>Questions? Contact us at support@bikehub.com</p>
            <p style="margin-top: 10px;">© ${new Date().getFullYear()} BikeHub. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handleDownload = () => {
    const invoiceHTML = generateInvoiceHTML();
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${order._id?.slice(-8)}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const invoiceHTML = generateInvoiceHTML();
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleDownload}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Download className="w-4 h-4" />
        Download Invoice
      </button>
      <button
        onClick={handlePrint}
        className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-white transition-colors"
      >
        <Printer className="w-4 h-4" />
        Print
      </button>
    </div>
  );
}

// Invoice Preview Card
export function InvoicePreview({ order }) {
  if (!order) return null;
  
  const subtotal = order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
  const tax = subtotal * 0.08;
  const total = order.totalAmount || subtotal + tax;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold dark:text-white">Invoice</h3>
        </div>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          #{order._id?.slice(-8).toUpperCase()}
        </span>
      </div>
      
      <div className="space-y-2 text-sm mb-4">
        {order.items?.slice(0, 3).map((item, index) => (
          <div key={index} className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-400">
              {item.bike?.name || item.name} × {item.quantity}
            </span>
            <span className="dark:text-white">₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</span>
          </div>
        ))}
        {order.items?.length > 3 && (
          <p className="text-slate-400 text-xs">+{order.items.length - 3} more items</p>
        )}
      </div>

      <div className="border-t dark:border-slate-700 pt-3 space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
          <span className="dark:text-white">₹{subtotal?.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-400">Tax</span>
          <span className="dark:text-white">₹{Math.round(tax)?.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between font-bold pt-2 border-t dark:border-slate-700">
          <span className="dark:text-white">Total</span>
          <span className="text-blue-600 dark:text-blue-400">₹{total?.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="mt-4">
        <PDFInvoice order={order} />
      </div>
    </div>
  );
}
