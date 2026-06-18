/**
 * Invoice Templates Module
 * Provides 3 distinct themes for invoice rendering:
 * 1. Theme 1: Sleek Dark / Tech Modern
 * 2. Theme 2: Royal Minimal / Serif Elegance
 * 3. Theme 3: Carbon Dynamic / Vibrant Sporty
 */

const formatVal = (val) => parseFloat(val || 0).toFixed(2);

const numberToWords = (num) => {
  if (num === 0) return 'Zero Only';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim() + " Only";
};

const cleanAddressLine = (city, state, pincode) => {
  return [city, state, pincode]
    .map(s => String(s || '').trim())
    .filter(Boolean)
    .join(', ');
};

const generateTableRowsHtml = (items, shippingAmount, isInterState, themeNum) => {
  const taxRate = 18;
  let calculatedTotalTax = 0;
  let calculatedGrandTotal = 0;
  let html = '';
  let slNo = 1;

  const getRowStyle = () => {
    if (themeNum === '1') {
      return {
        itemClass: 'item-row',
        splitClass: 'item-row-tax-split',
        borderStyle: 'border: 1px solid #1f2937; padding: 8px 6px; font-size: 12px;'
      };
    } else if (themeNum === '2') {
      return {
        itemClass: 'item-row-theme2',
        splitClass: 'item-row-tax-split-theme2',
        borderStyle: 'border: 1px solid #f2ece4; padding: 8px 6px; font-size: 12px;'
      };
    } else {
      return {
        itemClass: 'item-row-theme3',
        splitClass: 'item-row-tax-split-theme3',
        borderStyle: 'border: 1px solid #e5e7eb; padding: 8px 6px; font-size: 12px;'
      };
    }
  };

  const { itemClass, splitClass, borderStyle } = getRowStyle();

  items.forEach((item) => {
    const unitPriceNet = parseFloat(item.price);
    let unitPrice = unitPriceNet;
    let discountVal = 0;

    if (item.options && item.options.original_price) {
      const orig = parseFloat(item.options.original_price);
      if (!isNaN(orig) && orig > unitPriceNet) {
        unitPrice = orig;
        discountVal = orig - unitPriceNet;
      }
    }

    const qty = parseInt(item.quantity || 1, 10);
    const netAmount = unitPriceNet * qty;
    const taxAmount = netAmount * (taxRate / 100);
    const totalIncTax = netAmount + taxAmount;

    calculatedTotalTax += taxAmount;
    calculatedGrandTotal += totalIncTax;

    if (isInterState) {
      html += `
        <tr class="${itemClass}">
          <td style="${borderStyle} text-align: center;">${slNo++}</td>
          <td style="${borderStyle} text-align: left;">${item.name}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(unitPrice)}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(discountVal)}</td>
          <td style="${borderStyle} text-align: center;">${qty}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(netAmount)}</td>
          <td style="${borderStyle} text-align: center;">18%</td>
          <td style="${borderStyle} text-align: center;">IGST</td>
          <td style="${borderStyle} text-align: right;">${formatVal(taxAmount)}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(totalIncTax)}</td>
        </tr>
      `;
    } else {
      html += `
        <tr class="${itemClass}">
          <td style="${borderStyle} text-align: center;">${slNo++}</td>
          <td style="${borderStyle} text-align: left;">${item.name}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(unitPrice)}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(discountVal)}</td>
          <td style="${borderStyle} text-align: center;">${qty}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(netAmount)}</td>
          <td style="${borderStyle} text-align: center;">9%</td>
          <td style="${borderStyle} text-align: center;">CGST</td>
          <td style="${borderStyle} text-align: right;">${formatVal(taxAmount / 2)}</td>
          <td style="${borderStyle} text-align: right;">${formatVal(totalIncTax)}</td>
        </tr>
        <tr class="${splitClass}">
          <td style="${borderStyle}"></td>
          <td style="${borderStyle}"></td>
          <td style="${borderStyle}"></td>
          <td style="${borderStyle}"></td>
          <td style="${borderStyle}"></td>
          <td style="${borderStyle}"></td>
          <td style="${borderStyle} text-align: center;">9%</td>
          <td style="${borderStyle} text-align: center;">SGST</td>
          <td style="${borderStyle} text-align: right;">${formatVal(taxAmount / 2)}</td>
          <td style="${borderStyle}"></td>
        </tr>
      `;
    }
  });

  const shippingPrice = parseFloat(shippingAmount || 0);
  if (shippingPrice > 0) {
    calculatedGrandTotal += shippingPrice;

    if (isInterState) {
      html += `
        <tr class="${itemClass}">
          <td style="${borderStyle} text-align: center;">${slNo++}</td>
          <td style="${borderStyle} text-align: left;">Shipping Charges</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
          <td style="${borderStyle} text-align: right;">0.00</td>
          <td style="${borderStyle} text-align: center;">1</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
          <td style="${borderStyle} text-align: center;">0%</td>
          <td style="${borderStyle} text-align: center;">IGST</td>
          <td style="${borderStyle} text-align: right;">0.00</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
        </tr>
      `;
    } else {
      html += `
        <tr class="${itemClass}">
          <td style="${borderStyle} text-align: center;">${slNo++}</td>
          <td style="${borderStyle} text-align: left;">Shipping Charges</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
          <td style="${borderStyle} text-align: right;">0.00</td>
          <td style="${borderStyle} text-align: center;">1</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
          <td style="${borderStyle} text-align: center;">0%</td>
          <td style="${borderStyle} text-align: center;">CGST</td>
          <td style="${borderStyle} text-align: right;">0.00</td>
          <td style="${borderStyle} text-align: right;">${formatVal(shippingPrice)}</td>
        </tr>
      `;
    }
  }

  return { html, calculatedTotalTax, calculatedGrandTotal };
};

const invoiceTheme1 = (data) => {
  const { siteName, brandPrimary, brandAccent, order, customer, items, symbol, shopPhone, shopAddress, logoUrl, stateCode, homeState, destState, isInterState, invoiceNumber, invoiceDetails, orderNumber, displayId } = data;
  const { html: rowsHtml, calculatedTotalTax, calculatedGrandTotal } = generateTableRowsHtml(items, order.shipping_amount, isInterState, '1');
  const amountInWords = numberToWords(Math.round(calculatedGrandTotal));

  const zip = customer.shipping_zip || '';
  const custName = `${customer.first_name} ${customer.last_name}`.trim() || 'Valued Customer';
  
  const shipAddrLine = customer.shipping_address || 'N/A';
  const shipCityZip = cleanAddressLine(customer.shipping_city, customer.shipping_state || destState, zip);
  
  const billAddrLine = order.billing_address || shipAddrLine;
  const billCityZip = cleanAddressLine(order.billing_city || customer.shipping_city, order.billing_state || customer.shipping_state || destState, order.billing_zip || zip);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice #${displayId}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background-color: #090d16; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .invoice-card { width: 740px; margin: 20px auto; background: #111827; border: 1px solid #1f2937; border-radius: 24px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); padding: 30px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #1f2937; padding-bottom: 30px; margin-bottom: 30px; }
    .header-left { display: flex; flex-direction: column; }
    .header-right { text-align: right; min-width: 300px; }
    .company-details { font-size: 13px; color: #9ca3af; line-height: 1.5; margin-top: 10px; }
    .meta-title { color: #ffffff; font-size: 28px; margin: 0 0 10px 0; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
    .meta-p { margin: 4px 0; font-size: 13px; color: #9ca3af; }
    .details-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
    .details-card { background: #1f2937; border: 1px solid #374151; border-radius: 16px; padding: 20px; }
    .details-title { font-size: 10px; font-weight: 900; color: ${brandPrimary}; text-transform: uppercase; letter-spacing: 0.15em; display: block; margin-bottom: 12px; }
    .details-name { margin: 0 0 8px 0; font-size: 15px; color: #ffffff; font-weight: 700; }
    .details-text { margin: 4px 0; font-size: 13px; color: #9ca3af; line-height: 1.4; }
    
    .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
    .invoice-table th { background-color: #1f2937; color: #ffffff; border: 1px solid #374151; padding: 8px 6px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; }
    .invoice-table td { border: 1px solid #1f2937; padding: 8px 6px; font-size: 12px; color: #9ca3af; }
    .invoice-table tr.item-row td { color: #f8fafc; }
    .invoice-table tr.item-row td:nth-child(2) { color: #ffffff; font-weight: 600; }
    .invoice-table tr.item-row-tax-split td { color: #6b7280; background-color: rgba(255, 255, 255, 0.01); }
    .total-row td { background-color: #1f2937; color: #ffffff; font-weight: bold; border: 1px solid #374151; }
    
    .words-box { border: 1px solid #374151; border-top: none; padding: 15px; background-color: rgba(255, 255, 255, 0.02); border-radius: 0 0 12px 12px; margin-bottom: 30px; }
    .words-title { font-size: 11px; color: #9ca3af; margin-bottom: 4px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; }
    .words-value { font-size: 14px; color: #ffffff; font-weight: bold; }
    
    .footer { border-top: 1px solid #1f2937; padding-top: 20px; text-align: center; }
    .footer p { margin: 0; font-size: 12px; color: #4b5563; text-transform: uppercase; letter-spacing: 0.1em; }
    
    @media print {
      body { background-color: #ffffff !important; color: #000000 !important; }
      .invoice-card { box-shadow: none !important; border: none !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: #ffffff !important; }
      .invoice-table th { background-color: #f3f4f6 !important; color: #000000 !important; border: 1px solid #d1d5db !important; }
      .invoice-table td { border: 1px solid #e5e7eb !important; color: #374151 !important; }
      .invoice-table tr.item-row td { color: #000000 !important; }
      .invoice-table tr.item-row td:nth-child(2) { color: #000000 !important; }
      .invoice-table tr.item-row-tax-split td { color: #6b7280 !important; }
      .total-row td { background-color: #f3f4f6 !important; color: #000000 !important; border: 1px solid #d1d5db !important; }
      .details-card { background: #ffffff !important; border: 1px solid #e5e7eb !important; }
      .details-title { color: #000000 !important; }
      .details-name { color: #000000 !important; }
      .details-text { color: #374151 !important; }
      .words-box { border: 1px solid #d1d5db !important; background: #ffffff !important; }
      .words-value { color: #000000 !important; }
      .company-details { color: #374151 !important; }
      .meta-p { color: #374151 !important; }
      .meta-title { color: #000000 !important; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="header">
      <div class="header-left">
        <img src="${logoUrl}" style="max-height: 55px; max-width: 250px; margin-bottom: 15px; display: block;" onerror="this.style.display='none'" alt="" />
        <span style="font-size: 13px; font-weight: 900; color: #ffffff; text-transform: uppercase; letter-spacing: 0.2em;">${siteName}</span>
        <div class="company-details">
          ${shopAddress}<br>
          Phone: ${shopPhone}<br>
          State/UT Code: ${stateCode}
        </div>
      </div>
      <div class="header-right">
        <h1 class="meta-title">TAX INVOICE</h1>
        <p class="meta-p"><strong>Order Number:</strong> ${orderNumber}</p>
        <p class="meta-p"><strong>Order Date:</strong> ${order.created_at}</p>
        <p class="meta-p"><strong>Invoice Number:</strong> ${invoiceNumber}</p>
        <p class="meta-p"><strong>Invoice Details:</strong> ${invoiceDetails}</p>
        <p class="meta-p"><strong>Invoice Date:</strong> ${order.created_at}</p>
      </div>
    </div>

    <div class="details-grid">
      <div class="details-card">
        <span class="details-title">Billing Address</span>
        <h3 class="details-name">${custName}</h3>
        <p class="details-text">${billAddrLine}</p>
        <p class="details-text">${billCityZip}</p>
        <p class="details-text">IN</p>
      </div>
      <div class="details-card">
        <span class="details-title">Shipping Address</span>
        <h3 class="details-name">${custName}</h3>
        <p class="details-text">${shipAddrLine}</p>
        <p class="details-text">${shipCityZip}</p>
        <p class="details-text">IN</p>
      </div>
    </div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th style="width: 6%;">Sl. No</th>
          <th>Description</th>
          <th style="text-align: right; width: 10%;">Unit Price</th>
          <th style="text-align: right; width: 10%;">Discount</th>
          <th style="text-align: center; width: 6%;">Qty</th>
          <th style="text-align: right; width: 10%;">Net Amount</th>
          <th style="text-align: center; width: 8%;">Tax Rate</th>
          <th style="text-align: center; width: 8%;">Tax Type</th>
          <th style="text-align: right; width: 10%;">Tax Amount</th>
          <th style="text-align: right; width: 12%;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr class="total-row">
          <td colspan="8" style="text-align: left; padding: 12px 10px;">TOTAL:</td>
          <td style="text-align: right; padding: 12px 10px;">${formatVal(calculatedTotalTax)}</td>
          <td style="text-align: right; padding: 12px 10px;">${formatVal(calculatedGrandTotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="words-box">
      <div class="words-title">Amount in Words:</div>
      <div class="words-value">${amountInWords}</div>
    </div>

    <div class="footer">
      <p>This is a computer generated invoice and does not require physical signature.</p>
    </div>
  </div>
</body>
</html>
  `;
};

const invoiceTheme2 = (data) => {
  const { siteName, brandPrimary, brandAccent, order, customer, items, symbol, shopPhone, shopAddress, logoUrl, stateCode, homeState, destState, isInterState, invoiceNumber, invoiceDetails, orderNumber, displayId } = data;
  const { html: rowsHtml, calculatedTotalTax, calculatedGrandTotal } = generateTableRowsHtml(items, order.shipping_amount, isInterState, '2');
  const amountInWords = numberToWords(Math.round(calculatedGrandTotal));

  const zip = customer.shipping_zip || '';
  const custName = `${customer.first_name} ${customer.last_name}`.trim() || 'Valued Customer';
  
  const shipAddrLine = customer.shipping_address || 'N/A';
  const shipCityZip = cleanAddressLine(customer.shipping_city, customer.shipping_state || destState, zip);
  
  const billAddrLine = order.billing_address || shipAddrLine;
  const billCityZip = cleanAddressLine(order.billing_city || customer.shipping_city, order.billing_state || customer.shipping_state || destState, order.billing_zip || zip);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice #${displayId}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background-color: #faf8f5; color: #2c2520; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    .invoice-card { width: 740px; margin: 20px auto; background: #ffffff; border: 1px solid #e7dfd5; padding: 30px; box-shadow: 0 4px 20px rgba(44,37,32,0.04); }
    
    .brand-header { text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f2ece4; padding-bottom: 20px; position: relative; }
    .logo-img { max-height: 55px; max-width: 250px; display: block; margin: 0 auto 15px auto; }
    .brand-title { font-family: 'Playfair Display', Georgia, serif; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3em; color: #8e7a68; margin: 0 0 10px 0; }
    .invoice-title { font-family: 'Playfair Display', Georgia, serif; font-size: 32px; font-weight: 400; font-style: italic; color: #1a1512; margin: 0 0 15px 0; }
    .company-details { font-size: 13px; color: #8e7a68; margin: 0; line-height: 1.5; }
    
    .invoice-meta-panel { display: grid; grid-template-cols: 1fr 1.3fr 1fr; border-top: 1px solid #f2ece4; border-bottom: 1px solid #f2ece4; padding: 15px 0; margin-bottom: 30px; font-size: 13px; color: #5c524a; font-family: 'Inter', sans-serif; line-height: 1.5; }
    
    .details-row { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 13px; color: #5c524a; line-height: 1.6; }
    .details-block { flex: 1; }
    .block-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #8e7a68; margin: 0 0 8px 0; }
    .block-name { font-family: 'Playfair Display', Georgia, serif; font-size: 15px; font-weight: bold; color: #1a1512; margin: 0 0 5px 0; }
    .block-text { margin: 2px 0; }
    
    .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 0; font-size: 12px; }
    .invoice-table th { background-color: #fdfbfb; color: #8e7a68; border: 1px solid #e7dfd5; padding: 8px 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    .invoice-table td { border: 1px solid #f2ece4; padding: 8px 6px; color: #5c524a; }
    .invoice-table tr.item-row-theme2 td { color: #2c2520; }
    .invoice-table tr.item-row-theme2 td:nth-child(2) { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-weight: 700; color: #1a1512; font-size: 13px; }
    .invoice-table tr.item-row-tax-split-theme2 td { color: #8e7a68; background-color: #fdfbfb; }
    .total-row td { background-color: #fcfbfa; color: #1a1512; font-family: 'Playfair Display', Georgia, serif; font-weight: bold; border: 1px solid #e7dfd5; font-size: 13px; }
    
    .words-box { border: 1px solid #e7dfd5; border-top: none; padding: 15px; background-color: #fdfbfb; margin-bottom: 30px; }
    .words-title { font-size: 11px; color: #8e7a68; margin-bottom: 6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    .words-value { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 14px; color: #1a1512; font-weight: 700; }
    
    .footer { border-top: 1px solid #f2ece4; padding-top: 25px; text-align: center; }
    .footer p { font-size: 12px; color: #a89f95; font-style: italic; margin: 0; }
    
    @media print {
      body { background-color: #ffffff !important; color: #000000 !important; }
      .invoice-card { box-shadow: none !important; border: none !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: #ffffff !important; }
      .invoice-table th { background-color: #fcfbfa !important; border: 1px solid #d1d5db !important; }
      .invoice-table td { border: 1px solid #e5e7eb !important; }
      .total-row td { border: 1px solid #d1d5db !important; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="brand-header">
      <img src="${logoUrl}" class="logo-img" onerror="this.style.display='none'" alt="" />
      <h2 class="brand-title">${siteName}</h2>
      <h1 class="invoice-title">Tax Invoice</h1>
      <p class="company-details">
        ${shopAddress} &nbsp;|&nbsp; Phone: ${shopPhone}<br>
        State/UT Code: ${stateCode}
      </p>
    </div>

    <div class="invoice-meta-panel">
      <div>
        <strong>Order Number:</strong> ${orderNumber}<br>
        <strong>Order Date:</strong> ${order.created_at}
      </div>
      <div>
        <strong>Invoice Reference:</strong> ${invoiceNumber}<br>
        <strong>Invoice Details:</strong> ${invoiceDetails}
      </div>
      <div style="text-align: right;">
        <strong>Invoice Date:</strong> ${order.created_at}<br>
        <strong>State/UT Code:</strong> ${stateCode}
      </div>
    </div>

    <div class="details-row">
      <div class="details-block">
        <h4 class="block-title">Billing Address</h4>
        <strong class="block-name">${custName}</strong>
        <p class="block-text" style="margin:2px 0;">${billAddrLine}</p>
        <p class="block-text" style="margin:2px 0;">${billCityZip}</p>
        <p class="block-text" style="margin:2px 0;">IN</p>
      </div>
      <div class="details-block" style="padding-left: 40px;">
        <h4 class="block-title">Shipping Address</h4>
        <strong class="block-name">${custName}</strong>
        <p class="block-text" style="margin:2px 0;">${shipAddrLine}</p>
        <p class="block-text" style="margin:2px 0;">${shipCityZip}</p>
        <p class="block-text" style="margin:2px 0;">IN</p>
      </div>
    </div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th style="width: 6%;">Sl. No</th>
          <th>Specification</th>
          <th style="text-align: right; width: 10%;">Unit Price</th>
          <th style="text-align: right; width: 10%;">Discount</th>
          <th style="text-align: center; width: 6%;">Qty</th>
          <th style="text-align: right; width: 10%;">Net Amount</th>
          <th style="text-align: center; width: 8%;">Tax Rate</th>
          <th style="text-align: center; width: 8%;">Tax Type</th>
          <th style="text-align: right; width: 10%;">Tax Amount</th>
          <th style="text-align: right; width: 12%;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr class="total-row">
          <td colspan="8" style="text-align: left; padding: 10px 8px;">TOTAL:</td>
          <td style="text-align: right; padding: 10px 8px;">${formatVal(calculatedTotalTax)}</td>
          <td style="text-align: right; padding: 10px 8px;">${formatVal(calculatedGrandTotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="words-box">
      <div class="words-title">Amount in Words:</div>
      <div class="words-value">${amountInWords}</div>
    </div>

    <div class="footer">
      <p>Thank you for your patronage. This document is a valid receipt of acquisition.</p>
    </div>
  </div>
</body>
</html>
  `;
};

const invoiceTheme3 = (data) => {
  const { siteName, brandPrimary, brandAccent, order, customer, items, symbol, shopPhone, shopAddress, logoUrl, stateCode, homeState, destState, isInterState, invoiceNumber, invoiceDetails, orderNumber, displayId } = data;
  const { html: rowsHtml, calculatedTotalTax, calculatedGrandTotal } = generateTableRowsHtml(items, order.shipping_amount, isInterState, '3');
  const amountInWords = numberToWords(Math.round(calculatedGrandTotal));

  const zip = customer.shipping_zip || '';
  const custName = `${customer.first_name} ${customer.last_name}`.trim() || 'Valued Customer';
  
  const shipAddrLine = customer.shipping_address || 'N/A';
  const shipCityZip = cleanAddressLine(customer.shipping_city, customer.shipping_state || destState, zip);
  
  const billAddrLine = order.billing_address || shipAddrLine;
  const billCityZip = cleanAddressLine(order.billing_city || customer.shipping_city, order.billing_state || customer.shipping_state || destState, order.billing_zip || zip);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice #${displayId}</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background-color: #f3f4f6; color: #1f2937; font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif; }
    .invoice-card { width: 740px; margin: 20px auto; background: #ffffff; border: 4px solid #111827; border-radius: 32px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15); padding: 30px; }
    
    .top-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #111827; padding-bottom: 24px; margin-bottom: 30px; }
    .logo-container { display: flex; align-items: center; gap: 15px; }
    .logo-img { max-height: 55px; max-width: 250px; display: block; }
    .brand-title { font-size: 28px; font-weight: 900; color: #111827; margin: 0; text-transform: uppercase; }
    .invoice-badge { background: #111827; color: #ffffff; font-size: 12px; font-weight: 900; text-transform: uppercase; padding: 8px 16px; border-radius: 10px; letter-spacing: 0.05em; }
    
    .grid-info { display: grid; grid-template-cols: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
    .info-card { background: #f9fafb; border: 2px solid #e5e7eb; border-radius: 20px; padding: 20px; }
    .info-title { font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; color: #9ca3af; margin: 0 0 8px 0; }
    .info-bold { font-size: 15px; font-weight: 700; color: #111827; margin: 0 0 4px 0; }
    .info-text { font-size: 13px; color: #4b5563; margin: 2px 0; line-height: 1.4; }
    
    .meta-panel { background: #f9fafb; border: 2px dashed #e5e7eb; border-radius: 20px; padding: 20px; margin-bottom: 35px; display: grid; grid-template-cols: 1fr 1.3fr; gap: 20px; }
    .meta-col:last-child { text-align: right; }
    .meta-p { margin: 4px 0; font-size: 13px; color: #4b5563; }
    
    .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 0; font-size: 12px; }
    .invoice-table th { background-color: #111827; color: #ffffff; border: 2px solid #111827; padding: 8px 6px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; }
    .invoice-table td { border: 1px solid #e5e7eb; padding: 8px 6px; color: #4b5563; }
    .invoice-table tr.item-row-theme3 td { color: #1f2937; }
    .invoice-table tr.item-row-theme3 td:nth-child(2) { font-weight: 800; color: #111827; }
    .invoice-table tr.item-row-tax-split-theme3 td { color: #9ca3af; background-color: #f9fafb; }
    .total-row td { background-color: #111827; color: #ffffff; font-weight: 900; border: 2px solid #111827; font-size: 13px; }
    
    .words-box { border: 2px solid #111827; border-top: none; padding: 15px; background-color: #f9fafb; border-radius: 0 0 16px 16px; margin-bottom: 30px; }
    .words-title { font-size: 11px; color: #9ca3af; margin-bottom: 4px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; }
    .words-value { font-size: 14px; color: #111827; font-weight: 800; }
    
    .footer { border-top: 2px solid #e5e7eb; padding-top: 20px; text-align: center; }
    .footer span { font-size: 11px; color: #9ca3af; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15em; }
    
    @media print {
      body { background-color: #ffffff !important; color: #000000 !important; }
      .invoice-card { box-shadow: none !important; border: 2px solid #000000 !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: #ffffff !important; border-radius: 0 !important; }
      .invoice-table th { background-color: #000000 !important; color: #ffffff !important; border: 1px solid #000000 !important; }
      .invoice-table td { border: 1px solid #e5e7eb !important; }
      .total-row td { background-color: #000000 !important; color: #ffffff !important; }
      .info-card { background: #ffffff !important; border: 1px solid #e5e7eb !important; }
      .meta-panel { background: #ffffff !important; border: 1px dashed #e5e7eb !important; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="top-bar">
      <div class="logo-container">
        <img src="${logoUrl}" class="logo-img" onerror="this.style.display='none'" alt="" />
        <h1 class="brand-title">${siteName}</h1>
      </div>
      <div class="invoice-badge">
        #${displayId}
      </div>
    </div>

    <div class="meta-panel">
      <div class="meta-col">
        <p class="meta-p"><strong>Seller details:</strong> ${shopAddress}</p>
        <p class="meta-p"><strong>Phone:</strong> ${shopPhone}</p>
        <p class="meta-p"><strong>State/UT Code:</strong> ${stateCode}</p>
      </div>
      <div class="meta-col">
        <p class="meta-p"><strong>Order Number:</strong> ${orderNumber}</p>
        <p class="meta-p"><strong>Order Date:</strong> ${order.created_at}</p>
        <p class="meta-p"><strong>Invoice Reference:</strong> ${invoiceNumber}</p>
        <p class="meta-p"><strong>Invoice Details:</strong> ${invoiceDetails}</p>
        <p class="meta-p"><strong>Invoice Date:</strong> ${order.created_at}</p>
      </div>
    </div>

    <div class="grid-info">
      <div class="info-card">
        <h3 class="info-title">Billing Target</h3>
        <p class="info-bold">${custName}</p>
        <p class="info-text">${billAddrLine}</p>
        <p class="info-text">${billCityZip}</p>
        <p class="info-text">IN</p>
      </div>
      <div class="info-card">
        <h3 class="info-title">Shipping Target</h3>
        <p class="info-bold">${custName}</p>
        <p class="info-text">${shipAddrLine}</p>
        <p class="info-text">${shipCityZip}</p>
        <p class="info-text">IN</p>
      </div>
    </div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th style="width: 6%;">Sl. No</th>
          <th>Statement Description</th>
          <th style="text-align: right; width: 10%;">Unit Price</th>
          <th style="text-align: right; width: 10%;">Discount</th>
          <th style="text-align: center; width: 6%;">Qty</th>
          <th style="text-align: right; width: 10%;">Net Amount</th>
          <th style="text-align: center; width: 8%;">Tax Rate</th>
          <th style="text-align: center; width: 8%;">Tax Type</th>
          <th style="text-align: right; width: 10%;">Tax Amount</th>
          <th style="text-align: right; width: 12%;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr class="total-row">
          <td colspan="8" style="text-align: left; padding: 12px 10px;">TOTAL:</td>
          <td style="text-align: right; padding: 12px 10px;">${formatVal(calculatedTotalTax)}</td>
          <td style="text-align: right; padding: 12px 10px;">${formatVal(calculatedGrandTotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="words-box">
      <div class="words-title">Amount in Words:</div>
      <div class="words-value">${amountInWords}</div>
    </div>

    <div class="footer">
      <span>SYSTEM VERIFIED STATEMENT</span>
    </div>
  </div>
</body>
</html>
  `;
};

const renderInvoiceTemplate = (themeNum, data) => {
  const num = String(themeNum || '1');
  if (num === '2') return invoiceTheme2(data);
  if (num === '3') return invoiceTheme3(data);
  return invoiceTheme1(data);
};

module.exports = { renderInvoiceTemplate };
